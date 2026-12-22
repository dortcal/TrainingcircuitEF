/**
 * Esqueleto de la figura. Todos los huesos comparten convención:
 * +Y hacia el extremo proximal, +Z hacia delante en posición anatómica, +X a la izquierda.
 * Con todas las rotaciones locales a cero la figura está de pie, brazos colgando y palmas al frente.
 */
import { gunzipSync } from 'fflate'
import { type Q4, type V3, qbase, qconj, qmul, qrot, restar } from './mat'

export type Lado = 'I' | 'D'
export const LADOS: Lado[] = ['I', 'D']
export const otro = (l: Lado): Lado => (l === 'I' ? 'D' : 'I')
export const signo = (l: Lado) => (l === 'I' ? 1 : -1)
export const DEDOS = ['pulgar', 'indice', 'medio', 'anular', 'menique'] as const

export interface MallaCruda {
  nv: number
  nt: number
  min: V3
  max: V3
  [canal: string]: number | V3 | [number, string, number]
}
export interface Cabecera {
  version: number
  zonas: string[]
  huesos: { n: string; p: string | null; m: number[] }[]
  puntos: {
    suelo: number
    altura: number
    ojo: V3
    radioOjo: number
    ceja: V3[]
    labio: Record<'arriba' | 'union' | 'abajo' | 'base' | 'comisura', V3>
    dedos: Record<(typeof DEDOS)[number], V3[]>
    coleta: V3[]
    pronacionReposo: number
  }
  partes: { id: string; profunda: boolean; neutra: boolean; propia: boolean }[]
  mallas: Record<string, MallaCruda>
}

export interface ArchivoFigura {
  cab: Cabecera
  datos: ArrayBuffer
  base: number
}

/** Abre el archivo TEF1 (comprimido o no). */
export function abrirFigura(bytes: Uint8Array): ArchivoFigura {
  const crudo = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes
  const copia = crudo.byteOffset % 4 === 0 ? crudo : crudo.slice()
  const vista = new DataView(copia.buffer, copia.byteOffset, copia.byteLength)
  const firma = String.fromCharCode(...copia.subarray(0, 4))
  if (firma !== 'TEF1') throw new Error('El archivo de la figura no tiene el formato esperado')
  const n = vista.getUint32(4, true)
  const cab = JSON.parse(new TextDecoder().decode(copia.subarray(8, 8 + n))) as Cabecera
  return { cab, datos: copia.buffer as ArrayBuffer, base: copia.byteOffset + 8 + n }
}

export interface Hueso {
  nombre: string
  padre: number
  /** Desplazamiento respecto al padre, en el marco del padre. */
  rel: V3
  /** Orientación y posición en la postura de la malla (reposo). */
  qr: Q4
  pr: V3
  /** Rotación local en reposo: base natural de los dedos. */
  ql: Q4
}

export class Esqueleto {
  huesos: Hueso[]
  indice: Record<string, number> = {}
  /** Longitudes de segmento en metros. */
  L: { muslo: number; pierna: number; brazo: number; antebrazo: number; mano: number }
  /** Alturas de referencia. */
  altura: number
  suela: number
  cab: Cabecera

  constructor(cab: Cabecera) {
    this.cab = cab
    this.huesos = []
    for (const [i, h] of cab.huesos.entries()) {
      const m = h.m
      const qr = qbase([m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]])
      const pr: V3 = [m[12], m[13], m[14]]
      const padre = h.p === null ? -1 : this.indice[h.p]
      const P = padre >= 0 ? this.huesos[padre] : null
      const rel = P ? qrot(qconj(P.qr), restar(pr, P.pr)) : pr
      const ql = P ? qmul(qconj(P.qr), qr) : qr
      this.indice[h.n] = i
      this.huesos.push({ nombre: h.n, padre, rel, qr, pr, ql })
    }
    const d = (a: string, b: string) => {
      const p = this.huesos[this.indice[a]].pr, q = this.huesos[this.indice[b]].pr
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
    }
    this.L = {
      muslo: d('musloI', 'piernaI'), pierna: d('piernaI', 'pieI'), brazo: d('brazoI', 'antebrazoI'),
      antebrazo: d('antebrazoI', 'manoI'), mano: d('manoI', 'medio1I'),
    }
    this.suela = cab.puntos.suelo
    this.altura = cab.puntos.altura
  }

  get n() {
    return this.huesos.length
  }
}
