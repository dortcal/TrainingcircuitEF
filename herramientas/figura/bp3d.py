"""Lectura de BodyParts3D 4.0 (© DBCLS, CC BY 4.0) desde el paquete npm @dagno/anatomy-model."""
from __future__ import annotations

import gzip
import json
from pathlib import Path

import numpy as np


class BodyParts3D:
    def __init__(self, raiz: Path):
        self.raiz = Path(raiz)
        self.atlas = json.loads((self.raiz / "atlas.json").read_text())
        self.por_nombre: dict[str, list[dict]] = {}
        self.por_id = {}
        for p in self.atlas["parts"]:
            self.por_nombre.setdefault(p["name"], []).append(p)
            self.por_id[p["id"]] = p
        self._trozos: dict[int, bytes] = {}

    def _trozo(self, i: int) -> bytes:
        if i not in self._trozos:
            c = self.atlas["chunks"][i]
            self._trozos[i] = gzip.decompress((self.raiz / c["gzip"]).read_bytes())
        return self._trozos[i]

    def malla(self, parte: dict) -> tuple[np.ndarray, np.ndarray]:
        b = self._trozo(parte["chunk"])
        n = parte["vertexCount"]
        v = np.frombuffer(b, dtype="<f4", count=n * 3, offset=parte["positions"]).reshape(-1, 3).astype(np.float64)
        f = np.frombuffer(b, dtype="<u4", count=parte["indexCount"], offset=parte["indices"]).reshape(-1, 3).astype(np.int64)
        return v, f

    def pieza(self, nombre: str) -> tuple[np.ndarray, np.ndarray]:
        """Une todas las mallas que comparten nombre."""
        vs, fs, n = [], [], 0
        for p in self.por_nombre[nombre]:
            v, f = self.malla(p)
            vs.append(v)
            fs.append(f + n)
            n += len(v)
        return np.concatenate(vs), np.concatenate(fs)
