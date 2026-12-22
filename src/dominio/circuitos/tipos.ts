import type { CapacidadId } from '../capacidades'
import type { EtapaId } from '../etapas'
import type { MaterialId } from '../materiales'

/** Versión del formato en el que se guardan los circuitos. Al cambiarlo hay que añadir su migración. */
export const ESQUEMA = 1

export type FormatoId = 'estaciones' | 'tiempo' | 'repeticiones' | 'intervalico' | 'parejas' | 'cooperativo' | 'combinado'
export type Organizacion = 'rotacion' | 'simultaneo'
export type Medida = 'tiempo' | 'repeticiones'

export interface Estacion {
  id: string
  /** Identificador del ejercicio en la biblioteca. */
  ejercicio: string
  medida: Medida
  /** Segundos de trabajo cuando se mide por tiempo. */
  trabajo: number
  repeticiones: number
  /** Segundos hasta la estación siguiente. */
  descanso: number
  personas: number
  notas: string
  /** Centro de la estación en el plano de la pista, en metros. */
  pista?: { x: number; y: number; giro: 0 | 90 }
}

export interface Circuito {
  esquema: number
  id: string
  nombre: string
  /** Grupo o equipo responsable. */
  equipo: string
  etapa: EtapaId
  objetivo: string
  capacidades: CapacidadId[]
  formato: FormatoId
  organizacion: Organizacion
  rondas: number
  /** Segundos entre rondas. */
  descansoRonda: number
  /** Minutos. */
  calentamiento: number
  calma: number
  participantes: number
  /** Minutos disponibles para la práctica. */
  disponible: number
  instrucciones: string
  observaciones: string
  /** Material del centro. `null` significa que no se ha indicado. */
  material: MaterialId[] | null
  pista: { largo: number; ancho: number }
  estaciones: Estacion[]
  /** Respuestas del equipo a las observaciones del análisis, por su identificador. */
  razones: Record<string, string>
  creado: string
  modificado: string
  /** Circuito de ejemplo del que procede. */
  origen?: string
}

export interface Formato {
  id: FormatoId
  nombre: string
  resumen: string
  como: string
  cuando: string
  /** `libre`: cada estación decide si va por tiempo o por repeticiones. */
  medida: Medida | 'libre'
  organizacion: Organizacion
  /** Dos turnos: mientras una persona trabaja, la otra observa y ayuda. */
  turnos: 1 | 2
  /** Las repeticiones se suman entre todo el equipo. */
  reto?: boolean
  rondas: number
  descansoRonda: number
  /** Relación con la pauta de cada etapa. */
  trabajo: number
  descanso: number
}
