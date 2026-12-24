/**
 * Contratos del futuro módulo de evaluación. Esta versión no evalúa ni guarda datos de alumnado: solo deja
 * definida la forma de los datos para que las planillas se puedan añadir sin tocar el resto de la aplicación.
 */
import type { EtapaId } from '../etapas'

export type EstadoReferencia = 'verificada' | 'sin-verificar'

/** Referencia al currículo. El texto se copia literalmente de la fuente oficial o no se incluye. */
export interface ReferenciaCurricular {
  id: string
  /** Identificador de la norma en `NORMAS`, que lleva la fuente y la fecha de consulta. */
  norma: string
  etapa: EtapaId
  /** Curso, cuando la norma no se organiza por ciclos. */
  curso?: string
  tipo: 'criterio' | 'saber'
  /** Código del criterio o bloque de saberes, tal como figura en la norma. */
  codigo: string
  textoLiteral: string
  /** Qué hace el alumnado en la aplicación que lo pone en juego. Es interpretación pedagógica, no norma. */
  evidencia: string
  estado: EstadoReferencia
}

export type InstrumentoId = 'autoevaluacion' | 'coevaluacion' | 'docente'

export interface NivelLogro {
  id: string
  nombre: string
  descripcion: string
}
export interface CriterioRubrica {
  id: string
  /** Aspecto que se observa, redactado para quien rellena la planilla. */
  aspecto: string
  niveles: NivelLogro[]
  /** Identificadores de `ReferenciaCurricular`. */
  referencias: string[]
}
export interface Rubrica {
  id: string
  version: number
  titulo: string
  instrumento: InstrumentoId
  etapas: EtapaId[]
  criterios: CriterioRubrica[]
}

/** Registro de rúbricas. Vacío a propósito: se rellenará cuando se validen con el profesorado. */
export const RUBRICAS: Rubrica[] = []

export const rubricasPara = (etapa: EtapaId, instrumento?: InstrumentoId) =>
  RUBRICAS.filter((r) => r.etapas.includes(etapa) && (!instrumento || r.instrumento === instrumento))
