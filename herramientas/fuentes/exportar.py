"""Fuentes estáticas para el PDF, sacadas de las variables que ya usa la aplicación.

Uso: pip install fonttools brotli && python herramientas/fuentes/exportar.py
Archivo y Atkinson Hyperlegible Next se distribuyen con licencia SIL OFL 1.1, sin nombres reservados.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RAIZ = Path(__file__).resolve().parents[2]
ORIGEN = RAIZ / "node_modules/@fontsource-variable"
SALIDA = RAIZ / "public/fuentes"
CARACTERES = "".join(map(chr, [*range(0x20, 0x7F), *range(0xA0, 0x100)])) + "€–—‘’“”•…×−→"

FUENTES = [
    ("archivo/files/archivo-latin-wdth-normal.woff2", {"wght": 800, "wdth": 122}, "ArchivoAncha", "archivo-ancha.ttf"),
    ("atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2", {"wght": 400}, "Atkinson", "atkinson.ttf"),
    ("atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2", {"wght": 700}, "AtkinsonNegrita", "atkinson-negrita.ttf"),
]

for ruta, ejes, nombre, destino in FUENTES:
    f = instancer.instantiateVariableFont(TTFont(ORIGEN / ruta), ejes)
    o = subset.Options()
    o.hinting = False
    o.layout_features = ["kern"]
    s = subset.Subsetter(o)
    s.populate(text=CARACTERES)
    s.subset(f)
    for n in (1, 4, 6, 16):
        f["name"].setName(nombre, n, 3, 1, 0x409)
    f.flavor = None
    f.save(SALIDA / destino)
    print(destino, (SALIDA / destino).stat().st_size)
