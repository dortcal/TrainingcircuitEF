import type { Clip, Cuadro } from '../../clip'
import type { Brazo, Postura } from '../../postura'
import { BOCA_ARRIBA, CUATRO, DE_PIE, alterno, ang, fase, fasesAlternas, k, manoSuelo, pisa, solo } from '../base'
import { RAD, colcha, dos, enBanco, mano, mezcla, talones, tendido } from './comun'

const de = (y: Partial<Postura> = {}): Postura => ({ ...DE_PIE, pierna: pisa(0.12, 0.05, { giro: 8 }), flexion: 6, cabeza: [-2], ...y })
/** Tres cuadros: entrar, mantener y volver. */
const manten = (f: (t: number) => Postura, entra: number, sale: number, fin: number): Cuadro[] => [k(0, f(0)), k(entra, f(0.96)), k(sale, f(1)), k(fin, f(0.02))]

const aductor = (t: number): Postura => {
  const h = 34 * t * RAD, i = 80 - 4 * t
  return {
    apoyo: 'libre', pelvis: { x: -0.01, y: 0.055 + 0.37 * Math.cos(h), z: -0.37 * Math.sin(h), inclina: i }, tronco: [6 * t], cabeza: [-14],
    piernaI: ang([i + 34 * t, 0, 0], 90 + 34 * t, -52), piernaD: pisa(-0.7, 0.03, { giro: 6, rodilla: [0, 0.4, 1] }), brazo: manoSuelo(0.16, 0.44, { codo: [0.5, 0, -1] }),
  }
}

const giroT = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: tendido(66 * t), tronco: [0, 0, -56 * t], cabeza: [6, 0, -28 * t],
  piernaI: ang([88, 4 * t, 0], 92, -6), piernaD: ang([88, -6 * t, 0], 92, -6),
  brazoI: { hombro: [2 + 80 * t, 86 - 14 * t, 0], codo: 6, prono: 20, mano: 'plana' }, brazoD: { hombro: [2 - 86 * t, 86 - 20 * t, 0], codo: 6, prono: 20, mano: 'plana' },
})

const ZE = 0.72
const dorsal = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.79, 0.735, t), z: mezcla(0.13, -0.17, t), inclina: mezcla(16, 78, t) }, tronco: [2], cabeza: [mezcla(-8, 2, t)],
  pierna: pisa(0.13, 0.08, { giro: 6 }), brazo: mano([0.17, 1.05, ZE - 0.055], [0, -0.55, 0.83], [0, 0.83, 0.55], [0.6, -1, 0], 'mundo', 'agarre'),
})

const cruza = (t: number): Postura => de({
  brazo: undefined, tronco: [0, 0, 2],
  brazoD: mano([mezcla(0.16, 0.27, t), mezcla(-0.02, 0.03, t), mezcla(0.34, 0.22, t)], [0.1, 0, -1], [1, 0, -0.05], [-0.4, -0.6, 0.8], 'torax'),
  brazoI: mano([mezcla(0.1, 0.07, t), 0.04, mezcla(0.3, 0.215, t)], [0, 0.05, -1], [-0.35, 0.95, 0], [1, -1, 0.2], 'torax', 'agarre'),
})

const ante = (t: number): Postura => {
  const h = 15 * t * RAD
  return { ...CUATRO, pelvis: { x: 0, y: 0.055 + 0.366 * Math.cos(h), z: -0.366 * Math.sin(h), inclina: 80 }, pierna: ang([80 + 15 * t, 0, 0], 90 + 15 * t, -52), cabeza: [-4], brazo: manoSuelo(0.16, 0.33, { gira: 176, codo: [0.8, 0, 0.5] }) }
}

const cuello = (t: number): Postura => ({ ...enBanco(2), tronco: [1, -2 * t, 0], cabeza: [2, -32 * t, 0], brazoI: mano([0.25, 0.33, -0.36], [0, -1, 0], [0.2, 0, 1], [0.6, 0, -1]), brazoD: mano([-0.13, 0.5, -0.03], [0, -1, 0.1], [0.1, -0.1, 1], [-1, -0.2, -0.6]), hombros: [-3 * t] })

const abraza = (f: number, cab = 6): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, columna: [Math.max(0, f - 118) * 0.35, 3, 2], cabeza: [cab], pierna: ang([f, 7, 0], 135, -6),
  ...dos(mano([0.095, -0.37 * Math.cos(f * RAD) - 0.11, 0.37 * Math.sin(f * RAD) + 0.045], [0, 0, -1], [-1, 0.1, 0], [1, -0.1, 0.1], 'pelvis', 'agarre')),
})

const platano = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90, gira: 0 }, tronco: [0, 32 * t, 0], cabeza: [4, 6 * t, 0], piernaI: ang([0, 4 + 20 * t, 0], 3, -14), piernaD: ang([mezcla(0, 5, t), 4 - 19 * t, 0], 3, -14),
  brazo: { hombro: [168, 16, 0], codo: 8, prono: 60, mano: 'plana' },
})

const heels = (t: number): Postura => {
  const u = mezcla(0.55, 1.02, t)
  return { ...talones(u, mezcla(12, -5, t)), tronco: [-2 * t], cabeza: [-2], ...dos(mano([0.115, mezcla(0.32, 0.225, t), mezcla(-0.08, -0.13, t)], [0, -1, -0.1], [-0.1, -0.35, 1], [0.8, 0.1, -0.7])) }
}

const paredP = (t: number): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, cabeza: [6], pierna: ang([87, 5 + 36 * t, 4], 3, 6), brazo: { hombro: [-6, 40, 0], codo: 6, prono: 10, mano: 'plana' } })

const peto = (t: number): Postura => de({
  brazo: undefined, cabeza: [3],
  brazoI: mano([0.06, mezcla(0.17, 0.1, t), -0.135], [0, 0, 1], [-0.15, -1, 0], [0.7, 1, 0.2], 'torax', 'agarre'), brazoD: mano([-0.03, mezcla(-0.17, -0.22, t), -0.15], [0, 0, -1], [0.45, 0.9, 0], [-1, -0.6, -0.3], 'torax', 'agarre'),
})
const llevaP: Postura = de({ brazo: undefined, brazoI: { hombro: [150, 20, -10], codo: 80, prono: 100, mano: 'agarre' }, brazoD: { hombro: [-26, 20, 0], codo: 40, prono: 120, mano: 'agarre' } })
const caidos: Brazo = { hombro: [3, 9, 0], codo: 13, prono: 76, mano: 'agarre' }

export const FLEXIBILIDAD_ORIGINAL: Clip[] = [
  solo('aductor-lateral', 'yaiza', 5.4, manten(aductor, 1.4, 3.6, 4.8), [fase(0, 'Lleva la cadera hacia el talón, con la pierna estirada a un lado', 'excentrica'), fase(1.4, 'Mantén con la espalda larga y respira', 'isometrica'), fase(3.6, 'Vuelve despacio', 'concentrica')], { respira: 1.4, utileria: [colcha(0.05, 1.9, -0.2, 90)], camara: { azimut: 322, elevacion: 14 }, poses: [0, 2.5] }),
  solo('giro-tumbado', 'airam', 10.4, alterno(manten(giroT, 1.5, 3.7, 4.9), 5.2), fasesAlternas([fase(0, 'Deja caer las rodillas juntas hacia un lado', 'excentrica'), fase(1.5, 'Mantén con los hombros en el suelo', 'isometrica'), fase(3.7, 'Vuelve al centro', 'concentrica')], 5.2), { suelo: true, respira: 1.4, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.25], largo: 1.9, ancho: 1.2 }], camara: { azimut: 36, elevacion: 26 }, poses: [0, 2.6] }),
  solo('dorsal-espaldera', 'yaiza', 5.4, manten(dorsal, 1.4, 3.6, 4.8), [fase(0, 'Lleva la cadera atrás sin soltar la barra', 'excentrica'), fase(1.4, 'Aleja la cadera de las manos y respira', 'isometrica'), fase(3.6, 'Acércate para volver', 'concentrica')], { respira: 1.4, utileria: [{ tipo: 'espaldera', en: [0, 0, ZE], giro: 180 }], camara: { azimut: 112, elevacion: 7 }, poses: [0, 2.5] }),
  solo('hombro-cruzado', 'airam', 9.6, alterno(manten(cruza, 1.2, 3.4, 4.5), 4.8), fasesAlternas([fase(0, 'Cruza el brazo por delante del pecho', 'transicion'), fase(1.2, 'Acompaña desde el brazo, no desde el codo', 'isometrica'), fase(3.4, 'Suelta y cambia', 'transicion')], 4.8), { respira: 1.4, camara: { azimut: 340, elevacion: 5, zoom: 1.25, mira: [0, 1.05, 0] }, poses: [0, 2.4] }),
  solo('antebrazo-suelo', 'yaiza', 4.8, manten(ante, 1.2, 3.2, 4.3), [fase(0, 'Dedos hacia las rodillas: lleva el peso atrás', 'excentrica'), fase(1.2, 'Mantén sin despegar las palmas', 'isometrica'), fase(3.2, 'Vuelve y descarga', 'concentrica')], { respira: 1.4, utileria: [colcha(0.1)], camara: { azimut: 62, elevacion: 12 }, poses: [0, 2.2] }),
  solo('cuello-lateral', 'airam', 9.6, alterno(manten(cuello, 1.3, 3.4, 4.5), 4.8), fasesAlternas([fase(0, 'Acerca la oreja al hombro sin subirlo', 'excentrica'), fase(1.3, 'La mano en el banco sujeta el hombro contrario', 'isometrica'), fase(3.4, 'Vuelve al centro muy despacio', 'concentrica')], 4.8), { respira: 1.4, utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.6 }], camara: { azimut: 20, elevacion: 5 }, poses: [0, 2.4] }),
  solo('rodillas-pecho', 'yaiza', 6, [k(0, BOCA_ARRIBA), k(1.2, abraza(112)), k(2.0, abraza(130)), k(4.1, abraza(132)), k(4.9, abraza(112)), k(5.7, BOCA_ARRIBA)], [fase(0, 'Sube las rodillas y abrázalas', 'transicion'), fase(1.3, 'Acércalas al pecho', 'excentrica'), fase(2, 'Mantén: la zona lumbar se apoya entera', 'isometrica'), fase(4.2, 'Suelta y apoya los pies', 'transicion')], { suelo: true, respira: 1.4, utileria: [colcha(-0.1)], camara: { azimut: 66, elevacion: 15 }, poses: [0, 3] }),
  solo('platano', 'airam', 10.4, alterno(manten(platano, 1.5, 3.7, 4.9), 5.2), fasesAlternas([fase(0, 'Lleva manos y pies hacia el mismo lado', 'excentrica'), fase(1.5, 'Mantén la forma de plátano y respira', 'isometrica'), fase(3.7, 'Vuelve a la línea recta', 'concentrica')], 5.2), { suelo: true, respira: 1.6, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.05], largo: 2.2, ancho: 1.1 }], camara: { azimut: 26, elevacion: 42 }, poses: [0, 2.6] }),
  solo('sentado-talones', 'yaiza', 5.2, manten(heels, 1.4, 3.5, 4.6), [fase(0, 'Siéntate despacio hacia los talones', 'excentrica'), fase(1.4, 'Mantén con el empeine apoyado', 'isometrica'), fase(3.5, 'Sube apoyándote en los muslos', 'concentrica')], { respira: 1.4, utileria: [colcha(-0.1)], camara: { azimut: 66, elevacion: 11 }, poses: [0, 2.4] }),
  solo('piernas-pared', 'airam', 6, manten(paredP, 1.8, 4.2, 5.5), [fase(0, 'Deja que las piernas se abran por su peso', 'excentrica'), fase(1.8, 'Mantén sin empujar y respira', 'isometrica'), fase(4.2, 'Ciérralas despacio', 'concentrica')], { suelo: true, respira: 1.6, utileria: [{ tipo: 'pared', en: [0, 0, 0.15], giro: 180 }, colcha(-0.5, 1.3)], camara: { azimut: 140, elevacion: 22 }, poses: [0, 3] }),
  solo('peto-espalda', 'yaiza', 11.2, alterno([k(0, de({ brazo: caidos })), k(0.8, llevaP), k(1.5, peto(0)), k(2.4, peto(1)), k(4.0, peto(1)), k(4.8, llevaP)], 5.6), fasesAlternas([fase(0, 'Una mano baja por la nuca y la otra sube por la espalda', 'transicion'), fase(1.5, 'Tira muy suave del peto hacia abajo', 'excentrica'), fase(2.4, 'Mantén sin arquear la espalda', 'isometrica'), fase(4.1, 'Suelta y cambia', 'transicion')], 5.6), { respira: 1.4, utileria: [{ tipo: 'peto-manos', color: 'rojo' }], camara: { azimut: 200, elevacion: 6 }, poses: [1.6, 3.2] }),
]
