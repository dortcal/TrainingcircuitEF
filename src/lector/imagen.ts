/** Una imagen en grises y las cuentas que se hacen sobre ella. Todo ocurre en el propio dispositivo. */
export interface Grises { w: number; h: number; d: Uint8Array }

export function grises(rgba: Uint8ClampedArray, w: number, h: number): Grises {
  const d = new Uint8Array(w * h)
  for (let i = 0, j = 0; i < d.length; i++, j += 4) d[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8
  return { w, h, d }
}

/** 1 donde un punto es bastante más oscuro que sus alrededores: así una sombra o una luz de lado no confunden. */
export function oscuros({ w, h, d }: Grises, parte = 0.8): Uint8Array {
  const s = new Uint32Array((w + 1) * (h + 1))
  for (let y = 0; y < h; y++) {
    let fila = 0
    for (let x = 0; x < w; x++) {
      fila += d[y * w + x]
      s[(y + 1) * (w + 1) + x + 1] = s[y * (w + 1) + x + 1] + fila
    }
  }
  const r = Math.max(8, Math.round(Math.max(w, h) / 28))
  const m = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    const [a, b] = [Math.max(0, y - r) * (w + 1), Math.min(h, y + r + 1) * (w + 1)]
    const alto = (b - a) / (w + 1)
    for (let x = 0; x < w; x++) {
      const [i, j] = [Math.max(0, x - r), Math.min(w, x + r + 1)]
      const media = (s[b + j] - s[b + i] - s[a + j] + s[a + i]) / ((j - i) * alto)
      if (d[y * w + x] < media * parte) m[y * w + x] = 1
    }
  }
  return m
}

/** Gris en un punto entre píxeles. Fuera de la imagen no hay dato. */
export function toma({ w, h, d }: Grises, x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y)
  if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return Number.NaN
  const p = x - i, q = y - j, k = j * w + i
  return (d[k] * (1 - p) + d[k + 1] * p) * (1 - q) + (d[k + w] * (1 - p) + d[k + w + 1] * p) * q
}
