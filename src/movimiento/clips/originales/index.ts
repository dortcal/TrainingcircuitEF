import type { Clip } from '../../clip'
import { AGILIDAD_ORIGINAL } from './agilidad'
import { COORDINACION_ORIGINAL } from './coordinacion'
import { FUERZA_ORIGINAL } from './fuerza'
import { EQUILIBRIO_ORIGINAL } from './equilibrio'
import { FLEXIBILIDAD_ORIGINAL } from './flexibilidad'
import { MOVILIDAD_ORIGINAL } from './movilidad'
import { RESISTENCIA_ORIGINAL } from './resistencia'
import { VELOCIDAD_ORIGINAL } from './velocidad'

export const ORIGINALES: Clip[] = [...FUERZA_ORIGINAL, ...VELOCIDAD_ORIGINAL, ...RESISTENCIA_ORIGINAL, ...FLEXIBILIDAD_ORIGINAL, ...MOVILIDAD_ORIGINAL, ...COORDINACION_ORIGINAL, ...AGILIDAD_ORIGINAL, ...EQUILIBRIO_ORIGINAL]
