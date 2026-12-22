/** Etapas y ciclos a los que se dirige la aplicación. */
export type EtapaId = 'ciclo2' | 'ciclo3' | 'eso1' | 'eso2'

export interface Etapa {
  id: EtapaId
  nombre: string
  corto: string
  cursos: string
  primaria: boolean
}

export const ETAPAS: Etapa[] = [
  { id: 'ciclo2', nombre: '2.º ciclo de Primaria', corto: '2.º ciclo', cursos: '3.º y 4.º', primaria: true },
  { id: 'ciclo3', nombre: '3.er ciclo de Primaria', corto: '3.er ciclo', cursos: '5.º y 6.º', primaria: true },
  { id: 'eso1', nombre: '1.º y 2.º de ESO', corto: '1.º-2.º ESO', cursos: '1.º y 2.º', primaria: false },
  { id: 'eso2', nombre: '3.º y 4.º de ESO', corto: '3.º-4.º ESO', cursos: '3.º y 4.º', primaria: false },
]
export const ETAPA = Object.fromEntries(ETAPAS.map((e) => [e.id, e])) as Record<EtapaId, Etapa>
export const ORDEN_ETAPAS = ETAPAS.map((e) => e.id)
/** Etapas desde una dada en adelante. */
export const desde = (e: EtapaId): EtapaId[] => ORDEN_ETAPAS.slice(ORDEN_ETAPAS.indexOf(e))
