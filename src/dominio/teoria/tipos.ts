/**
 * Apuntes por cursos. Cada curso es un archivo con temas, y cada tema, una lista de bloques que la pantalla y el PDF
 * dibujan a su manera. Para cambiar un contenido basta con editar el texto; no hay que tocar ninguna pantalla.
 */
import type { CapacidadId } from '../capacidades'
import type { FormatoId } from '../circuitos/tipos'
import type { EtapaId } from '../etapas'
import type { MusculoId } from '../musculos'

export type CursoId = 'primaria-3' | 'primaria-4' | 'primaria-5' | 'primaria-6' | 'eso-1' | 'eso-2' | 'eso-3' | 'eso-4'

/** Quién tira y quién cede en un movimiento, con un ejercicio de la biblioteca donde se ve. */
export interface Pareja {
  accion: string
  agonistas: MusculoId[]
  antagonistas: MusculoId[]
  ejercicio: string
  /** Encuadre: por debajo de 1 se acerca a la persona y recorta el material. */
  plano: number
}
/** Un tramo de trabajo y su descanso, en segundos, para dibujarlo a escala. */
export interface Ritmo {
  nombre: string
  trabajo: number
  descanso: number
  capacidad: CapacidadId
  texto: string
}
export type Bloque =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'lista'; titulo?: string; pasos?: boolean; items: string[] }
  | { tipo: 'terminos'; titulo?: string; items: { termino: string; texto: string; capacidad?: CapacidadId }[] }
  | { tipo: 'tabla'; titulo: string; columnas: string[]; filas: string[][] }
  | { tipo: 'ojo'; texto: string }
  | { tipo: 'ejercicios'; titulo: string; ids: string[] }
  | { tipo: 'musculos'; ids: MusculoId[]; detalle: 'sencillo' | 'funcion' | 'completo' }
  | { tipo: 'parejas'; nombres: [string, string]; items: Pareja[] }
  | { tipo: 'formatos'; ids: FormatoId[]; detalle: boolean }
  | { tipo: 'ritmos'; items: Ritmo[] }

export interface Pregunta { pregunta: string; respuesta: string }
export interface Tema {
  id: string
  titulo: string
  /** Lo que hay que recordar si solo se recuerda una cosa. */
  idea: string
  bloques: Bloque[]
  repaso: Pregunta[]
}
export interface Curso {
  id: CursoId
  /** «3.º» */
  numero: string
  /** «3.º de Primaria» */
  nombre: string
  etapa: EtapaId
  entrada: string
  temas: Tema[]
}

// ---------------------------------------------------------------- para escribir los cursos con poco ruido

export const texto = (t: string): Bloque => ({ tipo: 'texto', texto: t })
export const ojo = (t: string): Bloque => ({ tipo: 'ojo', texto: t })
export const lista = (titulo: string, ...items: string[]): Bloque => ({ tipo: 'lista', titulo, items })
export const pasos = (titulo: string, ...items: string[]): Bloque => ({ tipo: 'lista', titulo, pasos: true, items })
export const terminos = (titulo: string, ...items: [string, string, CapacidadId?][]): Bloque =>
  ({ tipo: 'terminos', titulo, items: items.map(([termino, t, capacidad]) => ({ termino, texto: t, capacidad })) })
export const tabla = (titulo: string, columnas: string[], ...filas: string[][]): Bloque => ({ tipo: 'tabla', titulo, columnas, filas })
export const ejercicios = (titulo: string, ...ids: string[]): Bloque => ({ tipo: 'ejercicios', titulo, ids })
export const musculos = (detalle: 'sencillo' | 'funcion' | 'completo', ids: MusculoId[]): Bloque => ({ tipo: 'musculos', ids, detalle })
export const formatos = (detalle: boolean, ...ids: FormatoId[]): Bloque => ({ tipo: 'formatos', ids, detalle })
export const ritmos = (...items: Ritmo[]): Bloque => ({ tipo: 'ritmos', items })
export const repaso = (...l: [string, string][]): Pregunta[] => l.map(([pregunta, respuesta]) => ({ pregunta, respuesta }))
