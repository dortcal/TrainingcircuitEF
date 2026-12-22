/** Cómo se dice una estación: lo comparten el laboratorio, la sesión y el PDF para que todos cuenten lo mismo. */
import { MAT } from '../materiales'
import { MUS, type MusculoId, grupoDe } from '../musculos'
import { ejercicioDe, materialDeEstacion } from './calculo'
import { FORMATO } from './formatos'
import type { Circuito, Estacion } from './tipos'

const NB = '\u00a0'

export interface Medida { cifra: string; nota: string }
/** «30 s» · «12 repeticiones» · «8 por lado». */
export function medidaDe(s: Estacion): Medida {
  const lado = ejercicioDe(s).dosis.porLado
  return s.medida === 'tiempo'
    ? { cifra: `${s.trabajo}${NB}s`, nota: lado ? 'cambiando de lado a la mitad' : '' }
    : { cifra: String(s.repeticiones), nota: lado ? 'por lado' : s.repeticiones === 1 ? 'repetición' : 'repeticiones' }
}
export const medidaTexto = (s: Estacion) => {
  const m = medidaDe(s)
  return m.nota ? `${m.cifra}${s.medida === 'tiempo' ? ',' : ''} ${m.nota}` : m.cifra
}
/** En el formato cooperativo, lo que suma el equipo entero en una estación. */
export const retoDe = (c: Circuito, s: Estacion) =>
  FORMATO[c.formato].reto && s.medida === 'repeticiones' ? s.repeticiones * (ejercicioDe(s).dosis.porLado ? 2 : 1) * s.personas : null

export function personasDe(s: Estacion): string {
  if (ejercicioDe(s).personas === 2 && s.personas % 2 === 0) return `${s.personas / 2}${NB}${s.personas === 2 ? 'pareja' : 'parejas'}`
  return `${s.personas}${NB}${s.personas === 1 ? 'persona' : 'personas'}`
}
export const musculosDe = (s: Estacion, n = 9): string[] => {
  const e = ejercicioDe(s)
  const l = e.principales.length ? e.principales : e.estira
  return [...new Set(l.map(grupoDe))].slice(0, n).map((m: MusculoId) => MUS[m].corto)
}
export const materialTexto = (c: Circuito, s: Estacion): string[] =>
  materialDeEstacion(c, s).map((m) => {
    const x = MAT[m.id]
    const nombre = (m.n === 1 ? x.nombre : x.plural).toLowerCase()
    return `${m.n}${NB}${nombre}${m.opcional ? ' (opcional)' : ''}`
  })
export const INTENSIDAD = ['', 'suave', 'media', 'alta']
export const TECNICA = ['', 'sencilla', 'media', 'exigente']
export const nombreDe = (c: Circuito) => c.nombre.trim() || 'Circuito sin nombre'
