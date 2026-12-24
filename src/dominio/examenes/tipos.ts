/** Exámenes tipo test: preguntas, montaje de cada modelo, hojas leídas y notas. */
import type { MusculoId } from '../musculos'
import type { CursoId } from '../teoria'
import type { Cara } from '../teoria/lamina'

export type FiguraTest =
  /** Lámina de los apuntes con una flecha que señala un músculo. */
  | { tipo: 'lamina'; curso: CursoId; cara: Cara; musculo: MusculoId }
  /** Cartel de un ejercicio de la biblioteca. */
  | { tipo: 'ejercicio'; id: string }

export interface PreguntaTest {
  /** No cambia aunque se corrija el texto: «eso-1.agonista.01». */
  id: string
  tema: string
  texto: string
  /** La primera es siempre la correcta. Se barajan al montar cada modelo. */
  opciones: string[]
  figura?: FiguraTest
}

/** Cómo queda un modelo en papel: qué pregunta va en cada lugar y en qué orden salen sus opciones. */
export interface Montaje {
  /** Índice de la pregunta en cada posición. */
  orden: number[]
  /** Por posición, qué opción original va en cada letra. */
  letras: number[][]
}

export const BLANCO = -1
export const DOBLE = -2
/** Una hoja corregida. Se identifica por el número de lista: aquí no se guarda ningún nombre. */
export interface Resultado {
  numero: number
  modelo: number
  /** Letra marcada en cada posición (0 es la A), `BLANCO` o `DOBLE`. */
  respuestas: number[]
  cuando: string
}

export interface Examen {
  /** De 1 a 16383. Va impreso en la hoja de respuestas y sirve para reconocerla. */
  codigo: number
  /** Vacío si el examen se ha conocido leyendo su plantilla, que solo lleva las respuestas. */
  curso: CursoId | ''
  titulo: string
  grupo: string
  /** «2026-12-24» o vacía. */
  fecha: string
  /** Letras por pregunta en la hoja de respuestas. */
  opciones: 3 | 4
  modelos: 1 | 2
  /** Cada error resta 1 / (opciones - 1). */
  descuento: boolean
  preguntas: PreguntaTest[]
  semilla: number
  /** Queda fijado al descargarlo, para que las hojas impresas se puedan corregir siempre. */
  montaje?: Montaje[]
  /** Letra correcta de cada posición por modelo, si se ha aprendido de una plantilla. */
  claves?: (number[] | null)[]
  /** Preguntas que no cuentan, por su identificador en `fichas`. */
  anuladas: string[]
  creado: string
  cambiado: string
  resultados: Resultado[]
}

export const MODELOS = ['A', 'B'] as const
export const LETRAS = ['A', 'B', 'C', 'D'] as const
export const MAX_PREGUNTAS = 40
/** Dos cifras en la hoja: decenas de 0 a 3 y unidades de 0 a 9. */
export const MAX_LISTA = 39
