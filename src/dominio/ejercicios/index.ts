import { type CapacidadId, SUB, type SubId } from '../capacidades'
import type { EtapaId } from '../etapas'
import { esMaterial, type MaterialId } from '../materiales'
import { incluye, type MusculoRef } from '../musculos'
import { AGILIDAD } from './agilidad'
import { COORDINACION } from './coordinacion'
import { EQUILIBRIO } from './equilibrio'
import { FLEXIBILIDAD } from './flexibilidad'
import { FUERZA } from './fuerza'
import { MOVILIDAD } from './movilidad'
import { AGILIDAD_ORIGINAL } from './originales/agilidad'
import { COORDINACION_ORIGINAL } from './originales/coordinacion'
import { EQUILIBRIO_ORIGINAL } from './originales/equilibrio'
import { FLEXIBILIDAD_ORIGINAL } from './originales/flexibilidad'
import { FUERZA_ORIGINAL } from './originales/fuerza'
import { MOVILIDAD_ORIGINAL } from './originales/movilidad'
import { RESISTENCIA_ORIGINAL } from './originales/resistencia'
import { VELOCIDAD_ORIGINAL } from './originales/velocidad'
import { PLIOMETRIA } from './pliometria'
import { RESISTENCIA } from './resistencia'
import { AGILIDAD_TERCERA } from './tercera/agilidad'
import { COORDINACION_TERCERA } from './tercera/coordinacion'
import { EQUILIBRIO_TERCERA } from './tercera/equilibrio'
import { FLEXIBILIDAD_TERCERA } from './tercera/flexibilidad'
import { FUERZA_TERCERA } from './tercera/fuerza'
import { MOVILIDAD_TERCERA } from './tercera/movilidad'
import { RESISTENCIA_TERCERA } from './tercera/resistencia'
import { VELOCIDAD_TERCERA } from './tercera/velocidad'
import type { Ejercicio } from './tipos'
import { VELOCIDAD } from './velocidad'

export type { Dosis, Ejercicio, MaterialNecesario, Nivel, Patron } from './tipos'

/** Para ampliar la biblioteca basta con añadir una ficha aquí y su animación en `movimiento/clips`. */
export const EJERCICIOS: Ejercicio[] = [
  ...VELOCIDAD, ...VELOCIDAD_ORIGINAL, ...VELOCIDAD_TERCERA,
  ...RESISTENCIA, ...RESISTENCIA_ORIGINAL, ...RESISTENCIA_TERCERA,
  ...FUERZA, ...PLIOMETRIA, ...FUERZA_ORIGINAL, ...FUERZA_TERCERA,
  ...FLEXIBILIDAD, ...FLEXIBILIDAD_ORIGINAL, ...FLEXIBILIDAD_TERCERA,
  ...MOVILIDAD, ...MOVILIDAD_ORIGINAL, ...MOVILIDAD_TERCERA,
  ...COORDINACION, ...COORDINACION_ORIGINAL, ...COORDINACION_TERCERA,
  ...AGILIDAD, ...AGILIDAD_ORIGINAL, ...AGILIDAD_TERCERA,
  ...EQUILIBRIO, ...EQUILIBRIO_ORIGINAL, ...EQUILIBRIO_TERCERA,
]

export const EJ: ReadonlyMap<string, Ejercicio> = new Map(EJERCICIOS.map((e) => [e.id, e]))

export const NIVELES = { 1: 'Inicial', 2: 'Medio', 3: 'Avanzado' } as const

/** Material real: la pared se indica en la ficha, pero no cuenta como material que haya que llevar. */
export const materialDe = (e: Ejercicio) => e.material.filter((m) => esMaterial(m.id))
export const sinMaterial = (e: Ejercicio) => materialDe(e).every((m) => m.opcional)

export type Espacio = 'pequeno' | 'medio' | 'amplio'
export const ESPACIOS: Record<Espacio, string> = {
  pequeno: 'Hasta 2,5 m',
  medio: 'De 3 a 6 m',
  amplio: 'Más de 6 m',
}
export function tamanoDe(e: Ejercicio): Espacio {
  const l = Math.max(e.espacio.largo, e.espacio.ancho)
  return l <= 2.5 ? 'pequeno' : l <= 6 ? 'medio' : 'amplio'
}

/** Cómo participa un músculo en un ejercicio. */
export type Papel = 'principal' | 'secundario' | 'estira'
export function papelDe(e: Ejercicio, m: MusculoRef): Papel | null {
  const toca = (r: MusculoRef) => incluye(r, m) || incluye(m, r)
  if (e.principales.some(toca)) return 'principal'
  if (e.estira.some(toca)) return 'estira'
  if (e.secundarios.some(toca)) return 'secundario'
  return null
}

export interface Filtro {
  texto?: string
  capacidad?: CapacidadId
  sub?: SubId
  musculo?: MusculoRef
  /** Material del que se dispone. Sin definir, cualquiera. Vacío, solo ejercicios sin material. */
  disponible?: MaterialId[]
  conMaterial?: MaterialId
  nivel?: 1 | 2 | 3
  etapa?: EtapaId
  espacio?: Espacio
  personas?: 1 | 2
  impactoMax?: 0 | 1 | 2
}

const llano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const INDICE = new Map<string, string>(EJERCICIOS.map((e) => [e.id, llano([
  e.nombre, e.resumen, e.objetivo, ...e.sub.map((s) => SUB[s].nombre), ...e.material.map((m) => m.id.replace('-', ' ')),
].join(' '))]))

const ORDEN_ESPACIO: Espacio[] = ['pequeno', 'medio', 'amplio']

export function filtra(f: Filtro, lista: Ejercicio[] = EJERCICIOS): Ejercicio[] {
  const palabras = llano(f.texto ?? '').split(/\s+/).filter(Boolean)
  return lista.filter((e) => {
    if (palabras.length) {
      const indice = INDICE.get(e.id)!
      if (!palabras.every((p) => indice.includes(p))) return false
    }
    if (f.capacidad && e.capacidad !== f.capacidad && !e.tambien.includes(f.capacidad)) return false
    if (f.sub && !e.sub.includes(f.sub)) return false
    if (f.musculo) {
      const papel = papelDe(e, f.musculo)
      if (papel !== 'principal' && papel !== 'estira') return false
    }
    if (f.disponible && !materialDe(e).every((m) => m.opcional || f.disponible!.includes(m.id))) return false
    if (f.conMaterial && !e.material.some((m) => m.id === f.conMaterial)) return false
    if (f.nivel && e.nivel !== f.nivel) return false
    if (f.etapa && !e.etapas.includes(f.etapa)) return false
    if (f.espacio && ORDEN_ESPACIO.indexOf(tamanoDe(e)) > ORDEN_ESPACIO.indexOf(f.espacio)) return false
    if (f.personas && e.personas !== f.personas) return false
    if (f.impactoMax !== undefined && e.impacto > f.impactoMax) return false
    return true
  })
}
