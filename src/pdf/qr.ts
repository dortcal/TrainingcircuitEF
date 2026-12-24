import { encode } from 'uqr'
import { type Hoja, NOCHE } from './hoja'

/** Código QR sobre un marco blanco. Falso si lleva tantos datos que en ese tamaño no se leería. */
export function qr(h: Hoja, t: string, x: number, y: number, lado: number): boolean {
  let q: ReturnType<typeof encode>
  try { q = encode(t, { border: 0, ecc: t.length > 300 ? 'L' : 'M' }) } catch { return false }
  const m = lado / q.size
  if (m < 0.36) return false
  h.caja(x - 3, y - 3, lado + 6, lado + 6, '#ffffff', 1.5)
  q.data.forEach((f, j) => f.forEach((v, i) => v && h.caja(x + i * m, y + j * m, m + 0.02, m + 0.02, NOCHE)))
  return true
}
