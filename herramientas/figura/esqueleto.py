"""Esqueleto reducido de TRAINING EF y marcos anatómicos.

Cada hueso tiene un marco propio con la misma convención en todo el cuerpo:
  +Y  hacia el extremo proximal (arriba, con el cuerpo de pie y los brazos colgando)
  +Z  hacia delante en posición anatómica
  +X  hacia la izquierda de la figura
Así un ángulo significa lo mismo a ambos lados y el motor puede hablar de
«flexión de rodilla 90°» sin conocer la malla.
"""
from __future__ import annotations

import numpy as np

LADOS = ("I", "D")  # izquierda (+X), derecha (-X)
DEDOS = ("pulgar", "indice", "medio", "anular", "menique")

HUESOS: list[tuple[str, str | None]] = [
    ("pelvis", None), ("lumbar", "pelvis"), ("toraxBajo", "lumbar"), ("toraxAlto", "toraxBajo"),
    ("cuello", "toraxAlto"), ("cabeza", "cuello"),
]
for _l in LADOS:
    HUESOS += [
        (f"clavicula{_l}", "toraxAlto"),
        (f"brazo{_l}", f"clavicula{_l}"), (f"brazoGiro{_l}", f"brazo{_l}"),
        (f"antebrazo{_l}", f"brazoGiro{_l}"), (f"antebrazoGiro{_l}", f"antebrazo{_l}"),
        (f"mano{_l}", f"antebrazoGiro{_l}"),
    ]
    for _d in DEDOS:
        HUESOS += [(f"{_d}1{_l}", f"mano{_l}"), (f"{_d}2{_l}", f"{_d}1{_l}"), (f"{_d}3{_l}", f"{_d}2{_l}")]
    HUESOS += [
        (f"muslo{_l}", "pelvis"), (f"musloGiro{_l}", f"muslo{_l}"),
        (f"pierna{_l}", f"musloGiro{_l}"), (f"pie{_l}", f"pierna{_l}"), (f"puntera{_l}", f"pie{_l}"),
    ]
NOMBRES = [h for h, _ in HUESOS]
INDICE = {h: i for i, h in enumerate(NOMBRES)}

# Reparto de la rotación axial (evita el efecto «caramelo» en brazo, antebrazo y muslo)
GIRO = {"brazo": 0.35, "antebrazo": 0.25, "antebrazoGiro": 0.7, "muslo": 0.4}


def unit(v):
    v = np.asarray(v, dtype=float)
    return v / np.linalg.norm(v)


def marco(origen, y, z_aprox=None, x_aprox=None) -> np.ndarray:
    """Matriz 4x4 con +Y exacto y +Z (o +X) lo más cercano posible al indicado."""
    y = unit(y)
    if x_aprox is not None:
        x = unit(np.asarray(x_aprox) - y * np.dot(x_aprox, y))
        z = np.cross(x, y)
    else:
        z = unit(np.asarray(z_aprox) - y * np.dot(z_aprox, y))
        x = np.cross(y, z)
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, z, origen
    return m


def arco(a, b) -> np.ndarray:
    """Rotación mínima 3x3 que lleva a hasta b."""
    a, b = unit(a), unit(b)
    v = np.cross(a, b)
    c = float(np.dot(a, b))
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def giro_y(a) -> np.ndarray:
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


# Dirección de referencia (en el marco del padre) desde la que se mide la oscilación del
# brazo y del muslo. Está en el centro del recorrido articular: la singularidad queda en
# una postura que el cuerpo no puede adoptar.
def ref_brazo(lado):
    s = 1 if lado == "I" else -1
    return unit([0.80 * s, -0.10, 0.45])


REF_MUSLO = unit([0.0, -0.80, 0.60])


def descomponer(R_padre, R_hijo, ref):
    """Separa la orientación relativa en oscilación (swing) y giro axial (rad) alrededor de Y."""
    R = R_padre.T @ R_hijo
    direccion = -R[:, 1]
    # oscilación: lleva el marco neutro (con -Y -> ref) hasta la dirección actual
    base = arco([0, -1, 0], ref)
    S = arco(ref, direccion) @ base
    T = S.T @ R
    return S, float(np.arctan2(T[0, 2], T[0, 0]))


def marcos(j: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
    """Marcos de todos los huesos a partir de posiciones articulares y direcciones auxiliares."""
    m: dict[str, np.ndarray] = {}
    arriba, frente = np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
    m["pelvis"] = marco((j["caderaI"] + j["caderaD"]) / 2, arriba, frente)
    for h in ("lumbar", "toraxBajo", "toraxAlto", "cuello", "cabeza"):
        m[h] = marco(j[h], arriba, frente)
    for l in LADOS:
        s = 1 if l == "I" else -1
        m[f"clavicula{l}"] = marco(j[f"clavicula{l}"], arriba, frente)
        # --- brazo
        hombro, codo, muneca = j[f"hombro{l}"], j[f"codo{l}"], j[f"muneca{l}"]
        Mb = marco(hombro, hombro - codo, x_aprox=j[f"ejeCodo{l}"])
        S, t = descomponer(m[f"clavicula{l}"][:3, :3], Mb[:3, :3], ref_brazo(l))
        prox = np.eye(4)
        prox[:3, :3] = m[f"clavicula{l}"][:3, :3] @ S @ giro_y(t * GIRO["brazo"])
        prox[:3, 3] = hombro
        m[f"brazo{l}"] = prox
        Mg = Mb.copy()
        Mg[:3, 3] = hombro + (codo - hombro) * 0.42
        m[f"brazoGiro{l}"] = Mg
        # --- antebrazo: marco sin pronación, con el mismo eje de bisagra que el codo
        Ma = marco(codo, codo - muneca, x_aprox=j[f"ejeCodo{l}"])
        Mm = marco(muneca, muneca - j[f"nudillos{l}"], j[f"palma{l}"])
        # pronación existente en la malla: giro entre el marco del antebrazo y la palma
        zp = Mm[:3, 2] - Ma[:3, 1] * np.dot(Mm[:3, 2], Ma[:3, 1])
        zl = Ma[:3, :3].T @ unit(zp)
        p = float(np.arctan2(zl[0], zl[2]))  # ángulo alrededor de +Y
        for h, base, f in (("antebrazo", 0.0, GIRO["antebrazo"]), ("antebrazoGiro", 0.5, GIRO["antebrazoGiro"])):
            M = np.eye(4)
            M[:3, :3] = Ma[:3, :3] @ giro_y(p * f)
            M[:3, 3] = codo + (muneca - codo) * base
            m[f"{h}{l}"] = M
        m[f"mano{l}"] = Mm
        j[f"_pronacion{l}"] = np.degrees(-p * s)
        # --- dedos
        for d in DEDOS:
            for k in (1, 2, 3):
                a, b = j[f"{d}{k}{l}"], j[f"{d}{k + 1}{l}"]
                z = j[f"palma{l}"] if d != "pulgar" else j[f"palmaPulgar{l}"]
                m[f"{d}{k}{l}"] = marco(a, a - b, z)
        # --- pierna
        cad, rod, tob, met = j[f"cadera{l}"], j[f"rodilla{l}"], j[f"tobillo{l}"], j[f"metatarso{l}"]
        Mt = marco(cad, cad - rod, x_aprox=j[f"ejeRodilla{l}"])
        S, t = descomponer(m["pelvis"][:3, :3], Mt[:3, :3], REF_MUSLO)
        prox = np.eye(4)
        prox[:3, :3] = m["pelvis"][:3, :3] @ S @ giro_y(t * GIRO["muslo"])
        prox[:3, 3] = cad
        m[f"muslo{l}"] = prox
        Mg = Mt.copy()
        Mg[:3, 3] = cad + (rod - cad) * 0.3
        m[f"musloGiro{l}"] = Mg
        m[f"pierna{l}"] = marco(rod, rod - tob, x_aprox=j[f"ejeRodilla{l}"])
        # el pie: +Z hacia la punta, +Y vertical con la planta apoyada
        dirp = met - tob
        dirp[1] = 0
        m[f"pie{l}"] = marco(tob, arriba, dirp)
        m[f"puntera{l}"] = marco(met, arriba, dirp)
    return m
