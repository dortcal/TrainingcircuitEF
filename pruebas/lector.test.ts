/** El lector se prueba con hojas dibujadas aquí mismo a partir de las medidas del papel, vistas de lado y con ruido. */
import { describe, expect, it } from 'vitest'
import { dado } from '../src/dominio/examenes/azar'
import {
  ALTO, ANCHO, CODIGO, codifica, descifra, DIANA, DIANAS, type Ficha, NUMERO, type Punto, TESTIGO, TESTIGOS, trazado,
} from '../src/dominio/examenes/hoja'
import { BLANCO, DOBLE } from '../src/dominio/examenes/tipos'
import type { Grises } from '../src/lector/imagen'
import { lee } from '../src/lector/lee'
import { perspectiva } from '../src/lector/plano'
import { mira } from '../src/lector/vista'

const FICHA: Ficha = { codigo: 2727, modelo: 1, plantilla: false, preguntas: 20, opciones: 4, descuento: false }
interface Marca { p: Punto; radio: number; gris: number }
interface Dibujo { ficha: Ficha; marcas: Marca[]; esquinas: Punto[]; w?: number; h?: number; sombra?: number; ruido?: number }

interface Trazo { p: Punto; gris: (distancia: number) => number | null }
const FRENTE: Punto[] = [[190, 40], [780, 40], [780, 877], [190, 877]]

/** Gris de cada punto del papel: 0 es negro y 255, blanco. */
function papel(ficha: Ficha, marcas: Marca[]) {
  const bits = codifica(ficha)
  const t = trazado(ficha.preguntas, ficha.opciones)
  const aros: [Punto, number][] = [...t.burbujas.flat().map((p): [Punto, number] => [p, t.radio]), ...[...NUMERO.decenas, ...NUMERO.unidades].map((p): [Punto, number] => [p, NUMERO.radio])]
  // por casillas de 4 mm, para no mirar todos los círculos en cada punto
  const cerca = new Map<number, Trazo[]>()
  const pon = (p: Punto, r: number, gris: Trazo['gris']) => {
    for (let i = Math.floor((p[0] - r) / 4); i <= (p[0] + r) / 4; i++) for (let j = Math.floor((p[1] - r) / 4); j <= (p[1] + r) / 4; j++) {
      const k = i * 100 + j
      cerca.set(k, [...cerca.get(k) ?? [], { p, gris }])
    }
  }
  for (const m of marcas) pon(m.p, m.radio, (d) => (d <= m.radio ? m.gris : null))
  for (const d of DIANAS) pon(d, DIANA.radio, (r) => (r > DIANA.radio ? null : r > DIANA.hueco || r < DIANA.punto ? 0 : 255))
  for (const [p, r] of aros) pon(p, r + 0.15, (d) => (Math.abs(d - r) < 0.14 ? 110 : null))
  return (x: number, y: number): number => {
    for (const { p, gris } of cerca.get(Math.floor(x / 4) * 100 + Math.floor(y / 4)) ?? []) {
      const g = gris(Math.hypot(x - p[0], y - p[1]))
      if (g !== null) return g
    }
    if (y >= CODIGO.y && y < CODIGO.y + CODIGO.alto && x >= CODIGO.x) if (bits[Math.floor((x - CODIGO.x) / CODIGO.ancho)]) return 0
    return TESTIGOS.some(([a, b]) => Math.abs(x - a) < TESTIGO / 2 && Math.abs(y - b) < TESTIGO / 2) ? 0 : 255
  }
}

function dibuja({ ficha, marcas, esquinas, w = 960, h = 920, sombra = 0, ruido = 6 }: Dibujo): Grises {
  const vuelta = perspectiva(esquinas, [[0, 0], [ANCHO, 0], [ANCHO, ALTO], [0, ALTO]])!
  const gris = papel(ficha, marcas)
  const azar = dado(5)
  const d = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0
    for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
      const [u, v] = vuelta([x + a, y + b])
      s += u < 0 || v < 0 || u > ANCHO || v > ALTO ? 105 : 30 + gris(u, v) * 0.8
    }
    d[y * w + x] = Math.max(0, Math.min(255, (s / 4) * (1 - (sombra * x) / w) + (azar() - 0.5) * 2 * ruido))
  }
  return { w, h, d }
}

const T = trazado(20, 4)
const RESPUESTAS = [0, 1, 2, 3, 3, 2, 1, 0, BLANCO, 1, 1, 0, 2, 3, 0, 2, BLANCO, 3, 1, 2]
const lapiz = (p: Punto, gris = 80, radio = 2.7): Marca => ({ p: [p[0] + 0.2, p[1] - 0.2], radio, gris })
const numero = (n: number) => [lapiz(NUMERO.decenas[Math.floor(n / 10)]), lapiz(NUMERO.unidades[n % 10])]
const marcas = RESPUESTAS.flatMap((r, i) => (r < 0 ? [] : [lapiz(T.burbujas[i][r])]))

describe('lo que la hoja dice de sí misma', () => {
  it('va y vuelve con cualquier examen', () => {
    for (const f of [FICHA, { ...FICHA, codigo: 16383, preguntas: 40, plantilla: true }, { ...FICHA, codigo: 1, modelo: 0, preguntas: 5, opciones: 3 as const, descuento: true }]) expect(descifra(codifica(f))).toEqual(f)
  })
  it('un fallo de lectura en una o dos casillas nunca pasa por bueno', () => {
    const b = codifica(FICHA)
    for (let i = 0; i < b.length; i++) for (let j = i; j < b.length; j++) expect(descifra(b.map((x, k) => (k === i || k === j ? 1 - x : x)))).toBeNull()
  })
  it('todo lo que hay que marcar cabe en la hoja y no se toca', () => {
    for (const o of [3, 4]) for (let n = 5; n <= 40; n++) {
      const t = trazado(n, o)
      const l = [...t.burbujas.flat(), ...NUMERO.unidades]
      for (const [x, y] of t.burbujas.flat()) expect(x + t.radio < ANCHO - 8 && y + t.radio < CODIGO.y - 2 && y - t.radio > NUMERO.unidades[0][1] + NUMERO.radio, `${n}`).toBe(true)
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) expect(Math.hypot(l[i][0] - l[j][0], l[i][1] - l[j][1])).toBeGreaterThan(t.radio * 2 + 0.5)
    }
  })
})

describe('leer una hoja', () => {
  const casos: [string, Partial<Dibujo>][] = [
    ['de frente', {}],
    ['de lado y con perspectiva', { esquinas: [[230, 90], [760, 40], [840, 850], [130, 800]] }],
    ['tumbada', { esquinas: [[900, 170], [905, 700], [60, 715], [70, 165]] }],
    ['boca abajo', { esquinas: [[780, 877], [190, 877], [190, 40], [780, 40]] }],
    ['con media hoja en sombra y ruido', { sombra: 0.55, ruido: 14 }],
  ]
  it.each(casos)('%s', (_, x) => {
    const { lectura } = lee(dibuja({ ficha: FICHA, marcas: [...marcas, ...numero(27)], esquinas: FRENTE, ...x }))
    expect(lectura).toMatchObject({ ficha: FICHA, numero: 27, respuestas: RESPUESTAS, dudas: [] })
  })
  it('avisa de las marcas dobles y de las que se quedan a medias', () => {
    const dudosas = [lapiz(T.burbujas[4][1]), lapiz(T.burbujas[8][2], 175)]
    const { lectura } = lee(dibuja({ ficha: FICHA, marcas: [...marcas, ...dudosas, ...numero(3)], esquinas: FRENTE }))
    expect(lectura!.respuestas[4]).toBe(DOBLE)
    expect(lectura!.dudas).toEqual([4, 8])
  })
  it('sin número de lista lo dice en vez de inventarlo', () => {
    expect(lee(dibuja({ ficha: FICHA, marcas, esquinas: FRENTE })).lectura!.numero).toBeNull()
  })
  it('reconoce la plantilla y sus respuestas', () => {
    const ficha = { ...FICHA, plantilla: true }
    const clave = RESPUESTAS.map((r) => Math.max(0, r))
    const { lectura } = lee(dibuja({ ficha, marcas: clave.map((r, i) => ({ p: T.burbujas[i][r], radio: T.radio, gris: 0 })), esquinas: FRENTE }))
    expect(lectura).toMatchObject({ ficha, respuestas: clave, dudas: [] })
  })
  it('la hoja más llena también se lee', () => {
    const ficha = { ...FICHA, preguntas: 40 }
    const t = trazado(40, 4)
    const { lectura } = lee(dibuja({ ficha, marcas: [...t.burbujas.map((f, i) => lapiz(f[i % 4], 80, t.radio * 0.9)), ...numero(39)], esquinas: FRENTE }))
    expect(lectura).toMatchObject({ numero: 39, respuestas: [...Array(40).keys()].map((i) => i % 4), dudas: [] })
  })
  it('con una esquina fuera dice cuántas ve y no lee nada', () => {
    const r = mira(dibuja({ ficha: FICHA, marcas, esquinas: FRENTE.map(([x, y]): Punto => [x - 270, y]) }))
    expect(r).toEqual({ vista: null, vistas: 2 })
  })
  it('donde no hay hoja no ve ninguna', () => {
    const azar = dado(1)
    expect(mira({ w: 640, h: 480, d: Uint8Array.from({ length: 640 * 480 }, () => azar() * 255) }).vista).toBeNull()
  })
})
