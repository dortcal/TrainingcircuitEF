/**
 * Con qué abrir y cerrar la sesión: ejercicios de la biblioteca elegidos según lo que trabaja el circuito.
 * Son una propuesta para el grupo; quien dirige puede sustituirla por la suya.
 */
import { EJ, EJERCICIOS, type Ejercicio } from '../ejercicios'
import { esMaterial } from '../materiales'
import { grupoDe, type MusculoId } from '../musculos'
import { cargaMuscular, materialTotal, repartoZonas, type Zona } from './calculo'
import type { Circuito } from './tipos'

const MOVILIDAD: Record<Zona, string> = { superior: 'circulos-brazos', tronco: 'rotaciones-tronco', inferior: 'circulos-cadera' }

/** De lo general a lo específico: caminar, mover las articulaciones que más van a trabajar y subir el ritmo poco a poco. */
export function calentamientoPara(c: Circuito): Ejercicio[] {
  if (!c.calentamiento) return []
  const reparto = repartoZonas(c)
  const zonas = (Object.keys(MOVILIDAD) as Zona[]).sort((a, b) => reparto[b] - reparto[a])
  const ids = ['marcha-activa', ...zonas.map((z) => MOVILIDAD[z]), 'sentadilla-profunda', 'talones-gluteos', 'skipping']
  // Al menos medio minuto para cada uno; si hay poco tiempo se queda lo que prepara mejor para el circuito.
  const n = Math.min(ids.length, Math.max(2, Math.floor((c.calentamiento * 60) / 45)))
  const prioridad = [0, 1, 6, 2, 4, 3, 5].slice(0, n).sort((a, b) => a - b)
  return prioridad.map((i) => EJ.get(ids[i])!)
}

/** Caminar hasta recuperar el aliento y estirar lo que más ha trabajado, sin pedir material que no esté ya en la pista. */
export function calmaPara(c: Circuito): Ejercicio[] {
  if (!c.calma) return []
  const hay = new Set(materialTotal(c).map((m) => m.id))
  const falta = new Map<MusculoId, number>(cargaMuscular(c).map((m) => [m.id, m.carga]))
  const quedan = EJERCICIOS.filter((e) =>
    e.capacidad === 'flexibilidad' && e.personas === 1 && e.etapas.includes(c.etapa) && e.material.every((m) => m.opcional || !esMaterial(m.id) || hay.has(m.id)))
  const elegidos: Ejercicio[] = []
  const n = Math.min(5, Math.max(1, Math.floor((c.calma * 60) / 50) - 1))
  while (elegidos.length < n && quedan.length) {
    // Cada estiramiento aporta por los músculos que aún nadie ha estirado.
    const valor = (e: Ejercicio) => [...new Set(e.estira.map(grupoDe))].reduce((s, m) => s + (falta.get(m) ?? 0), 0)
    quedan.sort((a, b) => valor(b) - valor(a))
    const e = quedan.shift()!
    if (elegidos.length && valor(e) < 0.05) break
    elegidos.push(e)
    for (const r of e.estira) falta.set(grupoDe(r), (falta.get(grupoDe(r)) ?? 0) * 0.2)
  }
  return [EJ.get('marcha-activa')!, ...elegidos]
}
