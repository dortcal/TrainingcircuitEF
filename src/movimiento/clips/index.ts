import type { Clip } from '../clip'
import { AGILIDAD } from './agilidad'
import { COORDINACION } from './coordinacion'
import { EQUILIBRIO } from './equilibrio'
import { FLEXIBILIDAD } from './flexibilidad'
import { FUERZA } from './fuerza'
import { MOVILIDAD } from './movilidad'
import { ORIGINALES } from './originales'
import { PLIOMETRIA } from './pliometria'
import { RESISTENCIA } from './resistencia'
import { VELOCIDAD } from './velocidad'

export const CLIPS: Record<string, Clip> = Object.fromEntries([...FUERZA, ...PLIOMETRIA, ...RESISTENCIA, ...VELOCIDAD, ...COORDINACION, ...AGILIDAD, ...EQUILIBRIO, ...FLEXIBILIDAD, ...MOVILIDAD, ...ORIGINALES].map((c) => [c.id, c]))
