import type { Clip } from '../../clip'
import { AGILIDAD_TERCERA } from './agilidad'
import { COORDINACION_TERCERA } from './coordinacion'
import { EQUILIBRIO_TERCERA } from './equilibrio'
import { FLEXIBILIDAD_TERCERA } from './flexibilidad'
import { FUERZA_TERCERA } from './fuerza'
import { MOVILIDAD_TERCERA } from './movilidad'
import { RESISTENCIA_TERCERA } from './resistencia'
import { VELOCIDAD_TERCERA } from './velocidad'

export const TERCERA: Clip[] = [...VELOCIDAD_TERCERA, ...RESISTENCIA_TERCERA, ...FUERZA_TERCERA, ...FLEXIBILIDAD_TERCERA, ...MOVILIDAD_TERCERA, ...COORDINACION_TERCERA, ...AGILIDAD_TERCERA, ...EQUILIBRIO_TERCERA]
