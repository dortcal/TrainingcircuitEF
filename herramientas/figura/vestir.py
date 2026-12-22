"""Viste la figura: ropa deportiva, zapatillas, pelo y ojos sobre el cuerpo de TRAINING EF.

El resultado visible nunca contiene cuerpo bajo la ropa: la piel cubierta se elimina.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import sparse
from scipy.spatial import cKDTree

from encajar import Encaje, cortar, normales, triangulos, vecinos
from esqueleto import INDICE, NOMBRES

ZONAS = ["piel", "ojo", "pelo", "camiseta", "pantalon", "calcetin", "zapatilla", "suela", "goma", "ribete"]
Z = {n: i for i, n in enumerate(ZONAS)}


def suave(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def aristas_borde(F):
    e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1)
    u, c = np.unique(e, axis=0, return_counts=True)
    return u[c == 1]


def grupos_borde(F, n):
    e = aristas_borde(F)
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n))
    _, et = sparse.csgraph.connected_components(A, directed=False)
    b = np.unique(e)
    return b, et[b], e


def operador(V, F):
    """Media de vecinos; en los bordes solo cuentan los vecinos del propio borde."""
    n = len(V)
    P = vecinos(n, F).tolil()
    b, _, e = grupos_borde(F, n)
    vec = {i: [] for i in b}
    for x, y in e:
        vec[x].append(y), vec[y].append(x)
    for i in b:
        P[i] = 0
        for k in vec[i]:
            P[i, k] = 1 / len(vec[i])
    return P.tocsr(), b


class Piel:
    """Consulta rápida de distancia con signo a la piel en reposo."""

    def __init__(self, v, F):
        n = normales(v, F)
        c = v[F].mean(1)
        nc = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])
        nc /= np.linalg.norm(nc, axis=1, keepdims=True) + 1e-12
        self.p, self.n = np.vstack([v, c]), np.vstack([n, nc])
        self.arb = cKDTree(self.p)

    def __call__(self, V, k=4):
        d, i = self.arb.query(V, k=k)
        w = 1 / (d + 1e-4)
        sd = ((V[:, None] - self.p[i]) * self.n[i]).sum(-1)
        n = (self.n[i] * w[..., None]).sum(1)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        return (sd * w).sum(1) / w.sum(1), n


def inflar(V, F, piel, holgura, pasos=36, fijos=None):
    P, _ = operador(V, F)
    for k in range(pasos):
        N = V + 0.55 * (P @ V - V)
        sd, n = piel(N)
        N = N + n * np.clip(holgura - sd, 0, None)[:, None]
        V = N if fijos is None else np.where(fijos[:, None], V, N)
    return V


def plancha(V, F, sigma=.042):
    """Deja recto el frente de la camiseta: regresión por núcleo de la profundidad, sin relieve del cuerpo."""
    m = suave(V[:, 2], .01, .05) * suave(V[:, 1], .95, 1.03) * (1 - suave(V[:, 1], 1.15, 1.20)) * (1 - suave(np.abs(V[:, 0]), .085, .125))
    area = np.zeros(len(V))
    a3 = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1) / 6
    np.add.at(area, F.ravel(), np.repeat(a3, 3))
    fr = np.flatnonzero((V[:, 2] > 0) & (np.abs(V[:, 0]) < .17))
    ob = np.flatnonzero(m > 0)
    d2 = ((V[ob][:, None, :2] - V[fr][None, :, :2]) ** 2).sum(-1)
    K = np.exp(-d2 / (2 * sigma**2)) * area[fr]
    # ajuste lineal local: respeta la inclinación general del torso
    dx = V[fr][None, :, :2] - V[ob][:, None, :2]
    X = np.concatenate([np.ones((*d2.shape, 1)), dx], -1)
    G = np.einsum("oij,oi,oik->ojk", X, K, X) + np.eye(3) * 1e-9
    r = np.einsum("oij,oi,i->oj", X, K, V[fr][:, 2])
    z = np.linalg.solve(G, r[..., None])[:, 0, 0]
    V = V.copy()
    V[ob, 2] += m[ob] * (z + .004 - V[ob, 2])
    return V


def perfilar(V, F, pasos=40):
    """Suaviza las líneas de borde (bajos, mangas, cuello) para que la costura sea limpia."""
    P, b = operador(V, F)
    V = V.copy()
    for _ in range(pasos):
        V[b] = V[b] + .5 * ((P @ V)[b] - V[b])
    # los vecinos del borde acompañan para no dejar un pliegue
    for _ in range(4):
        N = V + .5 * (P @ V - V)
        cerca = np.zeros(len(V), bool)
        L = vecinos(len(V), F)
        cerca[(L[b] > 0).nonzero()[1]] = True
        cerca[b] = False
        V[cerca] = N[cerca]
    return V


def al_borde(V, F):
    """Distancia de cada vértice a la costura más próxima."""
    _, _, e = grupos_borde(F, len(V))
    k = np.linspace(0, 1, 6)[None, :, None]
    puntos = (V[e[:, 0]][:, None] * (1 - k) + V[e[:, 1]][:, None] * k).reshape(-1, 3)
    return cKDTree(puntos).query(V)[0]


def dobladillo(V, F, A, piel, ancho=0.012, hundido=0.005):
    """Añade un labio interior en cada borde para que la tela tenga grosor."""
    b, _, e = grupos_borde(F, len(V))
    L = vecinos(len(V), F)
    dentro = (L @ (L @ V))[b] - V[b]
    dentro /= np.linalg.norm(dentro, axis=1, keepdims=True) + 1e-9
    _, n = piel(V[b])
    N1 = V[b] - n * hundido * 0.55 - dentro * 0.001
    N2 = V[b] - n * hundido + dentro * ancho
    base = len(V)
    k = {v: i for i, v in enumerate(b)}
    m = len(b)
    dirigidas = {(f[i], f[(i + 1) % 3]) for f in F for i in range(3)}
    Q = []
    for x, y in e:
        if (x, y) not in dirigidas:
            x, y = y, x
        a, c = k[x], k[y]
        Q += [[y, x, base + a], [y, base + a, base + c], [base + c, base + a, base + m + a], [base + c, base + m + a, base + m + c]]
    V2 = np.vstack([V, N1, N2])
    F2 = np.vstack([F, np.array(Q)])
    A2 = np.vstack([A, A[b], A[b]])
    return V2, F2, A2


def pesos_prenda(W, quitar: dict[str, tuple[str, float]]):
    W = W.copy()
    for h, (destino, f) in quitar.items():
        i, j = INDICE[h], INDICE[destino]
        W[:, j] += W[:, i] * f
        W[:, i] *= 1 - f
    return W


class Atleta:
    def __init__(self, e: Encaje, ropa: Path, v=None):
        self.e, self.ropa = e, Path(ropa)
        self.v = e.v if v is None else v
        self.c = self.v[: e.n]
        self.F = e.Fc
        # la tela se apoya en un torso alisado: silueta neutra, sin detalles del cuerpo
        P = vecinos(len(self.c), self.F)
        libre = sum(e.W[:, INDICE[h]] for h in ("pelvis", "lumbar", "toraxBajo", "toraxAlto", "musloI", "musloD"))
        for _ in range(3):
            libre = P @ libre
        liso = self.c.copy()
        for _ in range(36):
            liso = liso + .5 * libre[:, None] * (P @ liso - liso)
        self.piel = Piel(liso + normales(liso, self.F) * .0035 * libre[:, None], self.F)
        self.piezas = []

    def agregar(self, V, F, W, zona, borde=None, tono=None):
        self.piezas.append(dict(V=np.asarray(V), F=np.asarray(F), W=np.asarray(W),
                                zona=np.full(len(V), Z[zona]) if isinstance(zona, str) else np.asarray(zona),
                                borde=np.full(len(V), .255) if borde is None else borde,
                                tono=np.ones(len(V)) if tono is None else tono))

    # ----------------------------------------------------- campos de corte
    def campos(self):
        j, v = self.e.jm, self.c
        # camiseta: bajo, cuello y mangas
        bajo = v[:, 1] - (j["caderaI"][1] + 0.012 + 0.010 * np.clip(v[:, 2] / .1, -1, 1))
        cc = np.array([0, j["cuello"][1] - 0.012, j["cuello"][2] - 0.004])
        eje = np.array([0, 0.90, 0.43]); eje /= np.linalg.norm(eje)
        cuello = -((v - cc) @ eje) + 0.004
        manga = np.full(len(v), 1.0)
        for l, s in (("I", 1), ("D", -1)):
            a, b = j[f"hombro{l}"], j[f"codo{l}"]
            L = np.linalg.norm(b - a)
            t = (v - a) @ ((b - a) / L)
            brazo = (v[:, 0] * s > j[f"hombro{l}"][0] * s * .9)
            manga = np.where(brazo, np.minimum(manga, L * 0.62 - t), manga)
        camiseta = np.minimum(np.minimum(bajo, cuello), manga)
        # pantalón: cintura y perneras
        cintura = j["lumbar"][1] + 0.018 - v[:, 1]
        pernera = np.full(len(v), 1.0)
        for l, s in (("I", 1), ("D", -1)):
            a, b = j[f"cadera{l}"], j[f"rodilla{l}"]
            L = np.linalg.norm(b - a)
            t = (v - a) @ ((b - a) / L)
            pernera = np.where((v[:, 0] * s > 0) & (v[:, 1] < a[1] + .05), L * 0.735 - t, pernera)
        mano = np.zeros(len(v), bool)
        for l in "ID":
            mano |= self.e.W[:, INDICE[f"mano{l}"]] + sum(self.e.W[:, INDICE[f"{d}{k}{l}"]] for d in ("pulgar", "indice", "medio", "anular", "menique") for k in (1, 2, 3)) \
                    + self.e.W[:, INDICE[f"antebrazo{l}"]] + self.e.W[:, INDICE[f"antebrazoGiro{l}"]] > .5
        pantalon = np.where(mano, -1, np.minimum(cintura, pernera))
        return camiseta, pantalon, dict(bajo=bajo, cuello=cuello, manga=manga, cintura=cintura, pernera=pernera)

    def _recorte(self, s, extra):
        A = np.hstack([self.c, self.e.W, np.stack(extra, 1)])
        A2, F2 = cortar(A, self.F, s)
        nb = len(NOMBRES)
        return A2[:, :3], F2, A2[:, 3:3 + nb], A2[:, 3 + nb:]

    def vestir(self):
        cam, pan, c = self.campos()
        self.cam, self.pan, self.c_ = cam, pan, c
        # ---- camiseta
        V, F, W, X = self._recorte(cam, [c["bajo"], c["cuello"], c["manga"]])
        V, F, W, X = self._mayor(V, F, W, X)
        bajo, cuello, manga = X.T
        cintura = np.exp(-((bajo - .13) / .085) ** 2)
        pecho = np.exp(-((V[:, 1] - self.e.jm["toraxAlto"][1] - .02) / .07) ** 2) * suave(V[:, 2], 0, .06)
        holg = 0.010 + 0.011 * (1 - suave(bajo, 0, .16)) + 0.011 * cintura + 0.005 * pecho + 0.008 * (1 - suave(manga, 0, .09)) - 0.0045 * (1 - suave(cuello, 0, .05))
        b, _, _ = grupos_borde(F, len(V))
        V = inflar(V, F, self.piel, holg, 60)
        V = plancha(V, F)
        V = perfilar(V, F)
        W = pesos_prenda(W, {"musloI": ("pelvis", .75), "musloD": ("pelvis", .75), "musloGiroI": ("pelvis", 1), "musloGiroD": ("pelvis", 1), "cabeza": ("cuello", 1)})
        W = self._alisar(W, F, 5)
        A = np.hstack([W, al_borde(V, F)[:, None]])
        V, F, A = dobladillo(V, F, A, self.piel)
        self.agregar(V, F, A[:, :-1], "camiseta", borde=np.clip(A[:, -1], 0, .255))
        # ---- pantalón
        V, F, W, X = self._recorte(pan, [c["cintura"], c["pernera"]])
        V, F, W, X = self._mayor(V, F, W, X)
        cint, pern = X.T
        holg = 0.0055 + 0.0045 * suave(cint, .02, .12) + 0.013 * (1 - suave(pern, 0, .17))
        V = perfilar(inflar(V, F, self.piel, holg, 34), F)
        W = self._alisar(W, F, 4)
        A = np.hstack([W, al_borde(V, F)[:, None]])
        V, F, A = dobladillo(V, F, A, self.piel)
        self.agregar(V, F, A[:, :-1], "pantalon", borde=np.clip(A[:, -1], 0, .255))
        # ---- calzado
        self._calzado("shoes05")

    def _mayor(self, V, F, W, X):
        n = len(V)
        A = sparse.coo_matrix((np.ones(len(F) * 3), (F.ravel(), F[:, [1, 2, 0]].ravel())), (n, n))
        _, et = sparse.csgraph.connected_components(A, directed=False)
        k = np.bincount(et).argmax()
        ok = et == k
        inv = -np.ones(n, int); inv[ok] = np.arange(ok.sum())
        return V[ok], inv[F[ok[F].all(1)]], W[ok], X[ok]

    def _alisar(self, W, F, n):
        L = vecinos(len(W), F)
        for _ in range(n):
            W = .5 * W + .5 * (L @ W)
        return W / W.sum(1, keepdims=True)

    def _calzado(self, nombre):
        d = json.loads((self.ropa / "clothes" / nombre / f"{nombre}.json").read_text())
        ref, w, off = np.array(d["ref_vIdxs"]), np.array(d["weights"]), np.array(d["offsets"])
        esc = np.ptp(self.v[ref[:, 0]][:, 2]) / np.ptp(self.e.m.v0[ref[:, 0]][:, 2])
        V = (self.v[ref] * w[..., None]).sum(1) + off * 0.1 * esc
        q = np.array(d["faces"]).reshape(-1, 10)
        Q, UV = q[:, 1:5], q[:, 6:10]
        uv = np.array(d["uvs"][0]).reshape(-1, 2)
        im = np.asarray(Image.open(next((self.ropa / "clothes" / nombre / "textures").glob("*diffuse*.png"))).convert("RGB")).astype(float) / 255
        h, a = im.shape[:2]
        col, n = np.zeros((len(V), 3)), np.zeros(len(V))
        for k in range(4):
            t = uv[UV[:, k]]
            px = im[np.clip(((1 - t[:, 1]) * h).astype(int), 0, h - 1), np.clip((t[:, 0] * a).astype(int), 0, a - 1)]
            np.add.at(col, Q[:, k], px); np.add.at(n, Q[:, k], 1)
        col /= np.maximum(n, 1)[:, None]
        F = triangulos(Q)
        suelo = V[:, 1].min()
        self.suelo = suelo
        # pesos: pie y puntera según la articulación metatarsofalángica
        W = np.zeros((len(V), len(NOMBRES)))
        for l, s in (("I", 1), ("D", -1)):
            m = V[:, 0] * s > 0
            met, tob = self.e.jm[f"metatarso{l}"], self.e.jm[f"tobillo{l}"]
            dirp = (met - tob) * [1, 0, 1]; dirp /= np.linalg.norm(dirp)
            t = suave((V[m] - met) @ dirp, -0.022, 0.026)
            p = suave(V[m][:, 1], tob[1] - 0.005, tob[1] + 0.055)
            W[np.ix_(m, [INDICE[f"puntera{l}"]])] = (t * (1 - p))[:, None]
            W[np.ix_(m, [INDICE[f"pierna{l}"]])] = p[:, None]
            W[np.ix_(m, [INDICE[f"pie{l}"]])] = (1 - t * (1 - p) - p)[:, None]
        lum = col.mean(1)
        self.calz = dict(V=V, col=col, F=F)
        y = V[:, 1] - suelo
        zona = np.where(y > 0.083, Z["calcetin"], np.where(y < 0.017, Z["suela"], Z["zapatilla"]))
        self.agregar(V, F, W, zona, tono=np.clip(lum / np.percentile(lum, 95), 0, 1), borde=np.clip(y, 0, .255))

    def cuerpo_visible(self):
        cam, pan = self.cam, self.pan
        y = self.c[:, 1]
        pie = sum(self.e.W[:, INDICE[f"{h}{l}"]] for h in ("pie", "puntera") for l in "ID") > .3
        alto_calcetin = self.piezas[-1]["V"][:, 1].max()
        # cuánta piel entra bajo la tela: poca en el cuello (asomaría al inclinarse) y más en las mangas
        junto_cuello = suave(np.minimum(self.c_["bajo"], self.c_["manga"]) - self.c_["cuello"], 0, .05)
        tapado = np.maximum(np.maximum(cam - (0.032 - 0.024 * junto_cuello), pan - 0.03), np.where(y < alto_calcetin, alto_calcetin - 0.02 - y, -1))
        A = np.hstack([self.c, self.e.W])
        A2, F2 = cortar(A, self.F, -tapado)
        self.agregar(A2[:, :3], F2, A2[:, 3:], "piel")
        # ojos (globos auxiliares de MakeHuman)
        for l in "lr":
            q = self.e.m.caras_de(f"helper-{l}-eye")
            u, inv = np.unique(q, return_inverse=True)
            W = np.zeros((len(u), len(NOMBRES))); W[:, INDICE["cabeza"]] = 1
            self.agregar(self.v[u], triangulos(inv.reshape(-1, 4)), W, "ojo")
