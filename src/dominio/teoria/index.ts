import { FORMATO } from '../circuitos/formatos'
import { MUS, type MusculoId, REGIONES } from '../musculos'
import { SENCILLO } from './comun'
import { ESO_1 } from './eso-1'
import { ESO_2 } from './eso-2'
import { ESO_3 } from './eso-3'
import { ESO_4 } from './eso-4'
import { PRIMARIA_3 } from './primaria-3'
import { PRIMARIA_4 } from './primaria-4'
import { PRIMARIA_5 } from './primaria-5'
import { PRIMARIA_6 } from './primaria-6'
import type { Bloque, Curso } from './tipos'

export type { Bloque, Curso, CursoId, Pareja, Pregunta, Ritmo, Tema } from './tipos'

/** De menos a más: cada curso amplía el anterior. */
export const CURSOS: Curso[] = [PRIMARIA_3, PRIMARIA_4, PRIMARIA_5, PRIMARIA_6, ESO_1, ESO_2, ESO_3, ESO_4]
export const CURSO: ReadonlyMap<string, Curso> = new Map(CURSOS.map((c) => [c.id, c]))

type DeTipo<T extends Bloque['tipo']> = Extract<Bloque, { tipo: T }>

/** Los músculos de un bloque agrupados por zonas del cuerpo, con el texto que corresponde a su nivel. */
export const porZonas = ({ ids, detalle }: DeTipo<'musculos'>) =>
  REGIONES.map((r) => ({
    nombre: r.nombre,
    musculos: ids.filter((id) => MUS[id].region === r.id).map((id) => ({
      id,
      nombre: detalle === 'completo' ? MUS[id].nombre : MUS[id].corto,
      funcion: detalle === 'sencillo' ? (SENCILLO[id] ?? MUS[id].funcion) : MUS[id].funcion,
      donde: detalle === 'completo' ? MUS[id].donde : '',
    })),
  })).filter((z) => z.musculos.length)

export const formatosDe = ({ ids, detalle }: DeTipo<'formatos'>) =>
  ids.map((id) => ({ id, nombre: FORMATO[id].nombre, texto: detalle ? `${FORMATO[id].como} ${FORMATO[id].cuando}` : FORMATO[id].resumen }))

export const nombres = (l: MusculoId[]) => l.map((id) => MUS[id].corto)
/** Segundos en movimiento y en pausa como relación: 30 y 30 es 1:1; 45 y 15, 3:1. Vacía si no sale una cifra redonda. */
export function relacion(trabajo: number, descanso: number): string {
  if (trabajo % descanso === 0) return `${trabajo / descanso}:1`
  return descanso % trabajo === 0 ? `1:${descanso / trabajo}` : ''
}
