"""Ajusta el atlas muscular (BodyParts3D) al cuerpo adolescente (MakeHuman) y calcula pesos."""
from __future__ import annotations

import numpy as np
from scipy.spatial import cKDTree

from bp3d import BodyParts3D
from esqueleto import DEDOS, INDICE, LADOS, NOMBRES, marcos, unit
from mh import MakeHuman

ALTURA = 1.56  # metros

# hueso de MakeHuman -> hueso reducido
MAPA_FIJO = {
    "root": "pelvis", "pelvis.L": "pelvis", "pelvis.R": "pelvis",
    "spine05": "lumbar", "spine04": "lumbar", "spine03": "toraxBajo", "spine02": "toraxBajo",
    "spine01": "toraxAlto", "breast.L": "toraxAlto", "breast.R": "toraxAlto",
    "neck01": "cuello", "neck02": "cuello", "neck03": "cabeza",
}


def mapa_hueso(n: str) -> str:
    if n in MAPA_FIJO:
        return MAPA_FIJO[n]
    base, _, lado = n.partition(".")
    l = {"L": "I", "R": "D"}.get(lado, "")
    simple = {"clavicle": "clavicula", "shoulder01": "clavicula", "upperarm01": "brazo", "upperarm02": "brazoGiro",
              "lowerarm01": "antebrazo", "lowerarm02": "antebrazoGiro", "wrist": "mano", "upperleg01": "muslo",
              "upperleg02": "musloGiro", "lowerleg01": "pierna", "lowerleg02": "pierna", "foot": "pie"}
    if base in simple:
        return simple[base] + l
    if base.startswith("metacarpal"):
        return "mano" + l
    if base.startswith("toe"):
        return "puntera" + l
    if base.startswith("finger"):
        d, k = base[6:].split("-")
        return f"{DEDOS[int(d) - 1]}{k}{l}"
    return "cabeza"  # cara, mandíbula, ojos, lengua


def cuerpo(m: MakeHuman, **forma):
    v = m.forma(**forma)
    c = v[:13380]
    esc = ALTURA / (c[:, 1].max() - c[:, 1].min())
    v = v * esc
    v[:, 1] -= v[:13380, 1].min()
    return v


def pesos_reducidos(m: MakeHuman, n: int) -> np.ndarray:
    W = np.zeros((n, len(NOMBRES)))
    for h, pares in m.pesos().items():
        i = INDICE[mapa_hueso(h)]
        idx = pares[:, 0].astype(int)
        ok = idx < n
        np.add.at(W, (idx[ok], np.full(ok.sum(), i)), pares[ok, 1])
    s = W.sum(1, keepdims=True)
    s[s == 0] = 1
    return W / s


def articulaciones_mh(m: MakeHuman, v: np.ndarray) -> dict[str, np.ndarray]:
    a = m.articulaciones(v)
    j: dict[str, np.ndarray] = {}
    for l, L in (("I", "L"), ("D", "R")):
        s = 1 if l == "I" else -1
        j[f"cadera{l}"] = a[f"upperleg01.{L}"][0]
        j[f"rodilla{l}"] = a[f"lowerleg01.{L}"][0]
        j[f"tobillo{l}"] = a[f"foot.{L}"][0]
        j[f"metatarso{l}"] = np.mean([a[f"toe{k}-1.{L}"][0] for k in (1, 2, 3)], 0)
        j[f"clavicula{l}"] = a[f"clavicle.{L}"][0]
        j[f"hombro{l}"] = a[f"upperarm01.{L}"][0]
        j[f"codo{l}"] = a[f"lowerarm01.{L}"][0]
        j[f"muneca{l}"] = a[f"wrist.{L}"][0]
        ub, ua = j[f"codo{l}"] - j[f"hombro{l}"], j[f"muneca{l}"] - j[f"codo{l}"]
        j[f"ejeCodo{l}"] = -unit(np.cross(ub, ua))
        mt, pt = j[f"rodilla{l}"] - j[f"cadera{l}"], j[f"tobillo{l}"] - j[f"rodilla{l}"]
        j[f"ejeRodilla{l}"] = unit(np.cross(mt, pt))
        for d, k in zip(DEDOS, range(1, 6)):
            for f in (1, 2, 3):
                j[f"{d}{f}{l}"] = a[f"finger{k}-{f}.{L}"][0]
            j[f"{d}4{l}"] = a[f"finger{k}-3.{L}"][1]
        j[f"nudillos{l}"] = (j[f"medio1{l}"] + j[f"anular1{l}"]) / 2
        a_indice = j[f"indice1{l}"] - j[f"menique1{l}"]
        a_dedos = j[f"nudillos{l}"] - j[f"muneca{l}"]
        # normal que sale de la palma
        j[f"palma{l}"] = unit(np.cross(a_dedos, a_indice)) * s
        dp = j[f"pulgar3{l}"] - j[f"pulgar1{l}"]
        eje = unit(np.cross(dp, a_dedos))
        j[f"palmaPulgar{l}"] = unit(np.cross(eje, dp)) if s else eje
    cad = (j["caderaI"] + j["caderaD"]) / 2
    cue = a["neck01"][0]
    # alturas de la columna, tomadas de las proporciones del atlas (ver articulaciones_bp)
    j["_cadera"], j["_c7"] = cad, cue
    j["cabeza"] = a["head"][0]
    j["cuello"] = cue
    return j


def esfera(p: np.ndarray) -> np.ndarray:
    A = np.c_[2 * p, np.ones(len(p))]
    b = (p**2).sum(1)
    return np.linalg.lstsq(A, b, rcond=None)[0][:3]


def articulaciones_bp(a: BodyParts3D) -> dict[str, np.ndarray]:
    j: dict[str, np.ndarray] = {}
    for l, L in (("I", "Left"), ("D", "Right")):
        s = 1 if l == "I" else -1
        fem = a.pieza(f"{L} femur")[0]
        x = fem[:, 0] * s
        cab = fem[(x < x.min() + 0.042) & (fem[:, 1] > fem[:, 1].max() - 0.055)]
        j[f"cadera{l}"] = esfera(cab)
        con = fem[fem[:, 1] < fem[:, 1].min() + 0.03]
        j[f"rodilla{l}"] = con.mean(0) + [0, 0.004, 0]
        lat, med = con[np.argmax(con[:, 0] * s)], con[np.argmin(con[:, 0] * s)]
        j[f"ejeRodilla{l}"] = unit((lat - med) * s * [1, 1, 0.3])
        tal = a.pieza(f"{L} talus")[0]
        j[f"tobillo{l}"] = tal[tal[:, 1] > np.percentile(tal[:, 1], 40)].mean(0)
        cabezas = []
        for o in ("first", "second", "third"):
            mt = a.pieza(f"{L} {o} metatarsal bone")[0]
            cabezas.append(mt[mt[:, 2] > mt[:, 2].max() - 0.015].mean(0))
        j[f"metatarso{l}"] = np.mean(cabezas, 0)
        hum = a.pieza(f"{L} humerus")[0]
        x = hum[:, 0] * s
        cab = hum[(hum[:, 1] > hum[:, 1].max() - 0.04) & (x < np.median(x[hum[:, 1] > hum[:, 1].max() - 0.04]) + 0.004)]
        j[f"hombro{l}"] = esfera(cab)
        dist = hum[hum[:, 1] < hum[:, 1].min() + 0.03]
        j[f"codo{l}"] = dist[dist[:, 1] < dist[:, 1].min() + 0.02].mean(0) + [0, 0.004, 0]
        lat, med = dist[np.argmax(dist[:, 0] * s)], dist[np.argmin(dist[:, 0] * s)]
        j[f"ejeCodo{l}"] = unit((lat - med) * s)
        rad, uln = a.pieza(f"{L} radius")[0], a.pieza(f"{L} ulna")[0]
        r = rad[rad[:, 1] < rad[:, 1].min() + 0.012].mean(0)
        u = uln[uln[:, 1] < uln[:, 1].min() + 0.012].mean(0)
        j[f"muneca{l}"] = r * 0.6 + u * 0.4 + [0, -0.006, 0]
        ks = {}
        for o, d in (("second", "indice"), ("third", "medio"), ("fourth", "anular"), ("fifth", "menique")):
            mc = a.pieza(f"{L} {o} metacarpal bone")[0]
            ks[d] = mc[mc[:, 1] < mc[:, 1].min() + 0.012].mean(0)
        j[f"nudillos{l}"] = (ks["medio"] + ks["anular"]) / 2
        j[f"palma{l}"] = unit(np.cross(j[f"nudillos{l}"] - j[f"muneca{l}"], ks["indice"] - ks["menique"])) * s
        # los dedos del atlas no se usan: marcos triviales junto a los nudillos
        for d in DEDOS:
            base = ks.get(d, ks["indice"])
            ab = unit(j[f"nudillos{l}"] - j[f"muneca{l}"])
            for k in (1, 2, 3, 4):
                j[f"{d}{k}{l}"] = base + ab * 0.025 * (k - 1)
        j[f"palmaPulgar{l}"] = j[f"palma{l}"]
        cla = a.pieza(f"{L} clavicle")[0]
        x = cla[:, 0] * s
        j[f"clavicula{l}"] = cla[x < x.min() + 0.015].mean(0)
    disco = lambda n: a.pieza(f"Intervertebral disk of {n} vertebra")[0].mean(0)
    j["lumbar"] = disco("fifth lumbar")
    j["toraxBajo"] = disco("first lumbar")
    j["toraxAlto"] = disco("seventh thoracic")
    j["cuello"] = disco("seventh cervical")
    ocs = a.pieza("Atlas")[0]
    j["cabeza"] = ocs.mean(0) + [0, 0.012, 0]
    return j


def completar_columna(jm: dict, jb: dict) -> None:
    """Coloca las articulaciones de la columna del cuerpo en las mismas proporciones que el atlas."""
    cb = (jb["caderaI"] + jb["caderaD"]) / 2
    kb = jb["cuello"]
    for h in ("lumbar", "toraxBajo", "toraxAlto"):
        t = (jb[h][1] - cb[1]) / (kb[1] - cb[1])
        base = jm["_cadera"] + (jm["_c7"] - jm["_cadera"]) * t
        # desplazamiento sagital respecto a la línea cadera-C7
        dz = jb[h][2] - (cb[2] + (kb[2] - cb[2]) * t)
        jm[h] = np.array([0.0, base[1], base[2] + dz * 0.9])
    jm["cuello"] = jm["_c7"].copy()


def aplicar(W: np.ndarray, T: np.ndarray, v: np.ndarray) -> np.ndarray:
    M = np.einsum("nb,bij->nij", W, T)
    return np.einsum("nij,nj->ni", M[:, :3, :3], v) + M[:, :3, 3]


def desaplicar(W: np.ndarray, T: np.ndarray, v: np.ndarray) -> np.ndarray:
    M = np.einsum("nb,bij->nij", W, T)
    inv = np.linalg.inv(M)
    return np.einsum("nij,nj->ni", inv[:, :3, :3], v) + inv[:, :3, 3]


def transformaciones(jm: dict, jb: dict) -> np.ndarray:
    """Por hueso: del reposo del cuerpo a la postura del atlas, con escala axial por segmento."""
    Mm, Mb = marcos(jm), marcos(jb)
    largo = lambda j, a, b: np.linalg.norm(j[a] - j[b])
    general = largo(jb, "caderaI", "rodillaI") / largo(jm, "caderaI", "rodillaI")
    T = np.zeros((len(NOMBRES), 4, 4))
    for h in NOMBRES:
        ey, er = general, general
        l = h[-1]
        if h.startswith(("brazo",)):
            ey = largo(jb, f"hombro{l}", f"codo{l}") / largo(jm, f"hombro{l}", f"codo{l}")
        elif h.startswith("antebrazo"):
            ey = largo(jb, f"codo{l}", f"muneca{l}") / largo(jm, f"codo{l}", f"muneca{l}")
        elif h.startswith("muslo"):
            ey = general
        elif h.startswith("pierna"):
            ey = largo(jb, f"rodilla{l}", f"tobillo{l}") / largo(jm, f"rodilla{l}", f"tobillo{l}")
        elif h in ("lumbar", "toraxBajo", "toraxAlto", "pelvis"):
            ey = largo(jb, "cuello", "lumbar") / largo(jm, "cuello", "lumbar")
            er = 0.5 * (ey + largo(jb, "hombroI", "hombroD") / largo(jm, "hombroI", "hombroD"))
        elif h.startswith("clavicula"):
            ey = er = largo(jb, f"clavicula{l}", f"hombro{l}") / largo(jm, f"clavicula{l}", f"hombro{l}")
        S = np.diag([er, ey, er, 1.0])
        T[INDICE[h]] = Mb[h] @ S @ np.linalg.inv(Mm[h])
    return T
