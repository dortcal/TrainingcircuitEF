/**
 * Lee una hoja de respuestas en una imagen. No necesita conocer el examen: la propia hoja dice cuál es, cuántas preguntas
 * tiene y si se trata de la plantilla.
 */
import {
  ANCHO, CASILLAS, casilla, CODIGO, descifra, DIANA, DIANAS, type Ficha, NUMERO, type Punto, TESTIGO, TESTIGOS, trazado,
} from '../dominio/examenes/hoja'
import { BLANCO, DOBLE } from '../dominio/examenes/tipos'
import { type Diana, dianas } from './dianas'
import { type Grises, oscuros, toma } from './imagen'
import { perspectiva, type Plano } from './plano'

export interface Lectura {
  ficha: Ficha
  /** Número de lista, si las dos cifras están claras. */
  numero: number | null
  respuestas: number[]
  /** Posiciones que conviene mirar: borrones, marcas flojas o dobles. */
  dudas: number[]
  /** Lleva milímetros de la hoja a puntos de la imagen, para dibujar encima. */
  plano: Plano
}
export type Intento = { lectura: Lectura; vistas: number } | { lectura: null; vistas: number }

/** Lo que miden, contado en dianas, el ancho y el alto del rectángulo que forman las cuatro. */
const [CORTO, LARGO] = [(DIANAS[1][0] - DIANAS[0][0]) / (DIANA.radio * 2), (DIANAS[2][1] - DIANAS[1][1]) / (DIANA.radio * 2)]

/** Grupos de cuatro dianas en el sentido de las agujas del reloj; primero, los que más se parecen a una hoja vista de frente. */
function cuartetos(l: Diana[]): Diana[][] {
  const c = [...l].sort((a, b) => b.lado - a.lado).slice(0, 10)
  const r: { p: Diana[]; error: number }[] = []
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) for (let k = j + 1; k < c.length; k++) for (let m = k + 1; m < c.length; m++) {
    const g = [c[i], c[j], c[k], c[m]]
    if (g[3].lado < g[0].lado * 0.4) continue
    const [mx, my, lado] = [g.reduce((s, d) => s + d.x, 0) / 4, g.reduce((s, d) => s + d.y, 0) / 4, g.reduce((s, d) => s + d.lado, 0) / 4]
    const p = g.sort((a, b) => Math.atan2(a.y - my, a.x - mx) - Math.atan2(b.y - my, b.x - mx))
    const giro = p.map((a, n) => {
      const [b, d] = [p[(n + 1) % 4], p[(n + 2) % 4]]
      return (b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x)
    })
    if (giro.some((v) => v <= 0)) continue
    const s = p.map((a, n) => Math.hypot(a.x - p[(n + 1) % 4].x, a.y - p[(n + 1) % 4].y) / lado)
    const [corto, largo] = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2].sort((a, b) => a - b)
    const error = Math.abs(Math.log(corto / CORTO)) + Math.abs(Math.log(largo / LARGO)) + Math.abs(Math.log(s[0] / s[2])) + Math.abs(Math.log(s[1] / s[3]))
    if (error < 2) r.push({ p, error })
  }
  return r.sort((a, b) => a.error - b.error).slice(0, 6).map((x) => x.p)
}

const disco = (radio: number, n = 5): Punto[] => {
  const l: Punto[] = []
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (i * i + j * j <= n * n) l.push([(i / n) * radio, (j / n) * radio])
  return l
}
const corona = (radio: number, n = 16): Punto[] => [...Array(n).keys()].map((i) => [radio * Math.cos((2 * Math.PI * i) / n), radio * Math.sin((2 * Math.PI * i) / n)])

/** Gris medio de varios puntos de la hoja. */
const media = (g: Grises, plano: Plano, [x, y]: Punto, l: Punto[]) => {
  let s = 0
  for (const [a, b] of l) s += toma(g, ...plano([x + a, y + b]))
  return s / l.length
}
const cuantil = (l: number[], q: number) => {
  const o = l.filter(Number.isFinite).sort((a, b) => a - b)
  return o.length ? o[Math.min(o.length - 1, Math.floor(q * o.length))] : Number.NaN
}

/** La hoja combada de izquierda a derecha: entre dos dianas, la línea que las une se aparta `comba` milímetros. */
const combado = (plano: Plano, comba: number): Plano => {
  const [x0, x1] = [DIANAS[0][0], DIANAS[1][0]]
  return ([x, y]) => {
    const t = (x - x0) / (x1 - x0)
    return plano([x, y + comba * 4 * t * (1 - t)])
  }
}
const COMBAS = [0, -1.2, 1.2, -2.4, 2.4, -3.6, 3.6]

function codigo(g: Grises, plano: Plano): Ficha | null {
  const punto: Punto[] = []
  for (const i of [-0.25, 0, 0.25]) for (const j of [-0.3, -0.1, 0.1, 0.3]) punto.push([i * CODIGO.ancho, j * CODIGO.alto])
  // el papel que hay justo encima de cada casilla sirve de blanco, aunque la luz cambie de un lado a otro
  const v = [...Array(CASILLAS).keys()].map((i) => {
    const [x, y] = casilla(i)
    return media(g, plano, [x, y], punto) / media(g, plano, [x, y - CODIGO.alto], punto)
  })
  if (v.some((x) => !Number.isFinite(x))) return null
  const [claro, oscuro] = [Math.max(...v), Math.min(...v)]
  if (claro - oscuro < 0.25) return null
  const corte = (claro + oscuro) / 2
  // cada casilla es blanca o negra: si abundan los grises, ahí no está el código
  if (v.some((x) => Math.abs(x - corte) < (claro - oscuro) * 0.12)) return null
  return descifra(v.map((x) => Number(x < corte)))
}

/** El papel se curva: los testigos de media altura dicen cuánto se aparta de un plano, y se reparte entre las esquinas. */
function alisa(g: Grises, plano: Plano): Plano {
  const cuadro = [-0.3, 0, 0.3].flatMap((i) => [-0.3, 0, 0.3].map((j): Punto => [i * TESTIGO, j * TESTIGO]))
  const fuera = corona(TESTIGO * 0.95)
  const desvio = TESTIGOS.map(([x, y]): Punto => {
    let mejor = 0.12
    let s: Punto = [0, 0]
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
      const c: Punto = [x + i * 0.4, y + j * 0.4]
      const v = 1 - media(g, plano, c, cuadro) / media(g, plano, c, fuera) - 0.002 * Math.hypot(i, j)
      if (v > mejor) mejor = v, s = [i * 0.4, j * 0.4]
    }
    return s
  })
  const [arriba, abajo, centro] = [DIANAS[0][1], DIANAS[2][1], TESTIGOS[0][1]]
  return ([x, y]) => {
    const t = Math.max(0, Math.min(1, (x - TESTIGOS[0][0]) / (TESTIGOS[1][0] - TESTIGOS[0][0])))
    const k = y < centro ? (y - arriba) / (centro - arriba) : (abajo - y) / (abajo - centro)
    const arco = k * (2 - k)
    return plano([x + arco * (desvio[0][0] * (1 - t) + desvio[1][0] * t), y + arco * (desvio[0][1] * (1 - t) + desvio[1][1] * t)])
  }
}

/** Ajuste fino de unas pocas burbujas vecinas: el desplazamiento con el que sus círculos impresos encajan mejor. */
function encaja(g: Grises, plano: Plano, l: Punto[], radio: number): Punto {
  const linea = corona(radio, 12)
  const papel = corona(radio * 1.32, 12)
  let mejor = -Infinity
  let s: Punto = [0, 0]
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const [a, b] = [i * 0.35, j * 0.35]
    let v = -0.4 * Math.hypot(a, b)
    for (const [x, y] of l) v += (media(g, plano, [x + a, y + b], papel) - media(g, plano, [x + a, y + b], linea)) / l.length
    if (v > mejor) mejor = v, s = [a, b]
  }
  return s
}

/** De 0 (papel limpio) a 1 (negro): cuánto se ha oscurecido el interior de una burbuja. */
function tinta(g: Grises, plano: Plano, [x, y]: Punto, dentro: Punto[], borde: Punto[]) {
  const blanco = cuantil(borde.map(([a, b]) => toma(g, ...plano([x + a, y + b]))), 0.6)
  return Math.max(0, 1 - media(g, plano, [x, y], dentro) / blanco)
}

interface Fila { elegida: number; duda: boolean }
/** Decide una fila comparándola con lo que marca esa misma persona en el resto de la hoja. */
function decide(v: number[], fondo: number, corte: number): Fila {
  const o = v.map((x, i) => ({ x, i })).sort((a, b) => b.x - a.x)
  const flojo = fondo + (corte - fondo) * 0.6
  const firme = fondo + (corte - fondo) * 1.35
  if (o[0].x < corte) return { elegida: BLANCO, duda: o[0].x > flojo }
  if (o[1].x < corte) return { elegida: o[0].i, duda: o[0].x < firme || (o[1].x > flojo && o[1].x > o[0].x * 0.5) }
  // dos marcas: si una es claramente más floja, será la que se intentó borrar
  return o[1].x - fondo < (o[0].x - fondo) * 0.5 ? { elegida: o[0].i, duda: true } : { elegida: DOBLE, duda: true }
}

function respuestas(g: Grises, basto: Plano, ficha: Ficha): Omit<Lectura, 'ficha' | 'plano'> {
  const t = trazado(ficha.preguntas, ficha.opciones)
  const mide = (grupo: Punto[][], radio: number) => {
    const [a, b] = encaja(g, basto, grupo.flat(), radio)
    const [dentro, borde] = [disco(radio * 0.7), corona(radio * 1.3)]
    return grupo.map((f) => f.map(([x, y]) => tinta(g, basto, [x + a, y + b], dentro, borde)))
  }
  const filas: number[][] = []
  for (let c = 0; c < t.burbujas.length; c += t.filas) {
    const columna = t.burbujas.slice(c, c + t.filas)
    for (let i = 0; i < columna.length; i += 4) filas.push(...mide(columna.slice(i, i + 4), t.radio))
  }
  const cifras = mide([NUMERO.decenas, NUMERO.unidades], NUMERO.radio)

  const todas = [...filas, ...cifras].flat()
  // al menos dos de cada tres burbujas están vacías: su mediana es el fondo, con la letra impresa incluida
  const fondo = cuantil(todas, 0.4)
  const fuertes = [...filas, ...cifras].map((f) => Math.max(...f)).filter((x) => x > fondo + 0.14)
  const marca = fuertes.length ? cuantil(fuertes, 0.5) : fondo + 0.4
  const corte = fondo + Math.max(0.1, (marca - fondo) * 0.42)

  const l = filas.map((f) => decide(f, fondo, corte))
  const [d, u] = cifras.map((f) => decide(f, fondo, corte))
  // sin decenas se entiende un número de una cifra
  const numero = u.elegida < 0 || u.duda || d.duda || d.elegida === DOBLE ? null : Math.max(0, d.elegida) * 10 + u.elegida
  return { numero: numero || null, respuestas: l.map((x) => x.elegida), dudas: l.flatMap((x, i) => (x.duda ? [i] : [])) }
}

export function lee(g: Grises): Intento {
  let vistas = 0
  // si la imagen está algo movida, los anillos se empastan: con un umbral más exigente vuelven a separarse
  for (const parte of [0.8, 0.62]) {
    const l = dianas(oscuros(g, parte), g.w, g.h)
    vistas = Math.max(vistas, Math.min(4, l.length))
    const planos = cuartetos(l).flatMap((p) => [0, 1, 2, 3].flatMap((giro) =>
      perspectiva(DIANAS, DIANAS.map((_, i): Punto => { const d = p[(i + giro) % 4]; return [d.x, d.y] })) ?? []))
    for (const comba of COMBAS) for (const plano of planos) {
      const curvo = comba ? combado(plano, comba) : plano
      const ficha = codigo(g, curvo)
      if (!ficha) continue
      const liso = alisa(g, curvo)
      return { vistas: 4, lectura: { ficha, plano: liso, ...respuestas(g, liso, ficha) } }
    }
  }
  return { vistas, lectura: null }
}

/** Centro de una burbuja y su radio en la imagen, para señalarla. */
export function enImagen(plano: Plano, p: Punto, radio: number): { x: number; y: number; r: number } {
  const [x, y] = plano(p)
  const [a, b] = plano([Math.min(ANCHO, p[0] + radio), p[1]])
  return { x, y, r: Math.hypot(a - x, b - y) }
}
/** Dos lecturas que dicen lo mismo. */
export const iguales = (a: Pick<Lectura, 'ficha' | 'numero' | 'respuestas'>, b: Pick<Lectura, 'ficha' | 'numero' | 'respuestas'>) =>
  a.numero === b.numero && a.ficha.codigo === b.ficha.codigo && a.ficha.modelo === b.ficha.modelo && a.ficha.plantilla === b.ficha.plantilla && a.respuestas.join() === b.respuestas.join()
