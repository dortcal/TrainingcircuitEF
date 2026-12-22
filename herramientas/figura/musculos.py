"""Grupos y partes musculares de TRAINING EF y su procedencia en el atlas BodyParts3D.

Solo se trabaja el lado izquierdo; la aplicación crea el derecho por simetría.
Cada parte indica: piezas del atlas, huesos que pueden arrastrarla, eje de las fibras
y si es profunda (queda tapada por otras y se dibuja con transparencia al activarse).
"""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Parte:
    id: str                      # "grupo.parte" o "grupo"
    piezas: list[str]
    huesos: list[str]
    fibra: object = "pca"        # "pca", "cilindro" o un vector (x, y, z)
    profunda: bool = False
    caras: int = 0               # máximo de triángulos tras simplificar (0 = sin simplificar)
    propia: bool = False         # modelada para este proyecto (no existe en el atlas)
    neutra: bool = False         # tendones y fascias: nunca se iluminan
    margen: float = 0.0022      # profundidad mínima bajo la piel (m); ordena las capas
    mezcla: tuple | None = None  # (hueso distal, u inicial, u final): reparto a lo largo del músculo


PARTES: list[Parte] = [
    Parte("pectoral.clavicular", ["Clavicular part of left pectoralis major"], ["toraxAlto", "claviculaI", "brazoI", "brazoGiroI"]),
    Parte("pectoral.esternal", ["Sternocostal part of left pectoralis major", "Abdominal part of left pectoralis major"],
          ["toraxAlto", "toraxBajo", "claviculaI", "brazoI", "brazoGiroI"], caras=2200),
    Parte("deltoides.anterior", ["Clavicular part of left deltoid"], ["claviculaI", "brazoI", "brazoGiroI"]),
    Parte("deltoides.medio", ["Acromial part of left deltoid"], ["claviculaI", "brazoI", "brazoGiroI"]),
    Parte("deltoides.posterior", ["Spinal part of left deltoid"], ["toraxAlto", "claviculaI", "brazoI", "brazoGiroI"]),
    Parte("biceps.biceps", ["Long head of left biceps brachii", "Short head of left biceps brachii"], ["claviculaI", "brazoI", "brazoGiroI", "antebrazoI"]),
    Parte("biceps.braquial", ["Left brachialis", "Left coracobrachialis"], ["claviculaI", "brazoI", "brazoGiroI", "antebrazoI"]),
    Parte("triceps", ["Long head of left triceps brachii", "Lateral head of left triceps brachii", "Medial head of left triceps brachii", "Left anconeus"],
          ["claviculaI", "brazoI", "brazoGiroI", "antebrazoI"]),
    Parte("antebrazo.flexores", ["Left flexor carpi radialis", "Left palmaris longus", "Humeral head of left flexor carpi ulnaris",
                                "Ulnar head of left flexor carpi ulnaris", "Left flexor digitorum superficialis", "Humeral head of left pronator teres"],
          ["brazoGiroI", "antebrazoI", "antebrazoGiroI", "manoI"], caras=3600),
    Parte("antebrazo.extensores", ["Left brachioradialis", "Left extensor carpi radialis longus", "Left extensor carpi radialis brevis",
                                  "Left extensor digitorum", "Left extensor digiti minimi", "Left extensor carpi ulnaris",
                                  "Left abductor pollicis longus", "Left extensor pollicis brevis"],
          ["brazoGiroI", "antebrazoI", "antebrazoGiroI", "manoI"], caras=4200),
    Parte("trapecio.superior", ["Descending part of left trapezius"], ["cabeza", "cuello", "toraxAlto", "claviculaI"], caras=1300),
    Parte("trapecio.medio", ["Transverse part of left trapezius"], ["cuello", "toraxAlto", "claviculaI"], caras=1000),
    Parte("trapecio.inferior", ["Ascending part of left trapezius"], ["toraxAlto", "toraxBajo", "claviculaI"], caras=1300),
    Parte("romboides", ["Left rhomboid major", "Left rhomboid minor"], ["cuello", "toraxAlto", "claviculaI"], profunda=True, caras=1200, margen=0.008),
    Parte("dorsal.ancho", ["@dorsal"], ["pelvis", "lumbar", "toraxBajo", "toraxAlto", "claviculaI", "brazoI"], propia=True, mezcla=("brazoI", 0.80, 0.98)),
    Parte("dorsal.redondoMayor", ["Left teres major"], ["claviculaI", "brazoI"], margen=0.0048, mezcla=("brazoI", 0.55, 0.95)),
    Parte("manguito.externos", ["Left infraspinatus muscle", "Left teres minor"], ["claviculaI", "brazoI"], margen=0.0058, mezcla=("brazoI", 0.60, 0.95)),
    Parte("manguito.supraespinoso", ["Left supraspinatus"], ["claviculaI", "brazoI"], profunda=True, margen=0.009, mezcla=("brazoI", 0.65, 0.95)),
    Parte("manguito.subescapular", ["Left subscapularis"], ["claviculaI", "brazoI"], profunda=True, caras=900, margen=0.012, mezcla=("brazoI", 0.65, 0.95)),
    Parte("serrato", ["Left serratus anterior"], ["toraxAlto", "toraxBajo"], fibra="cilindro", caras=2600, margen=0.005),
    Parte("abdominal", ["@recto"], ["pelvis", "lumbar", "toraxBajo", "toraxAlto"], propia=True),
    Parte("oblicuos", ["Left external oblique"], ["pelvis", "lumbar", "toraxBajo", "toraxAlto"], fibra=(-0.62, -0.72, 0.32), caras=3800),
    Parte("transverso", ["@transverso"], ["pelvis", "lumbar", "toraxBajo"], fibra="cilindro", profunda=True, propia=True, margen=0.012),
    Parte("erectores", ["Left iliocostalis lumborum", "Left iliocostalis thoracis", "Left longissimus thoracis", "Left spinalis thoracis"],
          ["pelvis", "lumbar", "toraxBajo", "toraxAlto", "cuello"], fibra=(0, 1, 0), caras=3400, margen=0.006),
    Parte("psoasIliaco", ["Left psoas major", "Left iliacus"], ["toraxBajo", "lumbar", "pelvis", "musloI"], profunda=True, caras=1800, mezcla=("musloI", 0.62, 0.95)),
    Parte("gluteoMayor", ["Left gluteus maximus"], ["pelvis", "musloI", "musloGiroI"]),
    Parte("gluteoMedio.medio", ["Left gluteus medius", "Left gluteus minimus"], ["pelvis", "musloI"], caras=1600, margen=0.0045),
    Parte("gluteoMedio.tensor", ["Left tensor fasciae latae"], ["pelvis", "musloI", "musloGiroI"]),
    Parte("cuadriceps.rectoFemoral", ["Left rectus femoris"], ["pelvis", "musloI", "musloGiroI", "piernaI"]),
    Parte("cuadriceps.vastos", ["Left vastus lateralis", "Left vastus medialis", "Left vastus intermedius"], ["musloI", "musloGiroI", "piernaI"]),
    Parte("isquiotibiales", ["Long head of left biceps femoris", "Short head of left biceps femoris", "Left semitendinosus", "Left semimembranosus"],
          ["pelvis", "musloI", "musloGiroI", "piernaI"]),
    Parte("aductores", ["Left adductor longus", "Left adductor brevis", "Left adductor magnus", "Left pectineus", "Left gracilis"],
          ["pelvis", "musloI", "musloGiroI", "piernaI"], caras=3000, margen=0.006),
    Parte("sartorio", ["Left sartorius"], ["pelvis", "musloI", "musloGiroI", "piernaI"]),
    Parte("gemelos", ["Medial head of left gastrocnemius", "Lateral head of left gastrocnemius"], ["musloGiroI", "piernaI", "pieI"]),
    Parte("soleo", ["Left soleus"], ["piernaI", "pieI"]),
    Parte("tibialAnterior", ["Left tibialis anterior", "Left extensor digitorum longus", "Left extensor hallucis longus"], ["piernaI", "pieI"], caras=1600),
    Parte("peroneos", ["Left fibularis longus", "Left fibularis brevis"], ["piernaI", "pieI"]),
    Parte("cuello.flexores", ["Left sternocleidomastoid", "Left scalenus anterior", "Left scalenus medius", "Left omohyoid", "Left sternohyoid"],
          ["cabeza", "cuello", "toraxAlto", "claviculaI"], caras=2600),
    Parte("cuello.extensores", ["Left splenius capitis", "Left splenius cervicis", "Left semispinalis capitis", "Left levator scapulae"],
          ["cabeza", "cuello", "toraxAlto", "claviculaI"], caras=2200),
    Parte("fascia", ["Left iliotibial tract", "Left calcaneal tendon"], ["pelvis", "musloI", "musloGiroI", "piernaI", "pieI"], caras=2200, neutra=True),
]
