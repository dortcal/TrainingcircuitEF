/** Cálculos del circuito. Todo sale de los datos guardados: nada de lo que se muestra se escribe a mano. */
import { type CapacidadId, ORDEN_CAPACIDADES } from '../capacidades'
import { EJ, type Ejercicio } from '../ejercicios'
import { segundosPorRepeticion } from '../ejercicios/ritmo'
import { esMaterial, type MaterialId, MATERIALES } from '../materiales'
import { grupoDe, MUS, type MusculoId, type MusculoRef } from '../musculos'
import { CAMBIO_TURNO, FORMATO } from './formatos'
import type { Circuito, Estacion } from './tipos'

export const ejercicioDe = (s: Estacion): Ejercicio => EJ.get(s.ejercicio)!
export const turnosDe = (c: Circuito) => FORMATO[c.formato].turnos

/** Segundos de trabajo de una persona en la estación. */
export const trabajoDe = (s: Estacion) =>
  s.medida === 'tiempo' ? s.trabajo : Math.round(s.repeticiones * segundosPorRepeticion(ejercicioDe(s)))

// ---------------------------------------------------------------- guion de la sesión y duración

export type TipoTramo = 'calentamiento' | 'preparacion' | 'trabajo' | 'cambio' | 'descanso' | 'ronda' | 'calma'
export interface Tramo {
  tipo: TipoTramo
  segundos: number
  /** Estación en curso (todos a la vez) o número de rotación. En los descansos, la que viene después. */
  paso: number
  ronda: number
  turno?: 1 | 2
  /** Termina cuando el grupo acaba sus repeticiones, no con el cronómetro. */
  abierto?: boolean
}
export const PREPARACION = 10

export function guion(c: Circuito): Tramo[] {
  const l: Tramo[] = []
  const n = c.estaciones.length
  if (c.calentamiento) l.push({ tipo: 'calentamiento', segundos: c.calentamiento * 60, paso: 0, ronda: 0 })
  if (n) {
    l.push({ tipo: 'preparacion', segundos: PREPARACION, paso: 0, ronda: 0 })
    const rotacion = c.organizacion === 'rotacion'
    const trabajos = c.estaciones.map(trabajoDe)
    const maxTrabajo = Math.max(...trabajos)
    const maxDescanso = Math.max(...c.estaciones.map((s) => s.descanso))
    for (let r = 0; r < c.rondas; r++) {
      for (let i = 0; i < n; i++) {
        // En una rotación todos los grupos cambian a la vez: manda la estación más larga.
        const segundos = rotacion ? maxTrabajo : trabajos[i]
        const abierto = !rotacion && c.estaciones[i].medida === 'repeticiones'
        if (turnosDe(c) === 2) {
          l.push({ tipo: 'trabajo', segundos, paso: i, ronda: r, turno: 1, ...(abierto ? { abierto } : {}) })
          l.push({ tipo: 'cambio', segundos: CAMBIO_TURNO, paso: i, ronda: r })
          l.push({ tipo: 'trabajo', segundos, paso: i, ronda: r, turno: 2, ...(abierto ? { abierto } : {}) })
        } else l.push({ tipo: 'trabajo', segundos, paso: i, ronda: r, ...(abierto ? { abierto } : {}) })
        const descanso = rotacion ? maxDescanso : c.estaciones[i].descanso
        if (i < n - 1) { if (descanso) l.push({ tipo: 'descanso', segundos: descanso, paso: i + 1, ronda: r }) }
        else if (r < c.rondas - 1) l.push({ tipo: 'ronda', segundos: Math.max(c.descansoRonda, 5), paso: 0, ronda: r + 1 })
      }
    }
  }
  if (c.calma) l.push({ tipo: 'calma', segundos: c.calma * 60, paso: 0, ronda: c.rondas })
  return l
}

/** Grupos que se reparten las estaciones en una rotación. Con poca gente quedan estaciones libres. */
export const gruposDe = (c: Circuito) => (c.organizacion === 'rotacion' ? Math.min(c.estaciones.length, c.participantes) : 0)
/** Estación en la que está un grupo (desde 0) tras `paso` cambios: cada señal avanza una. */
export const puestoDe = (c: Circuito, grupo: number, paso: number) => (grupo + paso) % c.estaciones.length

/** El guion agrupado en partes con nombre: calentamiento, cada ronda y vuelta a la calma. */
export interface Bloque { nombre: string; tramos: Tramo[]; segundos: number }
export function bloquesDe(c: Circuito): Bloque[] {
  const l: Bloque[] = []
  for (const t of guion(c)) {
    const nombre = t.tipo === 'calentamiento' ? 'Calentamiento' : t.tipo === 'calma' ? 'Calma' : t.tipo === 'ronda' ? '' : c.rondas > 1 ? `Ronda ${t.ronda + 1}` : 'Circuito'
    const ultimo = l.at(-1)
    if (ultimo?.nombre === nombre) ultimo.tramos.push(t), (ultimo.segundos += t.segundos)
    else l.push({ nombre, tramos: [t], segundos: t.segundos })
  }
  return l
}

export interface Tiempos {
  total: number
  /** Solo el circuito, sin calentamiento ni vuelta a la calma. */
  practica: number
  ronda: number
  /** Trabajo y pausa reales de cada persona. */
  trabajo: number
  pausa: number
}
export function tiempos(c: Circuito): Tiempos {
  const g = guion(c)
  const suma = (f: (t: Tramo) => boolean) => g.reduce((s, t) => s + (f(t) ? t.segundos : 0), 0)
  const total = suma(() => true)
  const practica = suma((t) => t.tipo !== 'calentamiento' && t.tipo !== 'calma')
  const ronda = suma((t) => t.ronda === 0 && ['trabajo', 'cambio', 'descanso'].includes(t.tipo))
  const trabajo = c.rondas * c.estaciones.reduce((s, e) => s + trabajoDe(e), 0)
  return { total, practica, ronda, trabajo, pausa: Math.max(0, practica - trabajo) }
}

// ---------------------------------------------------------------- capacidades, músculos y nivel

export interface ParteCapacidad {
  id: CapacidadId
  /** Parte del trabajo del circuito, de 0 a 1. */
  parte: number
  principales: string[]
  tambien: string[]
}
/** Cada estación reparte su tiempo: la mayor parte para su capacidad y el resto para las que también trabaja. */
export function repartoCapacidades(c: Circuito): ParteCapacidad[] {
  const m = new Map<CapacidadId, ParteCapacidad>()
  const de = (id: CapacidadId) => m.get(id) ?? m.set(id, { id, parte: 0, principales: [], tambien: [] }).get(id)!
  let total = 0
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    const t = trabajoDe(s)
    total += t
    const otras = e.tambien
    const propia = de(e.capacidad)
    propia.parte += t * (otras.length ? 0.7 : 1)
    propia.principales.push(s.id)
    for (const o of otras) {
      const x = de(o)
      x.parte += (t * 0.3) / otras.length
      x.tambien.push(s.id)
    }
  }
  for (const x of m.values()) x.parte /= total || 1
  return ORDEN_CAPACIDADES.filter((id) => m.has(id)).map((id) => m.get(id)!).sort((a, b) => b.parte - a.parte)
}

const PESO = { principal: 1, secundario: 0.35 }
export interface CargaMuscular {
  id: MusculoId
  /** Relativa al músculo que más trabaja, de 0 a 1. */
  carga: number
  principal: string[]
  secundario: string[]
  estira: string[]
}
export function cargaMuscular(c: Circuito): CargaMuscular[] {
  const m = new Map<MusculoId, CargaMuscular>()
  const de = (r: MusculoRef) => {
    const id = grupoDe(r)
    return m.get(id) ?? m.set(id, { id, carga: 0, principal: [], secundario: [], estira: [] }).get(id)!
  }
  const apunta = (l: string[], id: string) => { if (!l.includes(id)) l.push(id) }
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    const t = trabajoDe(s)
    const visto = new Set<MusculoId>()
    for (const r of e.principales) {
      const x = de(r)
      if (!visto.has(x.id)) x.carga += t * PESO.principal
      visto.add(x.id)
      apunta(x.principal, s.id)
    }
    for (const r of e.secundarios) {
      const x = de(r)
      if (visto.has(x.id)) continue
      visto.add(x.id)
      x.carga += t * PESO.secundario
      apunta(x.secundario, s.id)
    }
    for (const r of e.estira) apunta(de(r).estira, s.id)
  }
  const max = Math.max(...[...m.values()].map((x) => x.carga), 0)
  for (const x of m.values()) x.carga = max ? x.carga / max : 0
  return [...m.values()].sort((a, b) => b.carga - a.carga)
}
/** Intensidad por pieza del modelo anatómico (admite referencias como `deltoides.anterior`). */
export function cargaPiezas(c: Circuito): { ref: MusculoRef; carga: number }[] {
  const m = new Map<MusculoRef, number>()
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    const t = trabajoDe(s)
    for (const r of e.principales) m.set(r, (m.get(r) ?? 0) + t)
    for (const r of e.secundarios) m.set(r, (m.get(r) ?? 0) + t * PESO.secundario)
  }
  return [...m].map(([ref, carga]) => ({ ref, carga }))
}

export type Zona = 'superior' | 'tronco' | 'inferior'
export const ZONAS: Record<Zona, string> = { superior: 'Brazos, pecho y espalda', tronco: 'Tronco', inferior: 'Piernas y cadera' }
export function zonaDe(id: MusculoId): Zona {
  const r = MUS[id].region
  if (id === 'erectores' || r === 'tronco') return 'tronco'
  return r === 'cadera' || r === 'muslo' || r === 'pierna' ? 'inferior' : 'superior'
}
/** Zonas en las que se concentra el trabajo principal de un ejercicio. */
export function zonasDe(e: Ejercicio): Set<Zona> {
  return new Set(e.principales.map((r) => zonaDe(grupoDe(r))))
}
export function repartoZonas(c: Circuito): Record<Zona, number> {
  const r: Record<Zona, number> = { superior: 0, tronco: 0, inferior: 0 }
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    const t = trabajoDe(s)
    const grupos = [...new Set(e.principales.map(grupoDe))]
    for (const g of grupos) r[zonaDe(g)] += t / grupos.length
  }
  const total = r.superior + r.tronco + r.inferior || 1
  return { superior: r.superior / total, tronco: r.tronco / total, inferior: r.inferior / total }
}

export type NivelCircuito = 1 | 2 | 3
export interface Exigencia {
  /** Dificultad técnica: media de los ejercicios. */
  tecnica: NivelCircuito
  /** Exigencia para corazón y pulmones: esfuerzo de los ejercicios y proporción de descanso. */
  esfuerzo: NivelCircuito
}
export function exigencia(c: Circuito): Exigencia {
  if (!c.estaciones.length) return { tecnica: 1, esfuerzo: 1 }
  const media = (f: (s: Estacion) => number) => c.estaciones.reduce((a, s) => a + f(s), 0) / c.estaciones.length
  const tramo = (v: number): NivelCircuito => (v < 1.5 ? 1 : v < 2.3 ? 2 : 3)
  const t = tiempos(c)
  const densidad = t.trabajo / Math.max(1, t.practica)
  return {
    tecnica: tramo(media((s) => ejercicioDe(s).nivel)),
    esfuerzo: tramo(media((s) => ejercicioDe(s).esfuerzo) * (0.75 + 0.55 * densidad)),
  }
}

/**
 * Curva de esfuerzo orientativa: sube hacia el nivel de cada ejercicio y baja en las pausas. Es un modelo
 * sencillo para razonar sobre el orden y los descansos, no una predicción de pulsaciones.
 */
export function curvaEsfuerzo(c: Circuito, paso = 5): { t: number; v: number; tramo: number }[] {
  const META = [0, 0.42, 0.7, 0.98]
  const l: { t: number; v: number; tramo: number }[] = []
  let t = 0
  let v = 0.08
  guion(c).forEach((g, i) => {
    const e = c.estaciones[g.paso]
    const meta = g.tipo === 'trabajo' ? (turnosDe(c) === 2 && g.turno === 2 ? 0.2 : META[ejercicioDe(e).esfuerzo])
      : g.tipo === 'calentamiento' ? 0.4 : g.tipo === 'calma' ? 0.1 : 0.16
    const tau = meta > v ? 32 : 48
    for (let s = 0; s < g.segundos; s += paso) {
      l.push({ t, v, tramo: i })
      const d = Math.min(paso, g.segundos - s)
      v += (meta - v) * (1 - Math.exp(-d / tau))
      t += d
    }
  })
  if (l.length) l.push({ t, v, tramo: l.at(-1)!.tramo })
  return l
}

// ---------------------------------------------------------------- material y espacio

/** Personas o parejas que trabajan a la vez en la estación. */
export function puestosDe(c: Circuito, s: Estacion): number {
  const e = ejercicioDe(s)
  if (e.personas === 2) return Math.max(1, Math.ceil(s.personas / 2))
  return turnosDe(c) === 2 ? Math.max(1, Math.ceil(s.personas / 2)) : s.personas
}
/** Recorridos en los que se trabaja por turnos en uno o dos carriles. */
export const esRecorrido = (e: Ejercicio) => e.personas === 1 && e.espacio.largo >= 5
export const carrilesDe = (c: Circuito, s: Estacion) => Math.min(2, Math.max(1, Math.ceil(puestosDe(c, s) / 3)))

export function materialDeEstacion(c: Circuito, s: Estacion): { id: MaterialId; n: number; opcional: boolean }[] {
  const e = ejercicioDe(s)
  const puestos = puestosDe(c, s)
  const juegos = esRecorrido(e) ? carrilesDe(c, s) : e.personas === 2 ? puestos : 1
  return e.material.filter((m) => esMaterial(m.id)).map((m) => ({
    id: m.id, opcional: !!m.opcional,
    n: m.por === 'persona' ? m.n * (e.personas === 2 ? puestos * 2 : puestos)
      // Un banco sueco da sitio a tres personas.
      : m.id === 'banco' && !esRecorrido(e) ? Math.ceil(puestos / 3) : m.n * juegos,
  }))
}
export interface MaterialTotal {
  id: MaterialId
  n: number
  estaciones: string[]
  opcional: boolean
  /** Falta en la lista de material disponible del centro. */
  falta: boolean
}
export function materialTotal(c: Circuito): MaterialTotal[] {
  const m = new Map<MaterialId, MaterialTotal>()
  for (const s of c.estaciones) for (const x of materialDeEstacion(c, s)) {
    const t = m.get(x.id) ?? m.set(x.id, { id: x.id, n: 0, estaciones: [], opcional: true, falta: false }).get(x.id)!
    t.n += x.n
    t.estaciones.push(s.id)
    if (!x.opcional) t.opcional = false
  }
  for (const t of m.values()) t.falta = !t.opcional && !!c.material && !c.material.includes(t.id)
  return MATERIALES.filter((x) => m.has(x.id)).map((x) => m.get(x.id)!)
}
