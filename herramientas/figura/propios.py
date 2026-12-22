"""Músculos que faltan en BodyParts3D y se modelan aquí sobre la geometría del propio atlas:
dorsal ancho, recto del abdomen y transverso del abdomen (lado izquierdo, espacio del atlas).

Se construyen como cintas de fibras apoyadas en la superficie exterior de costillas,
serratos, oblicuo externo y erectores. Son modelos didácticos: situación, bordes y
dirección de fibras siguen las descripciones anatómicas habituales, no una segmentación.
"""
from __future__ import annotations

import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.interpolate import griddata

from bp3d import BodyParts3D

NT, NY = 73, 64           # rejilla angular (5°) y de altura
Y0, Y1 = 0.84, 1.44


def cilindricas(p, z0=0.0):
    """θ=0 en la línea media posterior, 90° a la izquierda, 180° en la línea media anterior."""
    return np.arctan2(p[:, 0], -(p[:, 2] - z0)), p[:, 1], np.hypot(p[:, 0], p[:, 2] - z0)


def superficie(a: BodyParts3D, piezas: list[str], suave=(1.2, 1.2)) -> callable:
    P = []
    for n in piezas:
        V, F = a.pieza(n)
        P += [V, V[F].mean(1), (V[F[:, 0]] + V[F[:, 1]]) / 2]
    P = np.vstack(P)
    t, y, r = cilindricas(P)
    ok = (y > Y0) & (y < Y1)
    ti = np.clip(np.round(np.degrees(t[ok]) / 2.5).astype(int), 0, NT - 1)
    yi = np.clip(np.round((y[ok] - Y0) / (Y1 - Y0) * (NY - 1)).astype(int), 0, NY - 1)
    g = np.full((NT, NY), -1.0)
    np.maximum.at(g, (ti, yi), r[ok])
    I, J = np.nonzero(g > 0)
    GI, GJ = np.mgrid[0:NT, 0:NY]
    lleno = griddata((I, J), g[I, J], (GI, GJ), method="linear")
    cerca = griddata((I, J), g[I, J], (GI, GJ), method="nearest")
    lleno = np.where(np.isnan(lleno), cerca, lleno)
    # cierre morfológico ligero para no hundirse entre costillas
    from scipy.ndimage import grey_closing
    lleno = gaussian_filter(grey_closing(lleno, size=(3, 7), mode="nearest"), suave, mode="nearest")

    def r_de(theta, y):
        from scipy.ndimage import map_coordinates
        return map_coordinates(lleno, [np.degrees(theta) / 2.5, (np.asarray(y) - Y0) / (Y1 - Y0) * (NY - 1)], order=1, mode="nearest")
    return r_de


def punto(theta, y, r):
    return np.stack([np.sin(theta) * r, y * np.ones_like(r), -np.cos(theta) * r], -1)


def cinta(C: np.ndarray, N: np.ndarray, grosor: np.ndarray):
    """Cierra una cinta de fibras: C[u, v], normales N y grosor; devuelve malla, y (u, v, cara)."""
    nu, nv = C.shape[:2]
    ext, inn = C + N * grosor[..., None] / 2, C - N * grosor[..., None] / 2
    # anillo por estación: cara exterior v=0..1 y vuelta por la interior
    anillo = np.concatenate([ext, inn[:, ::-1]], 1)
    na = anillo.shape[1]
    V = anillo.reshape(-1, 3)
    F = []
    for i in range(nu - 1):
        for k in range(na):
            a, b = i * na + k, i * na + (k + 1) % na
            c, d = a + na, b + na
            F += [[a, b, c], [b, d, c]]
    for i, s in ((0, 1), (nu - 1, -1)):
        for k in range(nv - 1):
            a, b = i * na + k, i * na + k + 1
            c, d = i * na + na - 1 - k, i * na + na - 2 - k
            F += [[a, c, b], [b, c, d]] if s == 1 else [[a, b, c], [b, d, c]]
    F = np.array(F)
    u = np.repeat(np.linspace(0, 1, nu), na)
    v = np.tile(np.concatenate([np.linspace(0, 1, nv), np.linspace(1, 0, nv)]), nu)
    w = np.tile(np.concatenate([np.ones(nv), np.zeros(nv)]), nu)
    # orientación: volumen positivo
    vol = np.einsum("ij,ij->i", V[F[:, 0]], np.cross(V[F[:, 1]], V[F[:, 2]])).sum()
    return V, (F if vol > 0 else F[:, ::-1]), np.stack([u, v, w], 1)


def normales_rejilla(C):
    du, dv = np.gradient(C, axis=0), np.gradient(C, axis=1)
    n = np.cross(du, dv)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
    return n


def _interp(xs, ys, x):
    return np.interp(x, xs, ys)


def dorsal(a: BodyParts3D):
    costillas = [n for n in a.por_nombre if n.startswith("Left") and n.endswith(" rib")]
    base = superficie(a, costillas + ["Left serratus anterior", "Left serratus posterior inferior", "Left iliocostalis lumborum",
                                      "Left iliocostalis thoracis", "Left longissimus thoracis", "Left external oblique"])
    red = a.pieza("Left teres major")[0]
    ins = red[np.argsort(-(red[:, 0] * 1.0 + red[:, 1] * 0.4))[:25]].mean(0)
    axila = red[np.abs(red[:, 0] - 0.142) < 0.012].mean(0)
    nu, nv = 34, 17
    v = np.linspace(0, 1, nv)
    # origen: apófisis espinosas T7-T12, fascia toracolumbar (en diagonal) y cresta ilíaca
    Ot = np.radians(_interp([0, .3, .45, .8, 1], [2.5, 3, 7, 50, 74], v))
    Oy = _interp([0, .3, .45, .8, 1], [1.283, 1.175, 1.12, 1.045, 1.052], v)
    # paso por la pared lateral del tórax, camino de la axila
    Mt = np.radians(_interp([0, .5, 1], [40, 62, 90], v))
    My = _interp([0, .5, 1], [1.288, 1.225, 1.185], v)
    At = np.radians(_interp([0, 1], [66, 93], v))
    Ay = _interp([0, 1], [1.300, 1.272], v)
    us = np.linspace(0, 1, nu)
    C = np.zeros((nu, nv, 3))
    for k in range(nv):
        s = np.linspace(0, 1, 40)
        th = (1 - s) ** 2 * Ot[k] + 2 * s * (1 - s) * (2 * Mt[k] - (Ot[k] + At[k]) / 2) + s**2 * At[k]
        yy = (1 - s) ** 2 * Oy[k] + 2 * s * (1 - s) * (2 * My[k] - (Oy[k] + Ay[k]) / 2) + s**2 * Ay[k]
        P = punto(th, yy, base(th, yy) + 0.0035)
        # tramo final: se despega de las costillas y rodea por debajo hacia el húmero
        fin = ins + np.array([0.0, -0.012 + 0.022 * (1 - v[k]), 0.004 * v[k]])
        medio = axila + np.array([0.006, -0.026 + 0.020 * (1 - v[k]), 0.004 + 0.014 * v[k]])
        t = np.linspace(0, 1, 16)[1:, None]
        A = P[-1]
        Q = (1 - t) ** 3 * A + 3 * t * (1 - t) ** 2 * (A * 0.45 + medio * 0.55) + 3 * t**2 * (1 - t) * medio + t**3 * fin
        L = np.vstack([P, Q])
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]
        C[:, k] = np.stack([np.interp(us * d[-1], d, L[:, c]) for c in range(3)], 1)
    for c in range(3):
        C[..., c] = gaussian_filter(C[..., c], (1.4, 0.8), mode="nearest")
    N = normales_rejilla(C)
    fuera = C * [1, 0, 1]
    N *= np.sign((N * fuera).sum(-1, keepdims=True).mean() or 1)
    for c in range(3):
        N[..., c] = gaussian_filter(N[..., c], (1.5, 1.0), mode="nearest")
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    g = _interp([0, .08, .45, .72, .88, 1], [.0012, .0035, .0065, .0105, .010, .005], us)[:, None]
    borde = np.clip(np.minimum(v, 1 - v) / 0.13, 0, 1)[None]
    g = g * (0.25 + 0.75 * np.sqrt(borde))
    return cinta(C + N * g[..., None] / 2, N, g)


def linea_semilunar(y):
    return _interp([0.88, 0.93, 1.0, 1.08, 1.17, 1.262], [0.022, 0.042, 0.060, 0.068, 0.073, 0.080], y)


INTERSECCIONES = (1.045, 1.108, 1.172)


def recto(a: BodyParts3D):
    base = superficie(a, ["Left external oblique"] + [n for n in a.por_nombre if n.startswith("Left") and "costal cartilage" in n], suave=(1.6, 2.0))
    nu, nv = 46, 11
    ys = np.linspace(0.888, 1.258, nu)
    v = np.linspace(0, 1, nv)
    C, G = np.zeros((nu, nv, 3)), np.zeros((nu, nv))
    for i, y in enumerate(ys):
        x = 0.0045 + (linea_semilunar(y) - 0.0045) * v
        r0 = base(np.full(nv, np.pi) - np.arcsin(np.clip(x / 0.12, 0, 0.95)), np.full(nv, y))
        th = np.pi - np.arcsin(np.clip(x / r0, 0, 0.98))
        r0 = base(th, np.full(nv, y))
        # vientre entre intersecciones tendinosas
        yy = y - 0.006 * v
        surco = min(1.0, min(abs((y - 0.004) - t) for t in INTERSECCIONES) / 0.013)
        abombe = 0.35 + 0.65 * np.sqrt(np.clip(surco, 0, 1))
        perfil = np.sqrt(np.clip(np.minimum(v, 1 - v) / 0.22, 0, 1))
        punta = np.clip(min((y - 0.884) / 0.03, (1.262 - y) / 0.022), 0.1, 1)
        g = 0.0095 * (0.3 + 0.7 * perfil) * abombe * punta
        C[i] = punto(th, yy, r0 - 0.0035 + g / 2)
        G[i] = g
    N = normales_rejilla(C)
    N *= np.sign((N[..., 2]).mean())
    return cinta(C, N, G)


def transverso(a: BodyParts3D):
    base = superficie(a, ["Left external oblique"], suave=(2.0, 2.5))
    nu, nv = 26, 9
    th = np.radians(np.linspace(42, 158, nu))
    v = np.linspace(0, 1, nv)
    C, G = np.zeros((nu, nv, 3)), np.zeros((nu, nv))
    for i, t in enumerate(th):
        g = np.degrees(t)
        abajo = _interp([42, 80, 110, 158], [1.045, 1.035, 0.985, 0.905], g)
        arriba = _interp([42, 80, 110, 135, 158], [1.105, 1.095, 1.115, 1.165, 1.21], g)
        y = abajo + (arriba - abajo) * v
        C[i] = punto(np.full(nv, t), y, base(np.full(nv, t), y) - 0.0135)
        G[i] = 0.0035
    N = normales_rejilla(C)
    N *= np.sign((N * (C * [1, 0, 1])).sum(-1).mean())
    return cinta(C, N, G)


FABRICA = {"@dorsal": dorsal, "@recto": recto, "@transverso": transverso}
