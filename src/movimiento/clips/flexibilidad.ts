import type { Clip, Cuadro } from '../clip'
import type { V3 } from '../mat'
import type { Brazo, Postura } from '../postura'
import { BRAZOS, DE_PIE, alterno, ang, espejo, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo } from './base'

const RAD = Math.PI / 180
const PD = pisa(-0.075, 0.05, { giro: 6 })
const mano = (en: V3, palma: V3, dedos: V3, codoHacia: V3, rel: 'mundo' | 'torax' | 'pelvis' | 'cabeza' = 'mundo', forma: 'plana' | 'agarre' | 'relajada' | 'balon' = 'plana'): Brazo => ({ en, rel, palma, dedos, codoHacia, mano: forma })
const colcha = (z: number, largo = 1.9) => ({ tipo: 'colchoneta' as const, en: [0, 0, z] as V3, largo })

// ------------------------------------------------------------------ sentado

/** Una pierna estirada y la otra con la planta apoyada en el muslo. */
const sent = (inc: number, tr: number, y: number, z: number, cab: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: inc }, tronco: [tr, 0, 5], cabeza: [cab],
  piernaI: ang([90 + inc, 12, 4], 3, 6), piernaD: ang([91 + inc, 47, 86], 134.7, -4),
  brazoI: mano([0.29, y, z], [0.1, -1, 0.1], [-0.15, -0.35, 1], [0.6, 0.3, -0.5]), brazoD: mano([0.13, y + 0.012, z], [0, -1, 0.1], [0.15, -0.35, 1], [-0.6, 0.3, -0.5]),
})
const isquios: Cuadro[] = [k(0, sent(-2, 4, 0.2, 0.34, -4)), k(0.6, sent(4, 2, 0.19, 0.42, -6)), k(2.0, sent(28, 16, 0.155, 0.63, -14)), k(4.2, sent(30, 17, 0.155, 0.64, -14)), k(5.3, sent(0, 4, 0.2, 0.36, -4))]

const mari = (inc: number, sube: number, tr: number): Postura => {
  const m = (inc + 4) / 12
  return {
    apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: inc }, tronco: [tr], cabeza: [-inc * 0.6 - 2],
    pierna: ang([113.3 - 6.6 * m, 56.8 + 4 * m - sube, 55.8 + 18.8 * m], 137, 2),
    brazoI: mano([0.075, 0.105, 0.37], [-0.75, -0.5, 0], [-0.3, -0.2, 0.9], [1, 0.1, -0.3], 'mundo', 'agarre'), brazoD: mano([-0.075, 0.105, 0.37], [0.75, -0.5, 0], [0.3, -0.2, 0.9], [-1, 0.1, -0.3], 'mundo', 'agarre'),
  }
}
const mariposa: Cuadro[] = [k(0, mari(-4, 0, 6)), k(0.6, mari(-2, 0, 2)), k(2.0, mari(12, 0, 8)), k(3.9, mari(13, 0, 9)), k(4.8, mari(-2, 0, 4))]

// ------------------------------------------------------------------ de pie

const juntos: Postura = { ...DE_PIE, pierna: pisa(0.075, 0.05, { giro: 6 }) }
const cogePie = mano([0.115, 0.79, -0.265], [0, 0.35, 1], [-0.85, -0.35, 0.15], [0.5, 0.1, -1], 'mundo', 'agarre')
const cuad = (atras: number): Postura => ({ piernaD: PD, piernaI: ang([-atras, -1, 0], 138, -34), flexion: 7, apoyoEn: 'D', equilibrio: [-0.075, 0.01], pelvis: { inclina: -1 }, cabeza: [-3], brazoI: cogePie, brazoD: { hombro: [58, 34, 0], codo: 12, prono: 92, mano: 'plana' } })
const cuadriceps: Cuadro[] = [
  k(0, juntos), k(0.6, { piernaD: PD, piernaI: ang([4, 0, 0], 96, -24), flexion: 8, apoyoEn: 'D', brazoI: { hombro: [-26, 10, 0], codo: 18, prono: 84 }, brazoD: { hombro: [40, 26, 0], codo: 16, prono: 88, mano: 'plana' } }),
  k(1.15, cuad(0)), k(2.0, cuad(7)), k(3.9, cuad(8)), k(4.5, { piernaD: PD, piernaI: ang([4, 0, 0], 90, -24), flexion: 8, apoyoEn: 'D', brazoI: { hombro: [-20, 12, 0], codo: 18, prono: 84 }, brazoD: { hombro: [30, 24, 0], codo: 16, prono: 88 } }),
]

const ZW = 0.52
const gem = (z: number, y: number, inc: number, codo: number): Postura => {
  const m = (s: number): Brazo => mano([s * 0.16, 1.2, ZW - 0.02], [0, 0, 1], [s * 0.06, 1, 0], [s * 0.6, -1, -0.1 * codo])
  return { apoyo: 'libre', pelvis: { x: 0, y, z, inclina: inc }, tronco: [0], cabeza: [-6], piernaI: pisa(0.075, 0.14, { giro: 2 }), piernaD: pisa(-0.08, -0.38, { giro: 0 }), brazoI: m(1), brazoD: m(-1) }
}
const gemelos: Cuadro[] = [k(0, gem(-0.21, 0.792, 9, 1)), k(1.3, gem(-0.125, 0.765, 15, 1)), k(3.6, gem(-0.115, 0.762, 16, 1)), k(4.6, gem(-0.205, 0.79, 9, 1))]

/** Zancada con la rodilla de atrás en el suelo; `a` es la extensión de la cadera. */
const pso = (a: number, brazoD: Brazo): Postura => {
  const zr = -0.26, i = 2, h = a * RAD
  return {
    apoyo: 'libre', pelvis: { x: 0, y: 0.058 + 0.37 * Math.cos(h), z: zr + 0.37 * Math.sin(h), inclina: i }, tronco: [-1, a > 15 ? 5 : 0, 0], cabeza: [-3],
    piernaD: ang([i - a, 2, 0], 90 - a, -46), piernaI: pisa(0.105, 0.3, { giro: 3 }), brazoI: BRAZOS.caderas, brazoD,
  }
}
const cadD = espejo({ brazoI: BRAZOS.caderas }).brazoD!
const arribaD: Brazo = { hombro: [168, 4, 0], codo: 12, prono: 84, mano: 'plana' }
const psoas: Cuadro[] = [k(0, pso(4, cadD)), k(1.4, pso(24, cadD)), k(2.3, pso(27, arribaD)), k(4.2, pso(28, arribaD)), k(5.2, pso(6, cadD))]

const pec = (g: number, z: number): Postura => ({
  piernaI: { pie: [0.085, 0.02 + z * 0.5], giro: -g * 0.75 + 4 }, piernaD: { pie: [-0.1, 0.13 + z], giro: g * 0.75 + 6 }, flexion: 5, pelvis: { gira: -g, inclina: 1 }, tronco: [-2, 0, -g * 0.35], cabeza: [-3, 0, -g * 0.2],
  brazoI: { en: [0.475, 1.24, -0.07], palma: [1, 0, 0], dedos: [0, 0.94, -0.34], codoHacia: [0.4, -1, -0.5], mano: 'plana' }, brazoD: { hombro: [2, 14, 0], codo: 20, prono: 78 },
})
const pectoral: Cuadro[] = [k(0, pec(0, 0)), k(1.5, pec(30, 0.05)), k(3.7, pec(33, 0.055)), k(4.8, pec(4, 0.005))]

const tri = (tira: number): Postura => ({
  ...juntos, flexion: 5, tronco: [0, -1.5 * tira], cabeza: [-2],
  brazoI: { hombro: [180, -1 - 5 * tira, -34], codo: 137 + 4 * tira, prono: 132, mano: 'plana' },
  brazoD: mano([0.175 - 0.028 * tira, 0.125, -0.02], [-0.1, -0.75, 0.62], [0.96, -0.1, 0.05], [-1, 0.25, -0.25], 'cabeza', 'agarre'),
})
const subeB: Postura = { ...juntos, brazoI: { hombro: [156, 10, -16], codo: 74, prono: 110, mano: 'plana' }, brazoD: { hombro: [118, 30, -10], codo: 84, prono: 90, mano: 'relajada' } }
const triceps: Cuadro[] = [k(0, juntos), k(0.7, subeB), k(1.4, tri(0)), k(2.3, tri(1)), k(4.0, tri(1)), k(4.6, tri(0.1)), k(5.1, subeB)]

const latP = (l: number): Postura => {
  const a: Brazo = { hombro: [172, 14, 0], codo: 6, prono: 88, mano: 'agarre' }
  return { ...DE_PIE, pierna: pisa(0.15, 0.05, { giro: 8 }), flexion: 5, pelvis: { ladea: 0, x: -Math.sign(l) * Math.abs(l) * 0.0018 }, tronco: [0, l, 0], cabeza: [-3, -l * 0.15, 0], brazoI: a, brazoD: a }
}
const lateral: Cuadro[] = [k(0, latP(0)), k(1.4, latP(27)), k(2.7, latP(28)), k(3.7, latP(0)), k(3.9, latP(0)), k(5.3, latP(-27)), k(6.6, latP(-28)), k(7.6, latP(0))]

// ------------------------------------------------------------------ tumbado

const fig = (t: number): Postura => {
  const l = (a: number, b: number) => a + (b - a) * t
  const f = l(88, 112)
  return {
    apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, cabeza: [8], tronco: [2 + 4 * t],
    piernaD: ang([f, 0, 0], 92, 0), piernaI: ang([l(72.1, 100.8), 23.6, l(92.4, 88)], 115.3, 6),
    brazoI: mano([-0.055, l(0.33, 0.335), l(-0.055, -0.155)], [0, 0.2, -1], [-0.95, 0.25, 0], [0.8, 0.1, -0.7], 'mundo', 'agarre'), brazoD: mano([-0.17, l(0.33, 0.335), l(-0.04, -0.14)], [0.75, 0.15, -0.6], [0.6, 0.35, 0.6], [-0.9, 0.1, -0.6], 'mundo', 'agarre'),
  }
}
const figura4: Cuadro[] = [k(0, fig(0)), k(1.3, fig(1)), k(3.5, fig(1)), k(4.5, fig(0.05))]

const cd = (sube: number): Postura => {
  // manos junto al pecho, sujetando los dos extremos de la cuerda
  const m = (s: number): Brazo => mano([s * 0.075, 0.42 + 0.02 * Math.sin(sube * RAD), -0.2 - 0.09 * (sube / 82)], [-s, 0.1, 0.1], [0, 0.6, 0.8], [s * 0.9, -0.5, -0.3], 'mundo', 'agarre')
  return { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, cabeza: [5], piernaI: ang([sube, 0, 0], 4, 6), piernaD: ang([0, 5, 4], 3, -14), brazoI: m(1), brazoD: m(-1) }
}
const cuerda: Cuadro[] = [k(0, cd(48)), k(1.8, cd(80)), k(4.0, cd(83)), k(5.4, cd(50))]

const nino = (t: number): Postura => {
  // las rodillas y las manos no se mueven: la cadera viaja hacia los talones
  const an = 0 + 59 * t, i = 80 - 14 * t, h = an * RAD
  return {
    apoyo: 'libre', pelvis: { x: 0, y: 0.052 + 0.37 * Math.cos(h) + 0.006 * t, z: -0.37 * Math.sin(h), inclina: i }, tronco: [0 + 40 * t], cabeza: [-12 + 18 * t],
    pierna: ang([i + an, 4 + 6 * t, 0], 90 + an, -56), brazo: manoSuelo(0.17, 0.5, { gira: 4, codo: [0.6, 0.35, -0.6] }),
  }
}
const postura: Cuadro[] = [k(0, nino(0)), k(1.8, nino(1)), k(4.0, nino(1)), k(5.4, nino(0.02))]

const cob = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.143 - 0.022 * t, z: 0, inclina: 90 - 7 * t }, columna: [-13 * t, -11 * t, -9 * t], cabeza: [-16 + 2 * t], pierna: ang([-1 - 4 * t, 5, 0], 2, -52),
  brazo: manoSuelo(0.2, 0.375, { gira: 4, codo: [0.35, 0.4, -1] }), hombros: [-3 * t],
})
const cobra: Cuadro[] = [k(0, cob(0)), k(1.6, cob(1)), k(3.4, cob(1)), k(4.8, cob(0.02))]

// ------------------------------------------------------------------ en pareja

const SP = 0.6
const enP = (p: Postura, z: number, rumbo = 0): Postura => ({ ...p, sitio: { z, rumbo } })
/** Sentados frente a frente, con las piernas abiertas y las manos cogidas; `i` es la inclinación. */
const par = (i: number, zm: number, arriba: boolean): Postura => {
  const m = (s: number): Brazo => mano([s * 0.09, 0.43 + (arriba ? 0.022 : -0.022), SP + zm], [0, arriba ? -1 : 1, 0], [0, 0, 1], [s * 0.8, -0.6, -0.2], 'mundo', 'agarre')
  return { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: i * 0.62 }, tronco: [i * 0.38 + 3], cabeza: [-i * 0.4 - 3], pierna: ang([90 + i * 0.62, 43, 8], 9, 4), brazoI: m(1), brazoD: m(-1) }
}
const estirP: [number, number][] = [[0, 0], [1.4, 1], [2.6, 1], [4.4, -1], [5.6, -1]]
const cA = estirP.map(([t, d]) => k(t, enP(par(18 + 18 * d, 0.12 * d, true), -SP))), cB = estirP.map(([t, d]) => k(t, enP(par(18 - 18 * d, -0.12 * d, false), SP, 180)))

export const FLEXIBILIDAD: Clip[] = [
  solo('isquios-sentado', 'yaiza', 11.6, alterno(isquios, 5.8), fasesAlternas([fase(0, 'Siéntate alto, con la espalda larga', 'transicion'), fase(0.6, 'Lleva el pecho hacia delante desde la cadera', 'excentrica'), fase(2.1, 'Mantén y respira, sin rebotes', 'isometrica'), fase(4.3, 'Vuelve despacio', 'concentrica')], 5.8), {
    suelo: true, respira: 1.5, utileria: [colcha(0.32)], camara: { azimut: 60, elevacion: 16 }, poses: [0.4, 3],
  }),
  solo('mariposa', 'airam', 5.4, mariposa, [fase(0, 'Plantas juntas y espalda larga', 'transicion'), fase(0.6, 'Inclínate desde la cadera', 'excentrica'), fase(2.0, 'Mantén y respira; no empujes las rodillas', 'isometrica'), fase(4.0, 'Vuelve despacio', 'concentrica')], { suelo: true, respira: 1.5, utileria: [colcha(0.1, 1.5)], camara: { azimut: 28, elevacion: 16 }, poses: [0.3, 3] }),
  solo('cuadriceps-pie', 'yaiza', 10, alterno(cuadriceps, 5), fasesAlternas([fase(0, 'Coge el pie por detrás', 'transicion'), fase(1.15, 'Acerca el talón y lleva la cadera hacia delante', 'excentrica'), fase(2.0, 'Rodillas juntas; mantén y respira', 'isometrica'), fase(4.0, 'Suelta con control', 'transicion')], 5), { respira: 1.4, camara: { azimut: 66, elevacion: 5 }, poses: [0.4, 3] }),
  solo('gemelos-pared', 'airam', 5.4, gemelos, [fase(0, 'Pies al frente y talón de atrás apoyado', 'transicion'), fase(0.4, 'Acerca la cadera a la pared', 'excentrica'), fase(1.4, 'Mantén sin levantar el talón', 'isometrica'), fase(3.8, 'Vuelve despacio', 'concentrica')], { respira: 1.4, utileria: [{ tipo: 'pared', en: [0, 0, ZW], giro: 180 }], camara: { azimut: 112, elevacion: 7 }, poses: [0, 2.5] }),
  solo('psoas-zancada', 'yaiza', 6, psoas, [fase(0, 'Rodilla de atrás sobre la colchoneta', 'transicion'), fase(0.4, 'Mete el ombligo y adelanta la cadera', 'excentrica'), fase(1.6, 'Sube el brazo y mantén', 'isometrica'), fase(4.3, 'Vuelve al inicio', 'concentrica')], { respira: 1.4, utileria: [colcha(-0.3, 1.5)], camara: { azimut: 298, elevacion: 9 }, poses: [0, 3.2] }),
  solo('pectoral-pared', 'airam', 5.6, pectoral, [fase(0, 'Mano en la pared, a la altura del hombro', 'transicion'), fase(0.4, 'Gira el cuerpo hacia el otro lado', 'excentrica'), fase(1.6, 'Mantén con el hombro abajo', 'isometrica'), fase(3.9, 'Vuelve despacio', 'concentrica')], { respira: 1.4, utileria: [{ tipo: 'pared', en: [0.49, 0, -0.1], giro: -90, ancho: 1.3 }], camara: { azimut: 338, elevacion: 8 }, poses: [0, 2.6] }),
  solo('triceps-cabeza', 'yaiza', 11.2, alterno(triceps, 5.6), fasesAlternas([fase(0, 'Lleva una mano hacia la espalda por detrás de la cabeza', 'transicion'), fase(1.4, 'La otra mano acompaña el codo', 'excentrica'), fase(2.3, 'Mantén sin arquear la espalda', 'isometrica'), fase(4.2, 'Baja los brazos', 'transicion')], 5.6), { respira: 1.4, camara: { azimut: 206, elevacion: 8 }, poses: [0.7, 3.2] }),
  solo('flexion-lateral-peto', 'airam', 7.8, lateral, [fase(0, 'Crece sujetando el peto por encima de la cabeza', 'transicion'), fase(0.3, 'Inclínate hacia un lado', 'excentrica'), fase(1.4, 'Mantén sin girar el tronco', 'isometrica'), fase(2.8, 'Vuelve al centro', 'concentrica'), fase(4.0, 'Inclínate hacia el otro lado', 'excentrica'), fase(5.3, 'Mantén y respira', 'isometrica'), fase(6.7, 'Vuelve al centro', 'concentrica')], { utileria: [{ tipo: 'peto-manos', color: 'amarillo' }], camara: { azimut: 8, elevacion: 5, zoom: 0.9 }, poses: [0, 2.2, 6] }),
  solo('figura-4', 'yaiza', 5.2, figura4, [fase(0, 'Cruza el tobillo por encima del muslo', 'transicion'), fase(0.3, 'Acerca las piernas al pecho', 'excentrica'), fase(1.4, 'Mantén con la espalda apoyada', 'isometrica'), fase(3.6, 'Vuelve despacio', 'concentrica')], { suelo: true, respira: 1.4, utileria: [colcha(-0.15)], camara: { azimut: 62, elevacion: 18 }, poses: [0, 2.5] }),
  solo('isquios-cuerda', 'airam', 6.2, cuerda, [fase(0, 'Pasa la cuerda por la planta del pie', 'transicion'), fase(0.3, 'Ayúdate con la cuerda para subir la pierna estirada', 'excentrica'), fase(1.9, 'Mantén sin despegar la cadera', 'isometrica'), fase(4.2, 'Baja despacio', 'excentrica')], { suelo: true, respira: 1.4, utileria: [colcha(-0.05, 2), { tipo: 'cuerda', puntos: ['manoI', 'pieI', 'manoD'], radio: 0.008 }], camara: { azimut: 68, elevacion: 14 }, poses: [0, 3] }),
  solo('postura-nino', 'yaiza', 6.4, postura, [fase(0, 'Empieza a cuatro apoyos', 'transicion'), fase(0.4, 'Lleva la cadera hacia los talones', 'excentrica'), fase(1.9, 'Alarga los brazos y respira', 'isometrica'), fase(4.2, 'Vuelve a cuatro apoyos', 'concentrica')], { respira: 1.6, utileria: [colcha(-0.05)], camara: { azimut: 68, elevacion: 14 }, poses: [0, 3] }),
  solo('cobra', 'airam', 5.8, cobra, [fase(0, 'Boca abajo, manos bajo los hombros', 'transicion'), fase(0.3, 'Sube el pecho sin despegar la cadera', 'concentrica'), fase(1.7, 'Mantén con los hombros lejos de las orejas', 'isometrica'), fase(3.5, 'Baja con control', 'excentrica')], { respira: 1.4, utileria: [colcha(-0.15)], camara: { azimut: 64, elevacion: 13 }, poses: [0, 2.5] }),
  pareja('estiramiento-pareja', 6, { cuadros: cA, suelo: true, respira: 1.4 }, { cuadros: cB, suelo: true, respira: 1.4 }, [
    fase(0, 'Sentados frente a frente, cogidos de las manos', 'transicion'), fase(0.3, 'Una persona se inclina y la otra acompaña sin tirar', 'excentrica'), fase(1.4, 'Mantened y hablad: ¿cómo lo notas?', 'isometrica'), fase(2.7, 'Cambiad de papel despacio', 'transicion'), fase(4.4, 'Mantened y respirad', 'isometrica'),
  ], { utileria: [{ tipo: 'colchoneta', en: [0, 0, 0], largo: 2.4, ancho: 1.3 }], camara: { azimut: 76, elevacion: 15 }, poses: [2.0, 5.0] }),
]
