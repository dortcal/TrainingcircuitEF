/**
 * La hoja de respuestas en milímetros, sobre media hoja A4 (148 × 210). El PDF la dibuja y la cámara la busca con estas
 * mismas medidas: si algo se mueve aquí, se mueve en los dos sitios.
 */
import type { Examen } from './tipos'
import { cuantasPreguntas } from './examen'

export const ANCHO = 148
export const ALTO = 210

/** Diana de cada esquina: aro grueso con un punto dentro. Ningún otro dibujo de la hoja se le parece. */
export const DIANA = { radio: 4.5, hueco: 2.8, punto: 1.5 }
export const DIANAS: Punto[] = [[13, 13], [135, 13], [135, 197], [13, 197]]
/** Cuadrados a media altura: dicen cuánto se curva el papel. */
export const TESTIGOS: Punto[] = [[13, 105], [135, 105]]
export const TESTIGO = 4

export type Punto = [x: number, y: number]

export const CASILLAS = 32
export const CODIGO = { x: 24.4, y: 194.5, ancho: 3.1, alto: 5 }
export const casilla = (i: number): Punto => [CODIGO.x + CODIGO.ancho * (i + 0.5), CODIGO.y + CODIGO.alto / 2]

export const NUMERO = { radio: 2.6, decenas: [0, 1, 2, 3].map((i): Punto => [50 + 8.6 * i, 52.5]), unidades: [...Array(10).keys()].map((i): Punto => [50 + 8.6 * i, 60]) }

export interface Trazado {
  radio: number
  /** Separación entre filas. */
  paso: number
  filas: number
  /** `[pregunta][letra]` */
  burbujas: Punto[][]
  /** Borde derecho del número de cada pregunta. */
  rotulos: Punto[]
}
const ARRIBA = 73
const ABAJO = 188

/** Dos columnas. Con menos preguntas las burbujas son más grandes. */
export function trazado(n: number, opciones: number): Trazado {
  const filas = Math.max(5, Math.ceil(n / 2))
  const paso = Math.min(11, (ABAJO - ARRIBA) / filas)
  const radio = Math.min(3, paso * 0.375)
  const entre = opciones === 3 ? 11.5 : 9.6
  const burbujas: Punto[][] = []
  const rotulos: Punto[] = []
  for (let i = 0; i < n; i++) {
    const x = i < filas ? 28 : 86
    const y = ARRIBA + paso * ((i % filas) + 0.5)
    rotulos.push([x, y])
    burbujas.push([...Array(opciones).keys()].map((k) => [x + 7.5 + entre * k, y]))
  }
  return { radio, paso, filas, burbujas, rotulos }
}

// ---------------------------------------------------------------- lo que la hoja dice de sí misma

export interface Ficha {
  codigo: number
  modelo: number
  /** Es la plantilla de corrección: sus burbujas marcadas son las respuestas. */
  plantilla: boolean
  preguntas: number
  opciones: 3 | 4
  descuento: boolean
}

function crc8(bits: number[]): number {
  let c = 0xa5
  for (const b of bits) {
    const alto = (c >> 7) ^ b
    c = (c << 1) & 0xff
    if (alto) c ^= 0x2f
  }
  return c
}
const aBits = (v: number, n: number) => [...Array(n).keys()].map((i) => (v >> (n - 1 - i)) & 1)
const deBits = (b: number[]) => b.reduce((v, x) => v * 2 + x, 0)

export function codifica(f: Ficha): number[] {
  const datos = [...aBits(f.codigo, 14), f.modelo, Number(f.plantilla), ...aBits(f.preguntas, 6), f.opciones - 3, Number(f.descuento)]
  return [...datos, ...aBits(crc8(datos), 8)]
}
export function descifra(bits: number[]): Ficha | null {
  const datos = bits.slice(0, 24)
  if (bits.length !== CASILLAS || deBits(bits.slice(24)) !== crc8(datos)) return null
  const f: Ficha = {
    codigo: deBits(datos.slice(0, 14)), modelo: datos[14], plantilla: !!datos[15], preguntas: deBits(datos.slice(16, 22)),
    opciones: datos[22] ? 4 : 3, descuento: !!datos[23],
  }
  return f.codigo > 0 && f.preguntas > 0 && f.preguntas <= 40 ? f : null
}
export const fichaDe = (e: Examen, modelo: number, plantilla = false): Ficha =>
  ({ codigo: e.codigo, modelo, plantilla, preguntas: cuantasPreguntas(e), opciones: e.opciones, descuento: e.descuento })
