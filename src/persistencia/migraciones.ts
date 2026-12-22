/**
 * Lectura segura de un circuito, venga del almacenamiento, de un archivo o de un enlace. Primero lo pone al día
 * versión a versión y después comprueba cada campo: lo que falta o no se entiende toma un valor válido.
 */
import { CAP, type CapacidadId } from '../dominio/capacidades'
import { FORMATO } from '../dominio/circuitos/formatos'
import { acota, LIMITES, nuevoCircuito, nuevoId } from '../dominio/circuitos/operaciones'
import { type Circuito, ESQUEMA, type Estacion } from '../dominio/circuitos/tipos'
import { EJ } from '../dominio/ejercicios'
import { ETAPA } from '../dominio/etapas'
import { MAT, type MaterialId } from '../dominio/materiales'

type Dato = Record<string, unknown>

/**
 * Cambios de formato entre versiones: `PASOS[1]` lleva un circuito de la versión 1 a la 2, y así sucesivamente.
 * Un paso publicado no se modifica nunca; si el formato vuelve a cambiar se añade el siguiente.
 */
export const PASOS: Record<number, (c: Dato) => Dato> = {}

export interface Leido { circuito: Circuito; avisos: string[] }

const esDato = (x: unknown): x is Dato => typeof x === 'object' && x !== null && !Array.isArray(x)
const texto = (x: unknown, max: number, defecto = '') => (typeof x === 'string' ? x.slice(0, max) : defecto)
const numero = (x: unknown, defecto: number, limites: readonly [number, number]) => (typeof x === 'number' && Number.isFinite(x) ? acota(x, limites) : defecto)
const uno = <T extends string>(x: unknown, tabla: Record<T, unknown>, defecto: T): T => (typeof x === 'string' && Object.hasOwn(tabla, x) ? (x as T) : defecto)
const fecha = (x: unknown) => (typeof x === 'string' && !Number.isNaN(Date.parse(x)) ? x : new Date().toISOString())

export function lee(dato: unknown): Leido | null {
  if (!esDato(dato) || !Array.isArray(dato.estaciones)) return null
  const avisos: string[] = []
  let d: Dato = dato
  let version = typeof d.esquema === 'number' ? d.esquema : 1
  if (version > ESQUEMA) avisos.push('Este circuito se hizo con una versión más nueva de la aplicación: puede faltar algún dato.')
  while (version < ESQUEMA) {
    const paso = PASOS[version]
    if (!paso) return null
    d = { ...paso(d), esquema: ++version }
  }

  const base = nuevoCircuito()
  const vistos = new Set<string>()
  const estaciones: Estacion[] = []
  let perdidos = 0
  for (const x of (d.estaciones as unknown[]).slice(0, LIMITES.estaciones[1])) {
    if (!esDato(x) || typeof x.ejercicio !== 'string' || !EJ.has(x.ejercicio)) { perdidos++; continue }
    const id = typeof x.id === 'string' && x.id && !vistos.has(x.id) ? x.id.slice(0, 40) : nuevoId()
    vistos.add(id)
    const p = esDato(x.pista) && typeof x.pista.x === 'number' && typeof x.pista.y === 'number' && Number.isFinite(x.pista.x) && Number.isFinite(x.pista.y)
      ? { x: x.pista.x, y: x.pista.y, giro: x.pista.giro === 90 ? (90 as const) : (0 as const) } : undefined
    estaciones.push({
      id, ejercicio: x.ejercicio,
      medida: x.medida === 'repeticiones' ? 'repeticiones' : 'tiempo',
      trabajo: numero(x.trabajo, 30, LIMITES.trabajo),
      repeticiones: numero(x.repeticiones, 10, LIMITES.repeticiones),
      descanso: numero(x.descanso, 30, LIMITES.descanso),
      personas: numero(x.personas, 2, LIMITES.personas),
      notas: texto(x.notas, 400),
      ...(p ? { pista: p } : {}),
    })
  }
  if (perdidos) avisos.push(perdidos === 1 ? 'Una estación usaba un ejercicio que no está en la biblioteca y no se ha podido recuperar.' : `${perdidos} estaciones usaban ejercicios que no están en la biblioteca y no se han podido recuperar.`)

  const formato = uno(d.formato, FORMATO, base.formato)
  const pista = esDato(d.pista) ? d.pista : {}
  return {
    avisos,
    circuito: {
      esquema: ESQUEMA,
      id: typeof d.id === 'string' && d.id ? d.id.slice(0, 40) : nuevoId(),
      nombre: texto(d.nombre, 80, base.nombre),
      equipo: texto(d.equipo, 120),
      etapa: uno(d.etapa, ETAPA, base.etapa),
      objetivo: texto(d.objetivo, 600),
      capacidades: Array.isArray(d.capacidades) ? [...new Set(d.capacidades.filter((x): x is CapacidadId => typeof x === 'string' && Object.hasOwn(CAP, x)))] : [],
      formato,
      organizacion: d.organizacion === 'simultaneo' ? 'simultaneo' : d.organizacion === 'rotacion' ? 'rotacion' : FORMATO[formato].organizacion,
      rondas: numero(d.rondas, base.rondas, LIMITES.rondas),
      descansoRonda: numero(d.descansoRonda, base.descansoRonda, LIMITES.descansoRonda),
      calentamiento: numero(d.calentamiento, base.calentamiento, LIMITES.calentamiento),
      calma: numero(d.calma, base.calma, LIMITES.calma),
      participantes: numero(d.participantes, base.participantes, LIMITES.participantes),
      disponible: numero(d.disponible, base.disponible, LIMITES.disponible),
      instrucciones: texto(d.instrucciones, 1200),
      observaciones: texto(d.observaciones, 1200),
      material: Array.isArray(d.material) ? d.material.filter((x): x is MaterialId => typeof x === 'string' && Object.hasOwn(MAT, x)) : null,
      pista: { largo: numero(pista.largo, base.pista.largo, [6, 60]), ancho: numero(pista.ancho, base.pista.ancho, [4, 40]) },
      estaciones,
      razones: esDato(d.razones) ? Object.fromEntries(Object.entries(d.razones).filter(([, v]) => typeof v === 'string').slice(0, 40).map(([k, v]) => [k.slice(0, 80), (v as string).slice(0, 400)])) : {},
      creado: fecha(d.creado),
      modificado: fecha(d.modificado),
      ...(typeof d.origen === 'string' ? { origen: d.origen.slice(0, 60) } : {}),
    },
  }
}
