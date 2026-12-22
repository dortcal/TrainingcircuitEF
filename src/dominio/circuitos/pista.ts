/** Plano de la pista: tamaño de cada estación, colocación automática y comprobación de espacios. */
import { carrilesDe, ejercicioDe, esRecorrido, puestosDe } from './calculo'
import type { Circuito, Estacion } from './tipos'

export const PISTAS = [
  { id: 'polideportiva', nombre: 'Pista polideportiva', largo: 40, ancho: 20 },
  { id: 'baloncesto', nombre: 'Cancha de baloncesto', largo: 28, ancho: 15 },
  { id: 'gimnasio', nombre: 'Gimnasio o pabellón pequeño', largo: 20, ancho: 12 },
  { id: 'aula', nombre: 'Aula o patio pequeño', largo: 12, ancho: 8 },
] as const

export type Punto = [number, number]
/** Arco en grados, como una línea quebrada fina. */
function arco(cx: number, cy: number, r: number, de: number, a: number): Punto[] {
  const n = Math.ceil(Math.abs(a - de) / 6)
  return Array.from({ length: n + 1 }, (_, i) => {
    const g = ((de + ((a - de) * i) / n) * Math.PI) / 180
    return [cx + r * Math.cos(g), cy + r * Math.sin(g)]
  })
}
/** Líneas pintadas en el suelo, en metros. Las usan el plano de la pantalla y el del PDF. */
export function lineasDePista({ largo: L, ancho: A }: Circuito['pista']): Punto[][] {
  const m = A / 2
  const l: Punto[][] = [[[0, 0], [L, 0], [L, A], [0, A], [0, 0]], [[L / 2, 0], [L / 2, A]]]
  const enAmbosLados = (...x: Punto[][]) => l.push(...x, ...x.map((t) => t.map(([a, b]): Punto => [L - a, b])))
  if (L === 40 && A === 20) { // balonmano y fútbol sala
    l.push(arco(L / 2, m, 3, 0, 360))
    enAmbosLados([...arco(0, m - 1.5, 6, -90, 0), ...arco(0, m + 1.5, 6, 0, 90)])
  } else if (L === 28 && A === 15) { // baloncesto
    l.push(arco(L / 2, m, 1.8, 0, 360))
    const g = (Math.acos(1.415 / 6.75) * 180) / Math.PI
    enAmbosLados(
      [[0, m - 2.45], [5.8, m - 2.45], [5.8, m + 2.45], [0, m + 2.45]], arco(5.8, m, 1.8, -90, 90),
      [[0, 0.9], ...arco(1.575, m, 6.75, -g, g), [0, A - 0.9]],
    )
  } else l.push(arco(L / 2, m, Math.min(3, A * 0.17), 0, 360))
  return l
}

export interface Rect { x: number; y: number; w: number; h: number }

/** Largo y ancho, en metros, que ocupa una estación con todas sus personas. */
export function huella(c: Circuito, s: Estacion): { largo: number; ancho: number } {
  const e = ejercicioDe(s)
  const { largo, ancho } = e.espacio
  if (esRecorrido(e)) return { largo, ancho: ancho * carrilesDe(c, s) }
  const k = puestosDe(c, s)
  let mejor = { largo, ancho: ancho * k }
  let nota = Infinity
  for (let cols = 1; cols <= k; cols++) {
    const w = cols * largo
    const h = Math.ceil(k / cols) * ancho
    const v = Math.max(w, h) + 0.12 * w * h
    if (v < nota) { nota = v; mejor = { largo: Math.max(w, h), ancho: Math.min(w, h) } }
  }
  return mejor
}
export function rectDe(c: Circuito, s: Estacion, p = s.pista): Rect | null {
  if (!p) return null
  const { largo, ancho } = huella(c, s)
  const [w, h] = p.giro === 90 ? [ancho, largo] : [largo, ancho]
  return { x: p.x - w / 2, y: p.y - h / 2, w, h }
}

const MARGEN = 0.6

/** Reparte las estaciones en filas de ida y vuelta: el recorrido entre una y la siguiente es siempre corto. */
export function distribuye(c: Circuito): Map<string, NonNullable<Estacion['pista']>> {
  const { largo: L, ancho: A } = c.pista
  const cajas = c.estaciones.map((s) => ({ id: s.id, ...huella(c, s) }))
  const util = L - 2 * MARGEN
  let filas: (typeof cajas)[] = []
  let mejor = Infinity
  for (let n = 1; n <= Math.min(5, cajas.length); n++) {
    const f = parte(cajas, n)
    const exceso = f.reduce((s, x) => s + Math.max(0, suma(x) + (x.length - 1) * 0.8 - util), 0)
    const alto = f.reduce((s, x) => s + Math.max(...x.map((b) => b.ancho)), 0) + (n - 1) * 0.8
    const v = exceso * 10 + Math.max(0, alto - (A - 2 * MARGEN)) * 10 + Math.abs(n - 2) * 0.5
    if (v < mejor) { mejor = v; filas = f }
  }
  const r = new Map<string, NonNullable<Estacion['pista']>>()
  const altos = filas.map((f) => Math.max(...f.map((b) => b.ancho)))
  const hueco = Math.max(0.4, (A - altos.reduce((a, b) => a + b, 0)) / (filas.length + 1))
  let y = hueco
  filas.forEach((f, i) => {
    const separa = Math.max(0.4, (L - suma(f)) / (f.length + 1))
    let x = separa
    // Las filas pares van de izquierda a derecha y las impares vuelven.
    for (const b of i % 2 ? [...f].reverse() : f) {
      r.set(b.id, { x: redondea(x + b.largo / 2), y: redondea(y + altos[i] / 2), giro: 0 })
      x += b.largo + separa
    }
    y += altos[i] + hueco
  })
  return r
}
const suma = (f: { largo: number }[]) => f.reduce((s, b) => s + b.largo, 0)
const redondea = (v: number) => Math.round(v * 10) / 10
/** Parte la lista en `n` tramos seguidos con longitudes parecidas. */
function parte<T extends { largo: number }>(l: T[], n: number): T[][] {
  const total = suma(l)
  const r: T[][] = [[]]
  let acum = 0
  l.forEach((b, i) => {
    const quedan = l.length - i
    const fila = r.at(-1)!
    if (fila.length && r.length < n && (acum + b.largo / 2 > (total * r.length) / n || quedan <= n - r.length)) r.push([])
    r.at(-1)!.push(b)
    acum += b.largo
  })
  return r
}

/** Estaciones con sitio en el plano: se respetan las colocadas a mano y se añaden las demás. */
export function plano(c: Circuito): { s: Estacion; p: NonNullable<Estacion['pista']>; r: Rect }[] {
  const auto = c.estaciones.every((s) => s.pista) ? null : distribuye(c)
  return c.estaciones.map((s) => {
    const p = s.pista ?? auto!.get(s.id)!
    return { s, p, r: rectDe(c, s, p)! }
  })
}

const PASO = 0.5
/** Mueve o gira una estación. Al hacerlo se fijan todas: si no, las demás se recolocarían solas. */
export function colocaEstacion(c: Circuito, id: string, cambio: Partial<NonNullable<Estacion['pista']>>): Circuito {
  const dentro = (v: number, t: number, max: number) => {
    const r = Math.round(v / PASO) * PASO
    return t >= max ? max / 2 : Math.min(max - t / 2, Math.max(t / 2, r))
  }
  return {
    ...c,
    estaciones: plano(c).map(({ s, p }) => {
      if (s.id !== id) return { ...s, pista: p }
      const { x = p.x, y = p.y, giro = p.giro } = cambio
      const { w, h } = rectDe(c, s, { x, y, giro })!
      return { ...s, pista: { x: dentro(x, w, c.pista.largo), y: dentro(y, h, c.pista.ancho), giro } }
    }),
  }
}
export function colocaTodas(c: Circuito): Circuito {
  const d = distribuye(c)
  return { ...c, estaciones: c.estaciones.map((s) => ({ ...s, pista: d.get(s.id) })) }
}

export interface ProblemaPista { tipo: 'solape' | 'fuera'; estaciones: string[] }
export function revisaPista(c: Circuito): ProblemaPista[] {
  const l = plano(c)
  const r: ProblemaPista[] = []
  const TOL = 0.25
  for (const { s, r: a } of l) {
    if (a.x < -TOL || a.y < -TOL || a.x + a.w > c.pista.largo + TOL || a.y + a.h > c.pista.ancho + TOL) r.push({ tipo: 'fuera', estaciones: [s.id] })
  }
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i].r
    const b = l[j].r
    const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
    const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
    if (dx > TOL && dy > TOL) r.push({ tipo: 'solape', estaciones: [l[i].s.id, l[j].s.id] })
  }
  return r
}
