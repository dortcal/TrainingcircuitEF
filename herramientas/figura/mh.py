"""Lectura de la malla humana de MakeHuman / MPFB2 (CC0) y sus formas corporales.

Trabaja solo con numpy: no necesita torch ni Blender. Unidades de salida: metros,
eje Y hacia arriba, la figura mira hacia +Z y su lado izquierdo queda en +X.
"""
from __future__ import annotations

import gzip
import json
from pathlib import Path

import numpy as np


class MakeHuman:
    def __init__(self, raiz: Path):
        self.raiz = Path(raiz)
        self._cargar_base()
        self.grupos = json.loads((self.raiz / "mesh_metadata/basemesh_vertex_groups.json").read_text())
        self._cache: dict[str, tuple[np.ndarray, np.ndarray]] = {}

    # ------------------------------------------------------------------ malla
    def _cargar_base(self) -> None:
        v, vt, caras, uvs, grupo_de = [], [], [], [], []
        grupo = ""
        for linea in (self.raiz / "3dobjs/base.obj").read_text().splitlines():
            if linea.startswith("v "):
                v.append([float(x) for x in linea.split()[1:4]])
            elif linea.startswith("vt "):
                vt.append([float(x) for x in linea.split()[1:3]])
            elif linea.startswith("g "):
                grupo = linea[2:].strip()
            elif linea.startswith("f "):
                partes = [p.split("/") for p in linea.split()[1:]]
                caras.append([int(p[0]) - 1 for p in partes])
                uvs.append([int(p[1]) - 1 if len(p) > 1 and p[1] else -1 for p in partes])
                grupo_de.append(grupo)
        self.v0 = np.array(v, dtype=np.float64) * 0.1
        self.vt = np.array(vt, dtype=np.float64)
        self.caras = caras
        self.caras_uv = uvs
        self.grupo_cara = np.array(grupo_de)

    def caras_de(self, grupo: str) -> np.ndarray:
        idx = np.nonzero(self.grupo_cara == grupo)[0]
        return np.array([self.caras[i] for i in idx if len(self.caras[i]) == 4])

    def indices_de(self, grupo: str) -> np.ndarray:
        rangos = self.grupos[grupo]
        return np.concatenate([np.arange(a, b + 1) for a, b in rangos])

    # ---------------------------------------------------------------- formas
    def _objetivo(self, ruta: str) -> tuple[np.ndarray, np.ndarray]:
        if ruta not in self._cache:
            idx, d = [], []
            p = self.raiz / "targets" / (ruta + ".target.gz")
            if p.exists():
                for linea in gzip.open(p, "rt"):
                    linea = linea.strip()
                    if not linea or linea.startswith("#"):
                        continue
                    a = linea.split()
                    idx.append(int(a[0]))
                    d.append([float(x) for x in a[1:4]])
            self._cache[ruta] = (np.array(idx, dtype=int), np.array(d, dtype=np.float64).reshape(-1, 3) * 0.1)
        return self._cache[ruta]

    def forma(self, *, genero=0.5, edad=0.26, musculo=0.6, peso=0.5, proporcion=0.5, altura=0.5,
              pecho=0.0, etnia=None, detalles: dict[str, float] | None = None) -> np.ndarray:
        """Devuelve los vértices (metros) de un cuerpo según los macroparámetros de MakeHuman.

        edad: 0,1875 equivale a unos 10 años y 0,5 a unos 25 (escala propia de MakeHuman).
        """
        etnia = etnia or {"african": 1 / 3, "asian": 1 / 3, "caucasian": 1 / 3}

        def tramo(valor, puntos):
            pesos = {}
            for (x0, n0), (x1, n1) in zip(puntos, puntos[1:]):
                if x0 <= valor <= x1:
                    t = (valor - x0) / (x1 - x0)
                    pesos[n0] = pesos.get(n0, 0) + 1 - t
                    pesos[n1] = pesos.get(n1, 0) + t
                    break
            return {k: w for k, w in pesos.items() if w > 1e-6}

        g = tramo(genero, [(0, "female"), (1, "male")])
        e = tramo(edad, [(0, "baby"), (0.1875, "child"), (0.5, "young"), (1, "old")])
        m = tramo(musculo, [(0, "minmuscle"), (0.5, "averagemuscle"), (1, "maxmuscle")])
        w = tramo(peso, [(0, "minweight"), (0.5, "averageweight"), (1, "maxweight")])
        p = tramo(proporcion, [(0, "uncommonproportions"), (0.5, ""), (1, "idealproportions")])
        h = tramo(altura, [(0, "minheight"), (0.5, ""), (1, "maxheight")])
        c = tramo(pecho, [(0, "mincup"), (0.5, "averagecup"), (1, "maxcup")])

        v = self.v0.copy()

        def sumar(ruta, peso_):
            if peso_ <= 1e-6:
                return
            idx, d = self._objetivo(ruta)
            if len(idx):
                v[idx] += d * peso_

        for r, wr in etnia.items():
            for gg, wg in g.items():
                for ee, we in e.items():
                    sumar(f"macrodetails/{r}-{gg}-{ee}", wr * wg * we)
        for gg, wg in g.items():
            for ee, we in e.items():
                for mm, wm in m.items():
                    for ww, wwt in w.items():
                        base = wg * we * wm * wwt
                        sumar(f"macrodetails/universal-{gg}-{ee}-{mm}-{ww}", base)
                        for pp, wp in p.items():
                            if pp:
                                sumar(f"macrodetails/proportions/{gg}-{ee}-{mm}-{ww}-{pp}", base * wp)
                        for hh, wh in h.items():
                            if hh:
                                sumar(f"macrodetails/height/{gg}-{ee}-{mm}-{ww}-{hh}", base * wh)
                        if gg == "female":
                            for cc, wc in c.items():
                                sumar(f"breast/{gg}-{ee}-{mm}-{ww}-{cc}-averagefirmness", base * wc)
        for ruta, wd in (detalles or {}).items():
            sumar(ruta, wd)
        return v

    # ------------------------------------------------------------ esqueleto
    def huesos(self, nombre="default") -> dict:
        return json.loads((self.raiz / f"rigs/standard/rig.{nombre}.json").read_text())

    def punto(self, v: np.ndarray, ref: dict) -> np.ndarray:
        if ref["strategy"] == "CUBE":
            return v[self.indices_de(ref["cube_name"])].mean(0)
        if ref["strategy"] == "VERTEX":
            return v[ref["vertex_index"]]
        if ref["strategy"] == "MEAN":
            return v[ref["vertex_indices"]].mean(0)
        raise ValueError(ref)

    def articulaciones(self, v: np.ndarray) -> dict[str, tuple[np.ndarray, np.ndarray, str]]:
        return {k: (self.punto(v, b["head"]), self.punto(v, b["tail"]), b["parent"]) for k, b in self.huesos().items()}

    def pesos(self, nombre="default") -> dict[str, np.ndarray]:
        w = json.loads((self.raiz / f"rigs/standard/weights.{nombre}.json").read_text())["weights"]
        return {k: np.array(x) for k, x in w.items() if len(x)}
