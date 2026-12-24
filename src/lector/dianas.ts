/** Busca las dianas de las esquinas: manchas oscuras con forma de aro y otra mancha más pequeña justo en su centro. */
import { DIANA } from '../dominio/examenes/hoja'

interface Mancha { n: number; x0: number; x1: number; y0: number; y1: number; sx: number; sy: number }
export interface Diana { x: number; y: number; lado: number }

/** Manchas de la máscara, por tramos horizontales unidos entre filas. */
function manchas(m: Uint8Array, w: number, h: number): Mancha[] {
  const padre: number[] = []
  const raiz = (i: number): number => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i }
  const tramos: number[] = [] // x0, x1, y, etiqueta
  let antes = 0
  for (let y = 0; y < h; y++) {
    const inicio = tramos.length
    let p = antes
    for (let x = 0, f = y * w; x < w; x++) {
      if (!m[f + x]) continue
      const x0 = x
      while (x < w && m[f + x]) x++
      const e = padre.length
      padre.push(e)
      // los tramos de la fila de arriba que lo tocan, también en diagonal
      while (p < inicio && tramos[p + 1] < x0) p += 4
      for (let q = p; q < inicio && tramos[q] <= x; q += 4) {
        const [a, b] = [raiz(tramos[q + 3]), raiz(e)]
        if (a !== b) padre[Math.max(a, b)] = Math.min(a, b)
      }
      tramos.push(x0, x, y, e)
    }
    antes = inicio
  }
  const l = new Map<number, Mancha>()
  for (let i = 0; i < tramos.length; i += 4) {
    const [x0, x1, y, e] = [tramos[i], tramos[i + 1], tramos[i + 2], raiz(tramos[i + 3])]
    const n = x1 - x0
    const c = l.get(e)
    if (!c) l.set(e, { n, x0, x1, y0: y, y1: y + 1, sx: ((x0 + x1 - 1) / 2) * n, sy: y * n })
    else {
      c.n += n
      c.x0 = Math.min(c.x0, x0)
      c.x1 = Math.max(c.x1, x1)
      c.y1 = y + 1
      c.sx += ((x0 + x1 - 1) / 2) * n
      c.sy += y * n
    }
  }
  return [...l.values()]
}

const PUNTO = DIANA.punto / DIANA.radio

export function dianas(m: Uint8Array, w: number, h: number): Diana[] {
  const menor = Math.max(9, Math.max(w, h) / 110)
  const mayor = Math.max(w, h) / 8
  const aros: Mancha[] = []
  const puntos: Mancha[] = []
  for (const c of manchas(m, w, h)) {
    const [a, b] = [c.x1 - c.x0, c.y1 - c.y0]
    const lado = Math.max(a, b)
    if (Math.min(a, b) < lado * 0.45) continue
    const lleno = c.n / (a * b)
    if (lado >= menor && lado <= mayor && lleno > 0.22 && lleno < 0.72) aros.push(c)
    if (lado >= menor * PUNTO * 0.6 && lado <= mayor * PUNTO * 1.6 && lleno > 0.5) puntos.push(c)
  }
  const r: Diana[] = []
  for (const c of aros) {
    const [a, b] = [c.x1 - c.x0, c.y1 - c.y0]
    const [cx, cy] = [(c.x0 + c.x1 - 1) / 2, (c.y0 + c.y1 - 1) / 2]
    const dentro = puntos.filter((p) => {
      if (p === c || p.x0 <= c.x0 || p.x1 >= c.x1 || p.y0 <= c.y0 || p.y1 >= c.y1) return false
      const k = Math.sqrt(((p.x1 - p.x0) * (p.y1 - p.y0)) / (a * b))
      return k > PUNTO * 0.5 && k < PUNTO * 1.75 && Math.abs(p.sx / p.n - cx) < a * 0.14 && Math.abs(p.sy / p.n - cy) < b * 0.14
    })
    if (dentro.length !== 1) continue
    const [p] = dentro
    // el punto y el aro dan el mismo centro; su media es más fina que cualquiera de los dos
    r.push({ x: (p.sx / p.n + cx) / 2, y: (p.sy / p.n + cy) / 2, lado: Math.sqrt(a * b) })
  }
  return r
}
