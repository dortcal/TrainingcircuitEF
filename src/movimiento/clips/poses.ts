/** Figuras de estudio que no son ejercicios de la biblioteca. */
import type { Clip } from '../clip'
import type { Postura } from '../postura'
import { fase, k, solo } from './base'

/** Posición anatómica: de pie, brazos algo separados y palmas al frente. Solo respira. */
const quieta: Postura = { pierna: { pie: [0.125, 0.04], giro: 14 }, flexion: 3, brazo: { hombro: [2, 21, 0], codo: 9, prono: 14, mano: 'relajada' }, cabeza: [-1] }

export const POSES: Record<string, Clip> = {
  anatomica: solo('anatomica', 'airam', 7, [k(0, quieta), k(3.4, { ...quieta, flexion: 4, cabeza: [0.5] })], [fase(0, 'De pie', 'isometrica')], { camara: { azimut: 26, elevacion: 4 }, respira: 1.4 }),
}
