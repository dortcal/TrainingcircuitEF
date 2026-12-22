"""Peinados modelados como volúmenes sólidos (sin texturas): coleta y rizos cortos."""
from __future__ import annotations

import numpy as np
from scipy.spatial import cKDTree

from encajar import cortar, normales, vecinos
from esqueleto import INDICE, NOMBRES
from vestir import Atleta, grupos_borde, operador, suave


def subdividir(V, F, A):
    e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1)
    u, inv = np.unique(e, axis=0, return_inverse=True)
    inv = inv.reshape(3, -1)
    n = len(V)
    a, b, c = n + inv[0], n + inv[1], n + inv[2]
    F2 = np.vstack([np.c_[F[:, 0], a, c], np.c_[a, F[:, 1], b], np.c_[c, b, F[:, 2]], np.c_[a, b, c]])
    return np.vstack([V, (V[u[:, 0]] + V[u[:, 1]]) / 2]), F2, np.vstack([A, (A[u[:, 0]] + A[u[:, 1]]) / 2])


def ruido(P, escala, semilla=0):
    """Ruido de valor 3D suave, sin dependencias."""
    r = np.random.default_rng(semilla)
    tabla = r.random((32, 32, 32))
    q = P / escala
    i = np.floor(q).astype(int)
    f = q - i
    f = f * f * (3 - 2 * f)
    s = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                s = s + w * tabla[(i[:, 0] + dx) % 32, (i[:, 1] + dy) % 32, (i[:, 2] + dz) % 32]
    return s


class Cabeza:
    def __init__(self, a: Atleta):
        self.a = a
        v, W = a.c, a.e.W
        cab = W[:, INDICE["cabeza"]] > .5
        self.alto = v[:, 1].max()
        ojos = np.vstack([a.v[np.unique(a.e.m.caras_de(f"helper-{l}-eye"))] for l in "lr"])
        self.ojo = ojos.mean(0)
        orejas = v[cab & (np.abs(v[:, 0]) > np.abs(v[cab, 0]).max() - .006)]
        self.centro = np.array([0, orejas[:, 1].mean() + .012, orejas[:, 2].mean() + .006])
        self.r = self.alto - self.centro[1]

    def angulos(self, P):
        d = P - self.centro
        az = np.degrees(np.arctan2(np.abs(d[:, 0]), d[:, 2]))       # 0 delante, 180 detrás
        el = np.degrees(np.arctan2(d[:, 1], np.hypot(d[:, 0], d[:, 2])))
        return az, el

    def cuero(self, perfil, veces):
        """Cuero cabelludo hasta la línea de nacimiento del pelo (perfil = azimut -> elevación)."""
        v = self.a.c
        az, el = self.angulos(v)
        s = (el - np.interp(az, *zip(*perfil))) * np.pi / 180 * self.r
        s[self.a.e.W[:, INDICE["cabeza"]] + self.a.e.W[:, INDICE["cuello"]] < .5] = -1
        # la oreja queda fuera
        oreja = (np.abs(v[:, 0]) > .066 * self.r / .115) & (np.abs(v[:, 1] - self.centro[1]) < .036) & (np.abs(v[:, 2] - self.centro[2]) < .03)
        A = np.hstack([v, self.a.e.W, s[:, None]])
        V, F = cortar(A, self.a.F, s)
        nb = len(NOMBRES)
        P, F, W, X = self.a._mayor(V[:, :3], F, V[:, 3:3 + nb], V[:, 3 + nb:])
        A = np.hstack([W, X])
        for _ in range(veces):
            P, F, A = subdividir(P, F, A)
            op, _ = operador(P, F)
            P = P + .4 * (op @ P - P)
        return P, F, A[:, :nb], A[:, nb]


NACIMIENTO = [(0, 48), (20, 47), (38, 42), (52, 30), (62, 17), (70, 7), (76, 1), (82, 8), (92, 20), (108, 20), (120, 4), (135, -20), (155, -36), (180, -40)]


def coleta(a: Atleta):
    c = Cabeza(a)
    V, F, W, s = c.cuero(NACIMIENTO, 1)
    n = normales(V, F)
    n = np.stack([vecinos(len(V), F) @ n[:, k] for k in range(3)], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    az, el = c.angulos(V)
    nudo_dir = np.array([0, np.sin(np.radians(33)), -np.cos(np.radians(33))])
    i = np.argmax((V - c.centro) @ nudo_dir / np.linalg.norm(V - c.centro, axis=1))
    T = V[i] + nudo_dir * .012
    # coordenada de mechón: ángulo alrededor del nudo
    x, y = np.array([1.0, 0, 0]), np.cross(nudo_dir, [1.0, 0, 0])
    d = V - T
    ang = np.arctan2(d @ x, d @ y)
    dist = np.linalg.norm(d, axis=1)
    h = .0085 * suave(s, -.001, .014) + .003 * np.exp(-((az - 90) / 60) ** 2) * suave(el, 20, 60)
    mechon = .5 + .5 * np.sin(ang * 23 + 2.0 * np.sin(ang * 5) + ruido(V, .03, 4) * 1.2)
    h = h + .0013 * mechon * suave(s, .004, .02)
    h = h + .010 * np.exp(-(dist / .030) ** 2)
    P = V + n * h[:, None]
    b, _, _ = grupos_borde(F, len(P))
    P[b] = V[b] - n[b] * .0015
    fibra = (ang / (2 * np.pi)) % 1
    a.agregar(P, F, solo_cabeza(W), "pelo", borde=fibra * .255, tono=.80 + .2 * mechon)
    # goma
    G, FG = toro(T + nudo_dir * .004, nudo_dir, .0125, .0062, 20, 9)
    a.agregar(G, FG, hueso(len(G), "cabeza"), "goma")
    # coleta: tubo con mechones sobre una curva que cae hasta los hombros
    esc = c.r / .115
    p = np.array([[0, 0, 0], [0, .012, -.030], [0, .000, -.062], [0, -.045, -.080], [0, -.100, -.078], [0, -.150, -.066], [0, -.190, -.058]]) * esc + T
    U, M = 34, 22
    t = np.linspace(0, 1, U)
    from scipy.interpolate import CubicSpline
    cs = CubicSpline(np.linspace(0, 1, len(p)), p)
    C, D = cs(t), cs(t, 1)
    D /= np.linalg.norm(D, axis=1, keepdims=True)
    X = np.tile([1.0, 0, 0], (U, 1))
    Y = np.cross(D, X)
    r = np.interp(t, [0, .06, .22, .45, .75, .92, 1], [.009, .011, .0215, .0265, .021, .011, .0015]) * esc
    th = np.linspace(0, 2 * np.pi, M, endpoint=False)
    Pt, fb, tn = [], [], []
    for k in range(U):
        g = th + t[k] * .55
        surco = 1 + .085 * np.sin(g * 5 + 1.3) + .05 * np.sin(g * 9 + t[k] * 3)
        R = r[k] * surco
        Pt.append(C[k] + X[k] * (np.cos(g) * R)[:, None] * 1.08 + Y[k] * (np.sin(g) * R)[:, None] * .86)
        fb.append(((g + .35 * t[k]) / (2 * np.pi)) % 1), tn.append(.78 + .22 * np.clip((surco - .9) / .2, 0, 1))
    Pt = np.vstack(Pt)
    Ft = tubo(U, M)
    # tres huesos propios para que se balancee
    Wt = np.zeros((len(Pt), len(NOMBRES) + 3))
    tt = np.repeat(t, M)
    k = np.clip(tt * 3 - .5, -1, 2)
    base = len(NOMBRES)
    Wt[:, INDICE["cabeza"]] = np.clip(1 - (tt * 3 + .5) / .8, 0, 1)
    for q in range(3):
        Wt[:, base + q] = np.clip(1 - np.abs(tt * 3 - .5 - q), 0, 1)
    Wt[:, base + 2] += np.clip(tt * 3 - 2.5, 0, 1)
    Wt /= Wt.sum(1, keepdims=True)
    a.agregar(Pt, Ft, Wt, "pelo", borde=np.concatenate(fb) * .255, tono=np.concatenate(tn))
    a.coleta = [cs(x) for x in (0.0, 1 / 3, 2 / 3, 1.0)]


def rizos(a: Atleta):
    c = Cabeza(a)
    perfil = [(0, 50), (18, 49), (36, 45), (50, 31), (60, 12), (69, -4), (77, -8), (84, 3), (92, 18), (108, 20), (120, 4), (135, -14), (155, -25), (180, -28)]
    V, F, W, s = c.cuero(perfil, 2)
    n = normales(V, F)
    P1 = vecinos(len(V), F)
    for _ in range(3):
        n = np.stack([P1 @ n[:, k] for k in range(3)], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    az, el = c.angulos(V)
    arriba = suave(el, 26, 52)
    r = np.random.default_rng(11)
    # centros de rizo repartidos (muestreo por separación mínima)
    cand = V[r.permutation(len(V))]
    cel = c.angulos(cand)[1]
    centros = []
    for q, ee in zip(cand, cel):
        sep = .0125 if ee > 38 else .0095
        if all(np.linalg.norm(q - z) > sep for z in centros):
            centros.append(q)
    centros = np.array(centros)
    d, _ = cKDTree(centros).query(V, k=1)
    bulto = np.sqrt(np.clip(1 - (d / .0088) ** 2, 0, 1))
    base = .0035 + .0185 * arriba + .006 * arriba * np.exp(-(az / 38) ** 2)
    alt = .0012 + .0068 * arriba
    h = (base + alt * bulto) * suave(s, -.0005, .010)
    P = V + n * h[:, None] + np.array([0, 0, 1.0]) * (arriba * .004)[:, None]
    P = P + .25 * (P1 @ P - P)
    b, _, _ = grupos_borde(F, len(P))
    P[b] = V[b] - n[b] * .0015
    a.agregar(P, F, solo_cabeza(W), "pelo", borde=np.full(len(P), .2), tono=.62 + .38 * bulto)
    a.coleta = None


def solo_cabeza(W):
    W = np.zeros_like(W)
    W[:, INDICE["cabeza"]] = 1
    return W


def hueso(n, h):
    W = np.zeros((n, len(NOMBRES)))
    W[:, INDICE[h]] = 1
    return W


def tubo(U, M):
    F = []
    for k in range(U - 1):
        for m in range(M):
            a, b = k * M + m, k * M + (m + 1) % M
            F += [[a, a + M, b], [b, a + M, b + M]]
    return np.array(F)


def toro(c, eje, R, r, U, M):
    x = np.cross(eje, [1.0, 0, 0]); x /= np.linalg.norm(x)
    y = np.cross(eje, x)
    V = []
    for u in np.linspace(0, 2 * np.pi, U, endpoint=False):
        rad = x * np.cos(u) + y * np.sin(u)
        for w in np.linspace(0, 2 * np.pi, M, endpoint=False):
            V.append(c + rad * (R + r * np.cos(w)) + eje * r * np.sin(w))
    F = []
    for u in range(U):
        for w in range(M):
            a, b = u * M + w, u * M + (w + 1) % M
            a2, b2 = ((u + 1) % U) * M + w, ((u + 1) % U) * M + (w + 1) % M
            F += [[a, b, a2], [b, b2, a2]]
    F = np.array(F); V = np.array(V)
    vol = np.einsum("ij,ij->i", V[F[:, 0]] - c, np.cross(V[F[:, 1]] - c, V[F[:, 2]] - c)).sum()
    return V, F if vol > 0 else F[:, ::-1]


PEINADOS = {"coleta": coleta, "rizos": rizos}
