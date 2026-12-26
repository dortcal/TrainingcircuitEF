/** Del papel a la foto: la perspectiva que lleva las cuatro esquinas de la hoja a donde se ven en la imagen. */
import type { Punto } from '../dominio/examenes/hoja'

export type Plano = (p: Punto) => Punto

/** Homografía por cuatro parejas de puntos. */
export function perspectiva(de: Punto[], a: Punto[]): Plano | null {
  const m: number[][] = []
  de.forEach(([x, y], i) => {
    const [u, v] = a[i]
    m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v])
  })
  for (let c = 0; c < 8; c++) {
    let p = c
    for (let f = c + 1; f < 8; f++) if (Math.abs(m[f][c]) > Math.abs(m[p][c])) p = f
    if (Math.abs(m[p][c]) < 1e-9) return null
    ;[m[c], m[p]] = [m[p], m[c]]
    for (let f = 0; f < 8; f++) {
      if (f === c) continue
      const k = m[f][c] / m[c][c]
      for (let j = c; j < 9; j++) m[f][j] -= k * m[c][j]
    }
  }
  const h = m.map((f, i) => f[8] / f[i])
  return ([x, y]) => {
    const w = h[6] * x + h[7] * y + 1
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]
  }
}
