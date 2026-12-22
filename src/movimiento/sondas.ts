/** Puntos de control sobre la piel y la ropa: sirven para apoyar el cuerpo y detectar choques con el suelo. */
import { type V3, qconj, qmul, qrot, restar, sumar } from './mat'
import type { ArchivoFigura } from './esqueleto'
import type { Cuerpo } from './solver'

export class Sondas {
  private p: V3[] = []
  private h: number[][] = []
  private w: number[][] = []
  /** Hueso dominante de cada sonda. */
  dom: number[] = []

  constructor(f: ArchivoFigura, cada = 17) {
    const m = f.cab.mallas.cuerpo
    const lee = (c: string) => {
      const [o, tipo, n] = m[c] as [number, string, number]
      return tipo === 'uint16' ? new Uint16Array(f.datos, f.base + o, n) : new Uint8Array(f.datos, f.base + o, n)
    }
    const pos = lee('pos'), hue = lee('hueso'), pes = lee('peso')
    const { nv, min, max } = m
    for (let i = 0; i < nv; i += cada) {
      this.p.push([0, 1, 2].map((k) => min[k] + (pos[k * nv + i] / 65535) * (max[k] - min[k])) as V3)
      const h: number[] = [], w: number[] = []
      for (let k = 0; k < 4; k++) if (pes[k * nv + i]) h.push(hue[k * nv + i]), w.push(pes[k * nv + i] / 255)
      this.h.push(h), this.w.push(w), this.dom.push(h[w.indexOf(Math.max(...w))])
    }
  }

  posicion(c: Cuerpo, i: number): V3 {
    let r: V3 = [0, 0, 0]
    for (let k = 0; k < this.h[i].length; k++) {
      const b = this.h[i][k]
      const H = c.e.huesos[b]
      const q = qmul(c.wq[b], qconj(H.qr))
      const x = sumar(c.wp[b], qrot(q, restar(this.p[i], H.pr)))
      const w = this.w[i][k]
      r = [r[0] + x[0] * w, r[1] + x[1] * w, r[2] + x[2] * w]
    }
    return r
  }

  get n() {
    return this.p.length
  }

  /** Altura del punto más bajo del cuerpo. */
  minimo(c: Cuerpo, filtro?: (hueso: string) => boolean): number {
    let y = Infinity
    for (let i = 0; i < this.p.length; i++) {
      if (filtro && !filtro(c.e.huesos[this.dom[i]].nombre)) continue
      y = Math.min(y, this.posicion(c, i)[1])
    }
    return y
  }
}
