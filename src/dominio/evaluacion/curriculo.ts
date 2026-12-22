/**
 * Relación con el currículo de Canarias. Las normas y sus fechas se comprobaron en el Boletín Oficial de Canarias.
 * Los criterios de evaluación no se incluyen todavía: no se ha podido leer su texto literal en la fuente oficial y
 * aquí no se escribe ningún código ni redacción de memoria.
 */
import type { EtapaId } from '../etapas'
import type { ReferenciaCurricular } from './tipos'

export interface Norma {
  id: string
  titulo: string
  publicacion: string
  url: string
  /** Portal oficial con los anexos de cada área o materia. */
  portal: string
  etapas: EtapaId[]
  consultado: string
}

export const NORMAS: Norma[] = [
  {
    id: 'primaria', titulo: 'Decreto 211/2022, de 10 de noviembre, por el que se establece la ordenación y el currículo de la Educación Primaria en la Comunidad Autónoma de Canarias',
    publicacion: 'BOC n.º 231, de 23 de noviembre de 2022', url: 'https://www.gobiernodecanarias.org/boc/2022/231/001.html',
    portal: 'https://www.gobiernodecanarias.org/educacion/web/primaria/informacion/contenidos/curriculos/index.html',
    etapas: ['ciclo2', 'ciclo3'], consultado: '2026-12-22',
  },
  {
    id: 'eso', titulo: 'Decreto 30/2023, de 16 de marzo, por el que se establece la ordenación y el currículo de la Educación Secundaria Obligatoria y del Bachillerato en la Comunidad Autónoma de Canarias',
    publicacion: 'BOC n.º 58, de 23 de marzo de 2023', url: 'https://www.gobiernodecanarias.org/boc/2023/058/001.html',
    portal: 'https://www.gobiernodecanarias.org/educacion/web/secundaria/informacion/ordenacion-curriculo/curriculos-de-la-educacion-secundaria-obligatoria-eso/',
    etapas: ['eso1', 'eso2'], consultado: '2026-12-22',
  },
]
export const normaDe = (etapa: EtapaId) => NORMAS.find((n) => n.etapas.includes(etapa))!

/** Criterios de evaluación copiados de la norma. Cada entrada exige fuente y fecha de consulta. */
export const CRITERIOS: ReferenciaCurricular[] = []
