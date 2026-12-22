/** Propuestas de ejercicios y de orden. Son sugerencias para comparar: decide siempre el equipo. */
import type { CapacidadId } from '../capacidades'
import { EJ, EJERCICIOS, type Ejercicio, materialDe } from '../ejercicios'
import { grupoDe, type MusculoId } from '../musculos'
import { ejercicioDe, type Zona, zonasDe } from './calculo'
import type { Circuito, Estacion } from './tipos'

export interface Busca {
  capacidad?: CapacidadId
  zona?: Zona
  /** Estación a la que sustituiría. */
  enLugarDe?: string
  impactoMax?: 0 | 1 | 2
  sinRecorrido?: boolean
  filtro?: (e: Ejercicio) => boolean
}

const grupos = (e: Ejercicio) => new Set<MusculoId>(e.principales.map(grupoDe))
const comunes = (a: Ejercicio, b: Ejercicio) => {
  const g = grupos(b)
  return [...grupos(a)].filter((x) => g.has(x))
}

export function candidatos(c: Circuito, b: Busca, n = 3): Ejercicio[] {
  const i = b.enLugarDe ? c.estaciones.findIndex((s) => s.id === b.enLugarDe) : c.estaciones.length
  const resto = c.estaciones.filter((s) => s.id !== b.enLugarDe).map(ejercicioDe)
  const vecinos = [c.estaciones[i - 1], c.estaciones[b.enLugarDe ? i + 1 : i]].filter(Boolean).map((s) => ejercicioDe(s))
  const usado = new Set(resto.flatMap((e) => materialDe(e).map((m) => m.id)))
  const puntos = (e: Ejercicio) => {
    let p = 0
    if (b.capacidad) p += e.capacidad === b.capacidad ? 4 : 0
    if (b.zona) p += zonasDe(e).has(b.zona) ? 4 : 0
    p -= resto.filter((r) => r.patron === e.patron).length * 1.5
    p -= vecinos.reduce((s, v) => s + comunes(e, v).length, 0) * 0.6
    p -= (e.nivel - 1) * 0.4
    const m = materialDe(e).filter((x) => !x.opcional)
    p += m.length === 0 ? 0.4 : m.every((x) => usado.has(x.id)) ? 0.5 : 0
    return p
  }
  return EJERCICIOS.filter((e) => {
    if (resto.includes(e) || (b.enLugarDe && c.estaciones[i]?.ejercicio === e.id)) return false
    if (!e.etapas.includes(c.etapa)) return false
    if (b.capacidad && e.capacidad !== b.capacidad && !e.tambien.includes(b.capacidad)) return false
    if (b.zona && !zonasDe(e).has(b.zona)) return false
    if (b.impactoMax !== undefined && e.impacto > b.impactoMax) return false
    if (c.material && !materialDe(e).every((m) => m.opcional || c.material!.includes(m.id))) return false
    return b.filtro ? b.filtro(e) : true
  }).map((e) => ({ e, p: puntos(e) })).sort((x, y) => y.p - x.p).slice(0, n).map((x) => x.e)
}

/** Ejercicios que cargan músculos concretos: fuerza, saltos y posiciones mantenidas. */
export const localizado = (e: Ejercicio) =>
  e.principales.length > 0 && (e.capacidad === 'fuerza' || e.patron === 'salto' || e.tambien.includes('fuerza'))

/** Lo que se acumula entre dos estaciones seguidas. Cero es lo ideal. */
export function choque(a: Ejercicio, b: Ejercicio): { musculos: MusculoId[]; intensas: boolean } {
  const m = comunes(a, b)
  return { musculos: localizado(a) && localizado(b) ? m : [], intensas: a.esfuerzo === 3 && b.esfuerzo === 3 }
}
const coste = (a: Ejercicio, b: Ejercicio) => {
  const x = choque(a, b)
  return x.musculos.length + (x.intensas ? 1.2 : 0) + (a.patron === b.patron ? 0.8 : 0) + (a.impacto === 2 && b.impacto === 2 ? 1 : 0)
}
/** En una rotación, o con varias rondas, la última estación enlaza con la primera. */
export const enBucle = (c: Circuito) => c.estaciones.length > 2 && (c.organizacion === 'rotacion' || c.rondas > 1)
function costeOrden(c: Circuito, l: Estacion[]) {
  let t = 0
  for (let i = 0; i + 1 < l.length; i++) t += coste(ejercicioDe(l[i]), ejercicioDe(l[i + 1]))
  if (enBucle(c)) t += coste(ejercicioDe(l.at(-1)!), ejercicioDe(l[0]))
  // Los estiramientos mantenidos encajan mejor al final si todos van a la vez.
  if (c.organizacion === 'simultaneo') l.forEach((s, i) => { if (ejercicioDe(s).capacidad === 'flexibilidad') t += (l.length - 1 - i) * 0.15 })
  return t
}
/** Busca intercambios que alternen músculos e intensidad y mueve lo menos posible. */
export function ordenAlterno(c: Circuito): Estacion[] | null {
  let l = [...c.estaciones]
  let actual = costeOrden(c, l)
  const inicial = actual
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    let mejor: { v: number; l: Estacion[] } | null = null
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const p = [...l]
      ;[p[i], p[j]] = [p[j], p[i]]
      const v = costeOrden(c, p) + 0.02
      if (v < actual - 1e-6 && (!mejor || v < mejor.v)) mejor = { v, l: p }
    }
    if (!mejor) break
    l = mejor.l
    actual = costeOrden(c, l)
  }
  return actual < inicial - 0.3 ? l : null
}
export const existe = (id: string) => EJ.has(id)
