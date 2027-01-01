import type { Clip, Cuadro } from '../../clip'
import type { Postura } from '../../postura'
import { ang, fase, k, manoSuelo, pareja, pisa, solo } from '../base'
import { RAD, colcha, dos, enTodos, mano, mezcla } from '../originales/comun'

/** Entrar, mantener y volver. */
const manten = (f: (t: number) => Postura, entra: number, sale: number, fin: number): Cuadro[] => [k(0, f(0)), k(entra, f(0.96)), k(sale, f(1)), k(fin, f(0.02))]

const paloma = (t: number): Postura => {
  const i = mezcla(46, 72, t)
  return {
    apoyo: 'libre', pelvis: { x: 0, y: 0.135, z: 0, inclina: i }, tronco: [mezcla(-8, 12, t)], cabeza: [mezcla(-16, 4, t)], piernaI: ang([i + 91, 42, 86], 96, 0), piernaD: ang([i - 77, 3, 0], 9, -48),
    ...dos(mano([0.2, 0.021, mezcla(0.46, 0.78, t)], [0, -1, 0], [0.05, 0, 1], [0.8, 0.1, -0.6])),
  }
}

const isqB = (t: number): Postura => { const i = mezcla(2, 44, t); return { apoyo: 'libre', pelvis: { x: 0, y: 0.8, z: -0.05 * t, inclina: i }, tronco: [4 * t], cabeza: [-4 * t], piernaD: pisa(-0.09, 0, { giro: 5 }), piernaI: ang([i + 50, 0, 0], 3, 2), ...dos(mano([0.13, mezcla(0.64, 0.5, t), mezcla(0.22, 0.42, t)], [0, -1, -0.1], [-0.1, -0.5, 0.9], [0.9, 0.4, -0.5])) } }

const noventa = { piernaI: ang([82, 48, 88], 92, 0), piernaD: ang([82, 46, -76], 92, -10) }
const sirena = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -6, gira: 8 }, tronco: [4, 40 * t, 4], cabeza: [0, 10 * t, 0], ...noventa, brazoI: manoSuelo(mezcla(0.34, 0.52, t), 0.02, { gira: 60, codo: [0.5, 0, -1] }),
  brazoD: { hombro: [mezcla(20, 20, t), mezcla(30, 158, t), 0], codo: mezcla(20, 14, t), prono: 60, mano: 'plana' },
})

const medio = (t: number): Postura => {
  const i = mezcla(6, 48, t), h = mezcla(0, 10, t)
  return {
    apoyo: 'libre', pelvis: { x: 0, y: 0.055 + 0.37 * Math.cos(h * RAD), z: -0.37 * Math.sin(h * RAD), inclina: i }, tronco: [4 * t], cabeza: [-6 * t], piernaD: ang([i + h, 0, 0], 90 + h, -46), piernaI: ang([i + 61.5, 0, 0], 3, 4),
    ...dos(mano([0.23, mezcla(0.42, 0.045, t), mezcla(0.16, 0.42, t)], [0, -0.4, -1], [0, -1, 0.3], [0.8, 0.1, -0.7])),
  }
}

const rana = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.27, z: mezcla(0.05, -0.1, t), inclina: 90 }, tronco: [0], cabeza: [-12], pierna: ang([mezcla(80, 102, t), 56, 0], mezcla(80, 102, t), 0),
  ...dos({ codoEn: [0.17, 0.052, 0.48], antebrazo: [-0.1, -0.02, 1], palma: [0, -1, 0], mano: 'plana' }),
})

const compas = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.725, 0.72, t), z: mezcla(0, -0.14, t), inclina: mezcla(2, 88, t) }, tronco: [12 * t], cabeza: [mezcla(0, 6, t)], pierna: pisa(0.47, 0.04, { giro: 10 }),
  ...dos(mano([mezcla(0.24, 0.13, t), mezcla(0.78, 0.03, t), mezcla(0.05, 0.36, t)], [mezcla(-1, 0, t), mezcla(-0.1, -1, t), 0], [0, mezcla(-1, 0, t), mezcla(0.3, 1, t)], [0.8, 0, -0.6])),
})

const torsion = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -4 }, tronco: [2, 0, 46 * t], cabeza: [0, 0, 24 * t], piernaD: ang([87.5, 2, 0], 3, 2), piernaI: pisa(-0.2, 0.36, { giro: 2, rodilla: [0.05, 1, 0.3] }),
  brazoI: manoSuelo(mezcla(0.3, 0.16, t), mezcla(-0.12, -0.26, t), { gira: 150, codo: [0.6, 0, -0.8] }), brazoD: mano([mezcla(-0.02, 0.14, t), mezcla(0.47, 0.42, t), mezcla(0.24, 0.24, t)], [-0.3, 0, -1], [0.9, 0.3, 0.1], [-0.5, -0.6, 0.7]),
})

const cachorro = (t: number): Postura => { const i = mezcla(84, 117, t); return { apoyo: 'libre', pelvis: { x: 0, y: 0.424, z: -0.01, inclina: i }, tronco: [-6 * t], cabeza: [mezcla(-10, 4, t)], pierna: ang([i, 2, 0], 90, -48), ...dos(mano([0.17, 0.021, mezcla(0.5, 0.86, t)], [0, -1, 0], [0, 0, 1], [0.9, 0.1, -0.4])) } }

const rezo = (t: number): Postura => {
  const i = mezcla(64, 97, t), h = mezcla(0, 14, t)
  return { apoyo: 'libre', pelvis: { x: 0, y: 0.055 + 0.37 * Math.cos(h * RAD), z: -0.37 * Math.sin(h * RAD), inclina: i }, tronco: [-4 * t], cabeza: [mezcla(-4, 8, t)], pierna: ang([i + h, 2, 0], 90 + h, -50), ...dos({ codoEn: [0.13, 0.345, 0.6], antebrazo: [-0.34, mezcla(1, 0.75, t), mezcla(0.1, -0.62, t)], palma: [-1, 0, 0], mano: 'plana' }) }
}

const triang = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: -0.09 * t, y: 0.72, z: -0.01, ladea: 34 * t }, tronco: [0, 32 * t, 0], cabeza: [0, 2 * t, -30 * t], piernaI: pisa(0.47, 0.03, { giro: mezcla(20, 55, t) }), piernaD: pisa(-0.47, 0.03, { giro: 8 }),
  brazoI: { hombro: [0, mezcla(88, 74, t), 0], codo: 6, prono: 90, mano: 'plana' }, brazoD: { hombro: [0, mezcla(88, 104, t), 0], codo: 6, prono: 90, mano: 'plana' },
})

const ZP = 0.64
const mastil = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.805, 0.775, t), z: mezcla(0.16, -0.06, t), inclina: mezcla(14, 74, t) }, tronco: [-2 * t], cabeza: [mezcla(-6, -4, t)], pierna: pisa(0.11, 0.06, { giro: 5, rodilla: [0.05, 0, 1] }),
  ...dos(mano([0.16, mezcla(1.25, 0.955, t), mezcla(0.89, 0.99, t)], [0, -1, mezcla(-0.25, 0.15, t)], [0.05, mezcla(-0.25, 0.1, t), 1], [0.8, -1, -0.1])),
})

const XB = 0.44
const bandera = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: mezcla(-0.02, -0.24, t), y: mezcla(0.815, 0.775, t), z: 0, ladea: mezcla(0, 8, t) }, tronco: [0, 34 * t, 0], cabeza: [0, 2 * t, 0], piernaI: pisa(0.11, 0.04, { giro: 4 }), piernaD: pisa(-0.07, 0.04, { giro: 4 }),
  brazoI: mano([XB - 0.02, 0.91, 0.02], [1, 0, 0.1], [0, 0.1, 1], [0, -1, -0.5], 'mundo', 'agarre'), brazoD: mano([XB - 0.02, 1.61, 0.02], [0.8, -0.5, 0], [0.4, 0.5, 0.75], [-0.6, 1, 0.5], 'mundo', 'agarre'),
})

const planta = (t: number): Postura => { const h = mezcla(0, 46, t); return { apoyo: 'libre', pelvis: { x: 0, y: 0.06 + 0.37 * Math.cos(h * RAD), z: 0.3 - 0.37 * Math.sin(h * RAD), inclina: mezcla(4, 2, t) }, cabeza: [2], pierna: pisa(0.09, -0.07, { giro: 0, talon: 76, rodilla: [0, -0.6, 1] }), ...dos(mano([0.12, mezcla(0.4, 0.36, t), mezcla(0.38, 0.24, t)], [0, -1, -0.1], [-0.1, -0.3, 1], [0.8, 0.1, -0.7])) } }

const psoas = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.79, 0.74, t), z: mezcla(0.04, 0.2, t), inclina: mezcla(8, 6, t) }, tronco: [-8], cabeza: [0], piernaI: pisa(0.09, 0.56, { giro: 2, y: 0.3 }), piernaD: pisa(-0.09, -0.22, { giro: 2, talon: mezcla(22, 46, t) }),
  ...dos(mano([0.13, 0.84, mezcla(0.34, 0.46, t)], [-0.3, -1, 0], [-0.9, 0.1, 0.4], [0.9, 0.1, -0.5])), brazoD: mano([-0.02, 0.86, mezcla(0.32, 0.44, t)], [0.2, -1, 0], [0.9, 0.1, 0.4], [-0.9, 0.1, -0.5]),
})

const F = (a: string, b: string, c: string, e: number, s: number) => [fase(0, a, 'excentrica'), fase(e, b, 'isometrica'), fase(s, c, 'concentrica')]

export const FLEXIBILIDAD_TERCERA: Clip[] = [
  solo('paloma', 'yaiza', 5.6, manten(paloma, 1.5, 3.8, 5), F('Alarga el pecho sobre la pierna de delante', 'Mantén con la cadera mirando al frente', 'Empuja con las manos y vuelve', 1.5, 3.8), { suelo: true, respira: 1.4, utileria: [colcha(0, 2.1)], camara: { azimut: 52, elevacion: 15 }, poses: [0, 2.6] }),
  solo('isquios-banco', 'airam', 5.4, manten(isqB, 1.4, 3.6, 4.8), F('Inclínate desde la cadera, con la espalda larga', 'Mantén con la punta del pie hacia arriba', 'Sube con la espalda larga', 1.4, 3.6), { respira: 1.4, utileria: [{ tipo: 'banco', en: [0, 0, 0.62], largo: 1.6 }], camara: { azimut: 74, elevacion: 8 }, poses: [0, 2.5] }),
  solo('sirena', 'yaiza', 5.6, manten(sirena, 1.6, 3.8, 5), F('Dibuja un arco por encima de la cabeza', 'Mantén con las dos piernas pesadas', 'Vuelve al centro', 1.6, 3.8), { suelo: true, respira: 1.4, utileria: [colcha(0.1, 1.9, 0, 90)], camara: { azimut: 14, elevacion: 12 }, poses: [0, 2.6] }),
  solo('medio-espagat', 'airam', 5.4, manten(medio, 1.4, 3.6, 4.8), F('Lleva el ombligo hacia el muslo', 'Mantén con el talón clavado y la punta arriba', 'Vuelve empujando el suelo', 1.4, 3.6), { respira: 1.4, utileria: [colcha(0.1)], camara: { azimut: 68, elevacion: 11 }, poses: [0, 2.5] }),
  solo('rana-aductores', 'yaiza', 5.4, manten(rana, 1.5, 3.7, 4.9), F('Lleva la cadera atrás, sin prisa', 'Mantén con la espalda plana', 'Adelántate para aflojar', 1.5, 3.7), { respira: 1.4, utileria: [colcha(0.05, 2, 0, 0)], camara: { azimut: 142, elevacion: 24 }, poses: [0, 2.5] }),
  solo('compas', 'airam', 6, manten(compas, 1.9, 4, 5.5), F('Baja el tronco entre las piernas', 'Mantén: las manos descansan en el suelo', 'Sube despacio, con las manos en los muslos', 1.9, 4), { respira: 1.4, camara: { azimut: 38, elevacion: 9 }, poses: [0, 2.9] }),
  solo('torsion-sentada', 'yaiza', 5.4, manten(torsion, 1.5, 3.7, 4.9), F('Crece y gira hacia la rodilla doblada', 'Mantén: cada vez que sueltes el aire, gira un poco más', 'Vuelve al frente', 1.5, 3.7), { suelo: true, respira: 1.4, utileria: [colcha(0.2)], camara: { azimut: 42, elevacion: 13 }, poses: [0, 2.6] }),
  solo('cachorro', 'airam', 5.4, manten(cachorro, 1.5, 3.7, 4.9), F('Camina con las manos hacia delante', 'Mantén la cadera encima de las rodillas', 'Vuelve caminando con las manos', 1.5, 3.7), { respira: 1.4, utileria: [colcha(0.2, 2)], camara: { azimut: 72, elevacion: 10 }, poses: [0, 2.5] }),
  solo('rezo-banco', 'yaiza', 5.4, manten(rezo, 1.5, 3.7, 4.9), F('Hunde el pecho entre los codos', 'Mantén con las manos hacia la nuca', 'Sube el pecho y descansa', 1.5, 3.7), { respira: 1.4, utileria: [{ tipo: 'banco', en: [0, 0, 0.62], largo: 1.6 }, colcha(-0.35, 1.3)], camara: { azimut: 66, elevacion: 11 }, poses: [0, 2.5] }),
  solo('triangulo', 'airam', 5.6, manten(triang, 1.5, 3.8, 5), F('Alárgate de lado, como entre dos paredes', 'Mantén los brazos en una sola línea', 'Sube tirando del brazo de arriba', 1.5, 3.8), { respira: 1.4, camara: { azimut: 8, elevacion: 6 }, poses: [0, 2.6] }),
  pareja('mastiles', 5.6, { cuadros: enTodos(manten(mastil, 1.5, 3.8, 5), -ZP), respira: 1.4 }, { cuadros: enTodos(manten(mastil, 1.5, 3.8, 5), ZP, 180), respira: 1.4 }, F('A la vez, lleven la cadera hacia atrás', 'Mantengan el pecho entre los brazos', 'Den un paso con la cadera y suban', 1.5, 3.8), { camara: { azimut: 78, elevacion: 8 }, poses: [0, 2.6] }),
  solo('bandera-espaldera', 'yaiza', 5.4, manten(bandera, 1.4, 3.6, 4.8), F('Aleja la cadera de la espaldera', 'Mantén el arco, de los pies a la mano', 'Acerca la cadera para volver', 1.4, 3.6), { respira: 1.4, utileria: [{ tipo: 'espaldera', en: [XB, 0, 0], giro: 270 }], camara: { azimut: 352, elevacion: 7 }, poses: [0, 2.5] }),
  solo('planta-pie', 'airam', 5.2, manten(planta, 1.5, 3.5, 4.7), F('Siéntate hacia los talones, poco a poco', 'Mantén con los dedos doblados', 'Sube la cadera despacio', 1.5, 3.5), { respira: 1.4, utileria: [colcha(0.1)], camara: { azimut: 76, elevacion: 9 }, poses: [0, 2.5] }),
  solo('psoas-banco', 'yaiza', 5.4, manten(psoas, 1.4, 3.6, 4.8), F('Lleva la cadera hacia delante', 'Mantén el tronco alto y el glúteo activo', 'Vuelve atrás', 1.4, 3.6), { respira: 1.4, utileria: [{ tipo: 'banco', en: [0, 0, 0.56], largo: 1.6 }], camara: { azimut: 74, elevacion: 8 }, poses: [0, 2.5] }),
]
