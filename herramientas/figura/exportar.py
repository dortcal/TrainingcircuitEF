"""Genera public/figura/figura.bin: esqueleto, dos atletas, maniquí anatómico y músculos.

Uso:  python exportar.py <mpfb2> <BodyParts3D/model> <makehuman-data/proxies> <salida.bin>
Formato TEF1: «TEF1» + uint32 (bytes de JSON) + JSON + bloques alineados a 4 bytes, todo en gzip.
"""
from __future__ import annotations

import gzip
import json
import multiprocessing as mp
import struct
import sys
import time
from pathlib import Path

import numpy as np
import fast_simplification
from scipy.spatial import cKDTree

from encajar import Encaje, construir, cuerpo_interior, normales
from esqueleto import HUESOS, INDICE, NOMBRES, marcos
from musculos import PARTES
from peinar import PEINADOS
from vestir import Atleta, Z, ZONAS

EXTRA = ["coleta1", "coleta2", "coleta3"]
TODOS = NOMBRES + EXTRA


# ------------------------------------------------------------ oclusión ambiental
_bvh = None
_dirs = None


def _direcciones(n):
    i = np.arange(n) + .5
    phi, z = np.pi * (1 + 5**.5) * i, np.sqrt(1 - i / n)          # ponderación por coseno
    r = np.sqrt(1 - z**2)
    return np.stack([np.cos(phi) * r, np.sin(phi) * r, z], 1)


def _rayos(args):
    P, N, dmax = args
    from mathutils import Vector
    out = np.zeros((len(P), 2))
    for k in range(len(P)):
        n = N[k] if np.isfinite(N[k]).all() and np.linalg.norm(N[k]) > .5 else np.array([0, 1.0, 0])
        a = np.array([1.0, 0, 0]) if abs(n[0]) < .8 else np.array([0, 1.0, 0])
        x = np.cross(a, n); x /= np.linalg.norm(x)
        D = _dirs @ np.stack([x, np.cross(n, x), n])
        o = Vector(P[k] + n * 6e-4)
        luz = libre = 0.0
        for d in D:
            h = _bvh.ray_cast(o, Vector(d))[3]
            if h is None:
                luz += 1; libre += 1
            elif h < dmax:
                luz += (h / dmax) ** .7
            else:
                luz += 1
        out[k] = luz / len(D), libre / len(D)
    return out


def oclusion(P, N, V, F, dmax=.10, rayos=36):
    """Devuelve (luz ambiental 0-1, fracción de cielo visible) por vértice."""
    global _bvh, _dirs
    import bpy  # noqa: F401  (registra mathutils)
    from mathutils.bvhtree import BVHTree
    _bvh = BVHTree.FromPolygons(V.tolist(), F.tolist())
    _dirs = _direcciones(rayos)
    partes = np.array_split(np.arange(len(P)), 16)
    with mp.get_context("fork").Pool(4) as pool:
        r = pool.map(_rayos, [(P[i], N[i], dmax) for i in partes])
    return np.vstack(r)


# ------------------------------------------------------------------- utilidades
def simplificar(V, F, caras, attrs):
    """Reduce triángulos y hereda normales y atributos del vértice original más próximo."""
    N = normales(V, F)
    if len(F) <= caras:
        return V, F, N, attrs
    V2, F2 = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_count=caras)
    n2 = normales(V2.astype(float), F2.astype(int))
    # entre los vecinos, el que tenga normal parecida (evita mezclar caras opuestas)
    d, i = cKDTree(V).query(V2, k=6)
    coste = d + (1 - (N[i] * n2[:, None]).sum(-1)) * .004
    j = i[np.arange(len(V2)), coste.argmin(1)]
    return V2.astype(float), F2.astype(int), N[j], [a[j] for a in attrs]


def unir(piezas):
    b, out = 0, {k: [] for k in piezas[0]}
    for p in piezas:
        for k in out:
            out[k].append(p[k] + b if k == "F" else p[k])
        b += len(p["V"])
    return {k: np.concatenate(v) for k, v in out.items()}


def compactar(V, F, *A):
    u, inv = np.unique(F, return_inverse=True)
    return (V[u], inv.reshape(-1, 3), *[a[u] for a in A])


def ordenar(F):
    """Ordena los triángulos por vecindad: mejora la compresión y la caché de vértices."""
    return F[np.argsort(F.min(1), kind="stable")]


class Escritor:
    def __init__(self):
        self.b = bytearray()
        self.meta = {}

    def bloque(self, a: np.ndarray) -> list:
        while len(self.b) % 4:
            self.b.append(0)
        o = len(self.b)
        self.b += a.tobytes()
        return [o, a.dtype.name, a.size]

    def malla(self, nombre, V, N, F, W, **canales):
        lo, hi = V.min(0), V.max(0)
        q = np.round((V - lo) / (hi - lo) * 65535).astype("<u2")
        N = np.nan_to_num(N)
        N = N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
        nb = W.shape[1]
        idx = np.argsort(-W, axis=1)[:, :4]
        w = np.take_along_axis(W, idx, 1)
        w = w / w.sum(1, keepdims=True)
        wi = np.floor(w * 255).astype(int)
        falta = 255 - wi.sum(1)
        wi[:, 0] += falta
        idx = np.where(wi > 0, idx, 0)
        assert nb <= 255 and wi.max() <= 255 and wi.min() >= 0
        F = ordenar(F)
        # canales separados por componente: comprimen mucho mejor
        self.meta[nombre] = dict(
            nv=len(V), nt=len(F), min=[round(float(x), 6) for x in lo], max=[round(float(x), 6) for x in hi],
            pos=self.bloque(q.T.copy()), nor=self.bloque(np.round(N * 127).astype(np.int8).T.copy()),
            hueso=self.bloque(idx.astype(np.uint8).T.copy()), peso=self.bloque(wi.astype(np.uint8).T.copy()),
            ind=self.bloque(F.astype("<u2" if len(V) < 65536 else "<u4")),
            **{k: self.bloque(np.clip(np.round(a), 0, 255).astype(np.uint8)) for k, a in canales.items()})


def ampliar(W):
    return W if W.shape[1] == len(TODOS) else np.hstack([W, np.zeros((len(W), len(TODOS) - W.shape[1]))])


def main(mpfb, bp3d, ropa, salida):
    t0 = time.time()
    log = lambda *a: print(f"[{time.time() - t0:5.1f}s]", *a, flush=True)
    e = Encaje(mpfb, bp3d)
    esc = Escritor()
    # ---------------------------------------------------------------- atletas
    LIMITE = dict(piel=11500, camiseta=5000, pantalon=2600, zapatilla=3100, pelo=5600)
    coleta = None
    base = None
    for nombre in ("coleta", "rizos"):
        a = Atleta(e, ropa)
        a.vestir(); a.cuerpo_visible()
        n = len(a.piezas)
        PEINADOS[nombre](a)
        ps = []
        for k, p in enumerate(a.piezas):
            z = ZONAS[int(p["zona"][0])]
            if k < n and base is not None:
                continue
            lim = LIMITE.get("zapatilla" if z in ("suela", "calcetin") else z, 10**9)
            V, F, N, (W, zo, bo, to) = simplificar(p["V"], p["F"], lim, [ampliar(p["W"]), p["zona"], p["borde"], p["tono"]])
            ps.append(dict(V=V, F=F, N=N, W=W, zona=zo, borde=bo, tono=to, comun=np.full(len(V), k < n)))
        if base is None:
            base = unir([p for p in ps if p["comun"][0]])
            luz = oclusion(base["V"], base["N"], base["V"], base["F"])[:, 0]
            esc.malla("cuerpo", base["V"], base["N"], base["F"], base["W"], zona=base["zona"], borde=base["borde"] * 1000, tono=base["tono"] * 255, luz=luz * 255)
            log("cuerpo", len(base["V"]), len(base["F"]))
        pelo = unir([p for p in ps if not p["comun"][0]])
        V, F = np.vstack([base["V"], pelo["V"]]), np.vstack([base["F"], pelo["F"] + len(base["V"])])
        luz = oclusion(pelo["V"], pelo["N"], V, F, dmax=.05)[:, 0]
        esc.malla(f"pelo-{nombre}", pelo["V"], pelo["N"], pelo["F"], pelo["W"], zona=pelo["zona"], borde=pelo["borde"] * 1000, tono=pelo["tono"] * 255, luz=luz * 255)
        log("pelo", nombre, len(pelo["V"]), len(pelo["F"]))
        if a.coleta is not None:
            coleta = a.coleta
        suelo = a.suelo
    # ------------------------------------------------ anatomía: maniquí y músculos
    mus = construir(e, lambda *x: None)
    inter = cuerpo_interior(e, mus)
    calz = [p for p in a.piezas if int(p["zona"][0]) in (Z["suela"], Z["zapatilla"], Z["calcetin"])][0]
    # dentro de la zapatilla no hace falta pie
    pie = e.v[: e.n, 1] < 0.062
    from encajar import cortar
    A, F = cortar(np.hstack([inter, e.W]), e.Fc, inter[:, 1] - 0.058)
    V, F, N, (W,) = simplificar(A[:, :3], F, 12500, [ampliar(A[:, 3:])])
    ojos = [p for p in a.piezas if int(p["zona"][0]) == Z["ojo"]]
    from vestir import suave
    Vz, Fz = calz["V"], calz["F"]
    bajo = (Vz[:, 1] - Vz[:, 1].min()) < 0.112
    fz = Fz[bajo[Fz].all(1)]
    Vz, Fz, Wz = compactar(Vz, fz, ampliar(calz["W"]))
    man = unir([dict(V=V, F=F, N=N, W=W, zona=np.zeros(len(V)))] +
               [dict(V=p["V"], F=p["F"], N=normales(p["V"], p["F"]), W=ampliar(p["W"]), zona=np.full(len(p["V"]), 1)) for p in ojos] +
               [dict(V=Vz, F=Fz, N=normales(Vz, Fz), W=Wz, zona=np.full(len(Vz), 2))])
    log("maniquí", len(man["V"]), len(man["F"]))
    ms = []
    for k, m in enumerate(mus):
        ms.append(dict(V=m["V"], F=m["F"], N=normales(m["V"], m["F"]), W=ampliar(m["W"]), parte=np.full(len(m["V"]), k),
                       u=m["u"], p=m["p"], q=m["q"], t=m["t"]))
    M = unir(ms)
    espejo = M["V"] * [-1, 1, 1]
    n = len(M["V"])
    Vt = np.vstack([man["V"], M["V"], espejo])
    Ft = np.vstack([man["F"], M["F"] + len(man["V"]), M["F"][:, ::-1] + len(man["V"]) + n])
    ao = oclusion(M["V"], M["N"], Vt, Ft, dmax=.035, rayos=40)
    prof = np.array([p.profunda for p in PARTES])[M["parte"].astype(int)]
    oculto = (ao[:, 1] < .012) & ~prof
    F = M["F"][~oculto[M["F"]].all(1)]
    log("músculos", n, len(M["F"]), "-> visibles", len(F))
    V, F, N, W, parte, u, p, q, t, luz = compactar(M["V"], F, M["N"], M["W"], M["parte"], M["u"], M["p"], M["q"], M["t"], ao[:, 0])
    esc.malla("musculos", V, N, F, W, parte=parte, u=u * 255, p=(p * .5 + .5) * 255, q=(q * .5 + .5) * 255, tendon=t * 255, luz=luz * 255)
    luzm = oclusion(man["V"], man["N"], Vt, Ft, dmax=.06, rayos=28)[:, 0]
    esc.malla("maniqui", man["V"], man["N"], man["F"], man["W"], zona=man["zona"], luz=luzm * 255)
    log("AO de anatomía")
    # ------------------------------------------------------------- esqueleto
    R = marcos(e.jm)
    huesos = [dict(n=h, p=p, m=[round(float(x), 6) for x in R[h].T.ravel()]) for h, p in HUESOS]
    pts = coleta
    padre = "cabeza"
    for k, h in enumerate(EXTRA):
        m = np.eye(4)
        m[:3, 3] = pts[k]
        huesos.append(dict(n=h, p=padre, m=[round(float(x), 6) for x in m.T.ravel()]))
        padre = h
    j = e.jm
    caja = lambda V: [[round(float(x), 5) for x in V.min(0)], [round(float(x), 5) for x in V.max(0)]]
    ojo = e.v[np.unique(e.m.caras_de("helper-l-eye"))]
    an = e.m.articulaciones(e.v)
    r5 = lambda v: [round(float(x), 5) for x in v]
    puntos = dict(
        suelo=round(float(suelo), 5), altura=round(float(e.v[: e.n, 1].max() - suelo), 5),
        ojo=r5(ojo.mean(0)), radioOjo=round(float(np.ptp(ojo[:, 1]) / 2), 5),
        ceja=[r5(an["oculi01.L"][1]), r5(an["oculi01.L"][0]), r5(an["oculi02.L"][0])],
        labio=dict(arriba=r5(an["oris06"][1]), union=r5(an["oris05"][1]), abajo=r5(an["oris01"][1]), base=r5(an["oris01"][0]), comisura=r5(an["oris07.L"][1])),
        dedos={d: [r5(j[f"{d}{k}I"]) for k in (1, 2, 3, 4)] for d in ("pulgar", "indice", "medio", "anular", "menique")},
        coleta=[r5(x) for x in pts], pronacionReposo=round(float(j["_pronacionI"]), 3))
    cab = dict(version=1, zonas=ZONAS, huesos=huesos, puntos=puntos,
               partes=[dict(id=p.id, profunda=p.profunda, neutra=p.neutra, propia=p.propia) for p in PARTES], mallas=esc.meta)
    js = json.dumps(cab, ensure_ascii=False, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    crudo = b"TEF1" + struct.pack("<I", len(js)) + js + bytes(esc.b)
    Path(salida).parent.mkdir(parents=True, exist_ok=True)
    Path(salida).write_bytes(gzip.compress(crudo, 9, mtime=0))
    log(f"{salida}: {len(crudo) / 1e6:.2f} MB -> {Path(salida).stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main(*sys.argv[1:5])
