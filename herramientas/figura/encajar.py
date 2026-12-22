"""Lleva cada músculo del atlas al cuerpo de TRAINING EF (reposo) con sus pesos de piel."""
from __future__ import annotations

import numpy as np
import fast_simplification
from scipy import sparse
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree

from ajuste import (articulaciones_bp, articulaciones_mh, aplicar, completar_columna, cuerpo,
                    desaplicar, pesos_reducidos, transformaciones)
from bp3d import BodyParts3D
from esqueleto import INDICE, NOMBRES, marcos
from mh import MakeHuman
from musculos import PARTES
from propios import FABRICA

FORMA = dict(genero=.55, edad=.29, musculo=.62, peso=.46, proporcion=.6)


def triangulos(q):
    return np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])


def normales(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = np.zeros_like(V)
    for k in range(3):
        np.add.at(N, F[:, k], n)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)


def muestras(V, F, n, semilla=1):
    r = np.random.default_rng(semilla)
    t = V[F]
    ar = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)
    f = r.choice(len(F), n, p=ar / ar.sum())
    a, b = r.random(n), r.random(n)
    s = np.sqrt(a)
    bar = np.stack([1 - s, s * (1 - b), s * b], 1)
    return f, bar, (t[f] * bar[..., None]).sum(1)


def soldar(V, F, tol=2e-5):
    """Une vértices coincidentes (las piezas del atlas llegan con costuras)."""
    k = np.round(V / tol).astype(np.int64)
    _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True)
    F = inv.reshape(-1)[F]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    usados, inv2 = np.unique(F, return_inverse=True)
    return V[i][usados], inv2.reshape(-1, 3)


def vecinos(n, F):
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    A = sparse.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr()
    A.data[:] = 1
    g = np.asarray(A.sum(1)).ravel()
    return sparse.diags(1 / np.maximum(g, 1)) @ A


def suavizar(V, F, n=2, lam=.5, mu=-.53):
    P = vecinos(len(V), F)
    for _ in range(n):
        V = V + lam * (P @ V - V)
        V = V + mu * (P @ V - V)
    return V


def cortar(V, F, s):
    """Corta la malla por la línea s=0 y conserva s>0, con borde limpio."""
    V, s = list(map(np.asarray, V)), list(s)
    nuevo, salida = {}, []

    def cruce(a, b):
        k = (min(a, b), max(a, b))
        if k not in nuevo:
            t = s[a] / (s[a] - s[b])
            nuevo[k] = len(V)
            V.append(V[a] + (V[b] - V[a]) * t)
            s.append(0.0)
        return nuevo[k]

    for f in F:
        pos = [s[i] > 0 for i in f]
        n = sum(pos)
        if n == 3:
            salida.append(list(f))
        elif n:
            k = pos.index(True) if n == 1 else pos.index(False)
            a, b, c = f[k], f[(k + 1) % 3], f[(k + 2) % 3]
            ab, ac = cruce(a, b), cruce(a, c)
            salida += [[a, ab, ac]] if n == 1 else [[ab, b, c], [ab, c, ac]]
    F = np.array(salida)
    u, inv = np.unique(F, return_inverse=True)
    return np.array(V)[u], inv.reshape(-1, 3)


def recortar(V, F, dentro):
    F = F[dentro[F].all(1)]
    u, inv = np.unique(F, return_inverse=True)
    return V[u], inv.reshape(-1, 3), u


class Encaje:
    def __init__(self, raiz_mh, raiz_bp):
        self.m, self.a = MakeHuman(raiz_mh), BodyParts3D(raiz_bp)
        self.v = cuerpo(self.m, **FORMA)
        self.jm, self.jb = articulaciones_mh(self.m, self.v), articulaciones_bp(self.a)
        completar_columna(self.jm, self.jb)
        self.n = 13380
        self.W = pesos_reducidos(self.m, self.n)
        self.T = transformaciones(self.jm, self.jb)
        self.Fc = triangulos(self.m.caras_de("body"))
        self.p = aplicar(self.W, self.T, self.v[: self.n])
        self._deformacion()

    def _deformacion(self):
        """Campo de desplazamiento piel del atlas -> cuerpo en la postura del atlas."""
        sv, sf = self.a.pieza("Skin")
        sn = normales(sv, sf)
        f, bar, pts = muestras(self.p, self.Fc, 160000)
        nn = normales(self.p, self.Fc)
        ns = (nn[self.Fc[f]] * bar[..., None]).sum(1)
        ns /= np.linalg.norm(ns, axis=1, keepdims=True) + 1e-12
        self.muestra = (f, bar, pts)
        self.arbol = cKDTree(pts)
        arb6 = cKDTree(np.hstack([pts, ns * 0.05]))
        mano = sv[:, 1] < 0.875
        mano &= np.abs(sv[:, 0]) > 0.19
        ok = (sv[:, 0] > -0.05) & ~mano & (sv[:, 1] > 0.02) & (sv[:, 1] < 1.62)
        d, i = arb6.query(np.hstack([sv, sn * 0.05]))
        ok &= d < 0.05
        # la piel del atlas tiene cara interior: se descarta la que mira hacia dentro
        idx = np.nonzero(ok)[0]
        r = np.random.default_rng(3)
        idx = r.choice(idx, min(len(idx), 5200), replace=False)
        ctrl, desp = sv[idx], pts[i[idx]] - sv[idx]
        # fuera los emparejamientos dudosos (sobre todo donde el brazo toca el tronco)
        for lim in (0.018, 0.010):
            _, j = cKDTree(ctrl).query(ctrl, k=28)
            med = np.median(desp[j], axis=1)
            bien = np.linalg.norm(desp - med, axis=1) < lim
            ctrl, desp = ctrl[bien], desp[bien]
        self.ctrl, self.desp = ctrl, desp
        self.rbf = RBFInterpolator(ctrl, desp, neighbors=140, smoothing=2e-3, kernel="thin_plate_spline")

    def llevar(self, V):
        d = self.rbf(V)
        # nunca más allá de lo que se desplaza la piel cercana
        dist, j = cKDTree(self.ctrl).query(V, k=60)
        tope = np.percentile(np.linalg.norm(self.desp[j], axis=2), 90, axis=1) * 1.15 + 0.002
        m = np.linalg.norm(d, axis=1)
        return V + d * np.minimum(1, tope / np.maximum(m, 1e-9))[:, None]

    def pesos(self, P, F, huesos, k=48):
        """Pesos por cercanía a la piel, limitados a los huesos que mueven ese músculo."""
        f, bar, pts = self.muestra
        d, i = self.arbol.query(P, k=k)
        s = np.maximum(d[:, :1], 0.006)
        w = np.exp(-((d / s) ** 2 - 1) * 1.2)
        tri = self.Fc[f[i]]                                   # P,k,3
        Wt = (self.W[tri] * bar[i][..., None]).sum(2)         # P,k,B
        W = (Wt * w[..., None]).sum(1)
        mask = np.zeros(len(NOMBRES))
        mask[[INDICE[h] for h in huesos]] = 1
        W = W * mask
        s = W.sum(1)
        malo = s < 0.5 * np.maximum(Wt.sum(2).mean(1) * w.sum(1), 1e-9)
        W[~malo] /= s[~malo, None]
        L = vecinos(len(P), F)
        if malo.all():
            W[:] = 0
            W[:, INDICE[huesos[0]]] = 1
        elif malo.any():                                       # hereda del vértice válido más próximo
            buenos = np.nonzero(~malo)[0]
            W[malo] = W[buenos[cKDTree(P[buenos]).query(P[malo])[1]]]
            for _ in range(30):
                nw = L @ W
                nw /= np.maximum(nw.sum(1, keepdims=True), 1e-9)
                W[malo] = nw[malo]
        for _ in range(6):
            W = 0.5 * W + 0.5 * (L @ W)
        return W / W.sum(1, keepdims=True)

    def dentro(self, V, margen):
        """Empuja hacia dentro los vértices que sobresalen de la piel en reposo."""
        if not hasattr(self, "_rep"):
            f, bar, _ = self.muestra
            r = (self.v[self.Fc[f]] * bar[..., None]).sum(1)
            nn = normales(self.v[: self.n], self.Fc)
            nr = (nn[self.Fc[f]] * bar[..., None]).sum(1)
            nr /= np.linalg.norm(nr, axis=1, keepdims=True)
            self._rep = (cKDTree(r), r, nr)
        arb, r, nr = self._rep
        d, i = arb.query(V, k=6)
        prof = -((V[:, None] - r[i]) * nr[i]).sum(-1).mean(1)      # positivo = dentro
        n = nr[i].mean(1)
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        falta = np.clip(margen - prof, 0, 0.03)
        # El empuje se reparte por la zona (y no vértice a vértice) para conservar el relieve
        propio = cKDTree(V)
        d, j = propio.query(V, k=min(40, len(V)))
        w = np.exp(-((d / 0.011) ** 2))
        falta = (falta[j] * (d < 0.012)).max(1)
        for _ in range(2):
            falta = (falta[j] * w).sum(1) / w.sum(1)
        nn = (n[j] * w[..., None]).sum(1)
        nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        return V - nn * falta[:, None], prof


def eje_y_fibras(parte, V, F, uvw):
    """Coordenadas de fibra: u a lo largo, (p, q) en la sección normalizada, t tendón."""
    if uvw is not None:
        u, v, w = uvw.T
        t = np.zeros(len(V))
        return u, v * 2 - 1, w * 2 - 1, t
    c = V.mean(0)
    X = V - c
    if isinstance(parte.fibra, tuple):
        e = np.array(parte.fibra, float)
    elif parte.fibra == "cilindro":
        ang = np.arctan2(V[:, 0], -V[:, 2])
        u = (ang - ang.min()) / np.ptp(ang)
        y = (V[:, 1] - V[:, 1].min()) / np.ptp(V[:, 1])
        return u, y * 2 - 1, np.zeros(len(V)), np.zeros(len(V))
    else:
        e = np.linalg.svd(X, full_matrices=False)[2][0]
    e = e / np.linalg.norm(e)
    s = X @ e
    u = (s - s.min()) / np.ptp(s)
    # sección por tramos con centro y tamaño suavizados
    nb = 24
    b = np.clip((u * nb).astype(int), 0, nb - 1)
    x1 = np.cross(e, [0, 0, 1.0])
    if np.linalg.norm(x1) < .2:
        x1 = np.cross(e, [1.0, 0, 0])
    x1 /= np.linalg.norm(x1)
    x2 = np.cross(e, x1)
    A = np.stack([X @ x1, X @ x2], 1)
    lo, hi = np.full((nb, 2), np.nan), np.full((nb, 2), np.nan)
    for k in range(nb):
        q = A[b == k]
        if len(q) > 3:
            lo[k], hi[k] = q.min(0), q.max(0)
    g = np.arange(nb)
    for M in (lo, hi):
        for j in range(2):
            ok = ~np.isnan(M[:, j])
            M[:, j] = np.interp(g, g[ok], M[ok, j])
    from scipy.ndimage import gaussian_filter1d
    lo, hi = gaussian_filter1d(lo, 1.4, axis=0, mode="nearest"), gaussian_filter1d(hi, 1.4, axis=0, mode="nearest")
    pos = u * nb - .5
    L = np.stack([np.interp(pos, g, lo[:, j]) for j in range(2)], 1)
    H = np.stack([np.interp(pos, g, hi[:, j]) for j in range(2)], 1)
    pq = np.clip((A - (L + H) / 2) / np.maximum((H - L) / 2, 1e-4), -1, 1)
    return u, pq[:, 0], pq[:, 1], None


def longitud(V, insercion):
    """Posición 0-1 a lo largo del eje principal, con 1 en el extremo de la inserción."""
    X = V - V.mean(0)
    e = np.linalg.svd(X, full_matrices=False)[2][0]
    s = X @ e
    u = (s - s.min()) / np.ptp(s)
    d0 = np.linalg.norm(V[u < .1].mean(0) - insercion)
    d1 = np.linalg.norm(V[u > .9].mean(0) - insercion)
    return u if d1 < d0 else 1 - u


def grosor_local(V, F):
    """Grosor aproximado: distancia media al otro lado de la pieza siguiendo la normal."""
    n = normales(V, F)
    arb = cKDTree(V)
    d, i = arb.query(V, k=min(60, len(V)))
    op = (n[:, None] * n[i]).sum(-1) < -0.4
    d = np.where(op, d, np.inf).min(1)
    d[np.isinf(d)] = 0.02
    P = vecinos(len(V), F)
    for _ in range(4):
        d = .5 * d + .5 * (P @ d)
    return d


def construir(e: Encaje, avisar=print):
    salida = []
    for k, parte in enumerate(PARTES):
        Vs, Fs, Us, Ts, base = [], [], [], [], 0
        for pieza in parte.piezas:
            uvw = None
            if pieza.startswith("@"):
                V, F, uvw = FABRICA[pieza](e.a)
            else:
                V, F = e.a.pieza(pieza)
                V, F = soldar(V, F)
                if parte.id.startswith("antebrazo"):
                    V, F = cortar(V, F, V[:, 1] - e.jb["munecaI"][1] + 0.004)
                if parte.id in ("tibialAnterior", "peroneos", "fascia"):
                    V, F = cortar(V, F, V[:, 1] - 0.052)
                if parte.id in ("trapecio.medio", "trapecio.superior"):
                    V, F = cortar(V, F, 0.128 - V[:, 0])      # solapa sobrante junto al acromion
                if parte.id == "oblicuos":
                    from propios import linea_semilunar
                    V, F = cortar(V, F, np.maximum(V[:, 0] - linea_semilunar(V[:, 1]) - 0.001, -V[:, 2]))
            tend = grosor_local(V, F)
            Vs.append(V), Fs.append(F + base), Us.append(uvw), Ts.append(tend)
            base += len(V)
        V, F, tend = np.vstack(Vs), np.vstack(Fs), np.concatenate(Ts)
        uvw = Us[0] if Us[0] is not None and len(Us) == 1 else None
        if parte.caras and len(F) > parte.caras:
            V2, F2 = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_count=parte.caras)
            i = cKDTree(V).query(V2)[1]
            V, F, tend = V2.astype(float), F2.astype(int), tend[i]
        if uvw is None:
            V = suavizar(V, F, 2)
        # fibras por pieza (en el espacio del atlas, donde los músculos están sin deformar)
        u, p, q, t = eje_y_fibras(parte, V, F, uvw)
        if uvw is None and len(parte.piezas) > 1 and parte.fibra == "pca":
            arb = cKDTree(np.vstack(Vs))
            de = np.concatenate([np.full(len(x), j) for j, x in enumerate(Vs)])[arb.query(V)[1]]
            for j in range(len(Vs)):
                mk = de == j
                if mk.sum() > 30:
                    u[mk], p[mk], q[mk], _ = eje_y_fibras(parte, V[mk], None, None)
        if t is None:
            ref = np.percentile(tend, 88)
            t = np.clip((0.0075 - tend) / 0.0045, 0, 1) * np.clip((0.55 - tend / ref) / 0.25, 0, 1)
        P = e.llevar(V)
        if parte.mezcla:
            distal, ini, fin = parte.mezcla
            W = e.pesos(P, F, [h for h in parte.huesos if h != distal])
            art = e.jb["hombroI" if distal.startswith("brazo") else "caderaI"]
            # u=1 en la inserción distal: el extremo más cercano a la diáfisis del hueso que se mueve
            diaf = art + (e.jb["codoI" if distal.startswith("brazo") else "rodillaI"] - art) * 0.12
            uu = u if uvw is not None else longitud(V, diaf)
            g = np.clip((uu - ini) / (fin - ini), 0, 1)
            g = (g * g * (3 - 2 * g))[:, None]
            D = np.zeros_like(W)
            D[:, INDICE[distal]] = 1
            W = W * (1 - g) + D * g
        else:
            W = e.pesos(P, F, parte.huesos)
        R = desaplicar(W, e.T, P)
        R, prof = e.dentro(R, parte.margen)
        if uvw is None:
            R = suavizar(R, F, 1)
        vol = np.einsum("ij,ij->i", R[F[:, 0]] - R.mean(0), np.cross(R[F[:, 1]] - R.mean(0), R[F[:, 2]] - R.mean(0))).sum()
        if vol < 0:
            F = F[:, ::-1]
        salida.append(dict(parte=parte, V=R, F=F, W=W, u=u, p=p, q=q, t=t, atlas=V))
        avisar(f"{parte.id:26s} v={len(V):5d} f={len(F):5d} fuera={np.mean(prof < 0) * 100:4.1f}%  prof.media={prof.mean() * 1000:5.1f} mm")
    return salida


def cuerpo_interior(e: Encaje, piezas) -> np.ndarray:
    """Maniquí que rellena los huecos entre músculos: cuerpo liso y hundido, con cabeza, manos y pies intactos."""
    v, F = e.v[: e.n], e.Fc
    P = vecinos(len(v), F)
    fijo = np.zeros(len(v))
    for h in ("cabeza", "manoI", "manoD", "pieI", "pieD", "punteraI", "punteraD"):
        fijo += e.W[:, INDICE[h]]
    for n, i in INDICE.items():
        if n[:-2] in ("pulgar", "indice", "medio", "anular", "menique"):
            fijo += e.W[:, i]
    libre = 1 - np.clip(fijo * 1.6, 0, 1)
    for _ in range(6):
        libre = .5 * libre + .5 * (P @ libre)
    w = v.copy()
    for _ in range(40):
        w = w + (libre * .5)[:, None] * (P @ w - w)
    prof = np.full(len(v), 0.011)
    cl = e.W[:, INDICE["claviculaI"]] + e.W[:, INDICE["claviculaD"]]
    prof = prof - cl * 0.005
    for h, d in (("cuello", .006), ("antebrazoGiroI", .007), ("antebrazoGiroD", .007), ("antebrazoI", .009), ("antebrazoD", .009)):
        prof = prof * (1 - e.W[:, INDICE[h]]) + d * e.W[:, INDICE[h]]
    # la espalda baja se hunde más para dejar a la vista los erectores
    zona = np.exp(-((v[:, 1] - 1.04) / .11) ** 2) * np.clip(-(v[:, 2] + .02) / .05, 0, 1) * np.clip(1 - np.abs(v[:, 0]) / .11, 0, 1)
    prof += zona * .022
    return w - normales(w, F) * (prof * libre)[:, None]
