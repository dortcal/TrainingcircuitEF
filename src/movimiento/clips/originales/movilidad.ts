import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import { CUATRO, DE_PIE, alterno, ang, ciclo, fase, fasesAlternas, k, manoSuelo, pisa, solo, tabla, zHombro } from '../base'
import { RAD, colcha, dos, enBanco, mano, mezcla } from './comun'

const PI2 = 2 * Math.PI

// ------------------------------------------------------------------ cadera

const detras = manoSuelo(0.2, -0.34, { gira: 150, codo: [0.5, 0, -1] })
const noventa: Postura = { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -10, gira: 14 }, tronco: [4, 0, 8], cabeza: [0], piernaI: ang([82, 48, 88], 92, 0), piernaD: ang([82, 46, -76], 92, -10), brazo: detras }
const centro: Postura = { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -22 }, tronco: [6], cabeza: [4], pierna: pisa(0.27, 0.42, { giro: 14, rodilla: [0.25, 1, 0.3] }), brazo: detras }

const PD = pisa(-0.075, 0.05, { giro: 6 })
const pue = (f: number, a: number, r: number, rod: number, tob = 0): Postura => ({ piernaD: PD, piernaI: ang([f, a, r], rod, tob), flexion: 7, apoyoEn: 'D', cabeza: [-2], brazo: { hombro: [2, 62, 0], codo: 12, prono: 90, mano: 'plana' } })
const puerta: Cuadro[] = [k(0, pue(2, 2, 0, 12, -14)), k(0.7, pue(86, 1, 0, 92)), k(1.5, pue(64, 52, 46, 94)), k(1.8, pue(62, 54, 48, 94)), k(2.4, pue(16, 26, 14, 50, -20))]

const hid = ciclo(2.6, 14, (x) => {
  const w = PI2 * x, s = Math.sin(w), c = Math.cos(w)
  return { ...CUATRO, piernaI: ang([74 + 26 * c, 34 - 17 * s, 6], 90, -20), piernaD: ang([80, 0, 0], 90, -52), pierna: undefined, pelvis: { x: -0.03, y: 0.418, z: 0, inclina: 80 } } as Postura
})

// ------------------------------------------------------------------ pared

const ZW = -0.118
const ang2 = (t: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: 0.785, z: 0, inclina: 0 }, pierna: pisa(0.1, 0.24, { giro: 5 }), cabeza: [2], ...dos(mano([mezcla(0.4, 0.27, t), mezcla(1.41, 1.63, t), ZW + 0.035], [0, 0, 1], [mezcla(0.05, 0.1, t), 1, 0], [1, -1, -0.3])) })
const pers = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.785 - 0.012 * t, z: 0.012 * t, inclina: 14 * t }, pierna: pisa(0.1, 0.24, { giro: 5 }), columna: [18 * t, 26 * t, 26 * t], cabeza: [mezcla(2, 34, Math.min(1, t * 1.6))],
  brazo: { hombro: [mezcla(2, 66, t), 7, 0], codo: 8, prono: 84 },
})
const ZT = 0.36
const tob = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0.02, y: mezcla(0.745, 0.64, t), z: mezcla(-0.12, 0.0, t), inclina: 6 }, tronco: [2], cabeza: [mezcla(4, 10, t)], piernaI: pisa(0.08, 0.2, { giro: 2, rodilla: [0.05, 0, 1] }), piernaD: pisa(-0.09, -0.36, { giro: 2, talon: mezcla(38, 58, t) }),
  ...dos(mano([0.17, mezcla(1.12, 1.06, t), ZT - 0.02], [0, 0, 1], [0.1, 1, 0], [0.6, -1, 0])),
})

// ------------------------------------------------------------------ columna

const lib = (t: number, b: Brazo): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, ladea: 90, gira: 0 }, tronco: [0, 0, -58 * t], cabeza: [0, 16, -34 * t], pierna: ang([88, 0, 0], 90, 0),
  brazoI: { hombro: [88 - 26 * t, 46 * t, 0], codo: 5, prono: 20, mano: 'plana' }, brazoD: b,
})
const libro: Cuadro[] = [k(0, lib(0, { hombro: [88, -4, 0], codo: 6, prono: 92, mano: 'plana' })), k(1.0, lib(0.5, { hombro: [66, 60, 0], codo: 12, prono: 60, mano: 'plana' })), k(1.8, lib(1, { hombro: [2, 92, 0], codo: 6, prono: 20, mano: 'plana' })), k(2.6, lib(1, { hombro: [0, 94, 0], codo: 6, prono: 20, mano: 'plana' })), k(3.5, lib(0.5, { hombro: [66, 60, 0], codo: 12, prono: 60, mano: 'plana' }))]

/** Pelvis hacia el techo; los talones suben y bajan por turnos. */
const perro = (I: number, D: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.755, z: -0.285, inclina: 136 }, tronco: [4], cabeza: [2], piernaI: pisa(0.11, -0.54, { giro: 2, talon: I }), piernaD: pisa(-0.11, -0.54, { giro: 2, talon: D }), brazo: manoSuelo(0.2, 0.25, { gira: 0, codo: [0.8, 0, -0.8] }),
})

const rueda = (a: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: -(a - 80) * RAD * 0.24, inclina: -a }, columna: [17, 17, 12], cabeza: [26], pierna: ang([124, 8, 0], 134, -10),
  ...dos(mano([0.1, -0.37 * Math.cos(124 * RAD) - 0.1, 0.37 * Math.sin(124 * RAD) + 0.045], [0, 0, -1], [-1, 0.1, 0], [1, 0.1, 0.2], 'pelvis', 'agarre')),
})

// ------------------------------------------------------------------ hombros y muñecas

const A0 = 0.478, A1 = 0.503
const esc = (t: number): Postura => { const a = mezcla(A0, A1, t); return { ...tabla(a), cabeza: [-8], hombros: [0, mezcla(-9, 11, t)], brazo: manoSuelo(0.17, zHombro(0.49) - 0.0, { gira: 4, codo: [0.75, 0, -1] }) } }

const munecas = ciclo(1.8, 14, (x) => {
  const w = PI2 * x, s = Math.sin(w), c = Math.cos(w), r = 40 * s * RAD
  const m = (g: number): Brazo => ({ en: [0.055 * s + g * 0.02 * Math.cos(r), 0.0 + 0.045 * Math.sin(w * 2) + g * 0.02 * Math.sin(r), 0.27 + 0.02 * c], rel: 'torax', palma: [-g * Math.cos(r), -g * Math.sin(r), 0], dedos: [0.2 * c, 0.5 + 0.2 * c, 0.75], codoHacia: [g, -0.55 + 0.45 * g * s, 0.1], mano: 'agarre' })
  return { ...DE_PIE, pierna: pisa(0.12, 0.05, { giro: 8 }), flexion: 6, cabeza: [10], brazo: undefined, brazoI: m(1), brazoD: m(-1) } as Postura
})

const kay = ciclo(2.8, 16, (x) => {
  const w = PI2 * x, s = Math.sin(w), c = Math.cos(w)
  // la pala baja por un lado, viaja hacia atrás y sale; las manos dibujan un ocho
  const m = (g: number): Brazo => ({ en: [g * 0.25, 0.0 - g * 0.15 * s, 0.33 - g * 0.07 * c * Math.sign(s || 1) * Math.abs(s)], rel: 'torax', palma: [0, -0.75, 0.66], dedos: [0, 0.6, 0.8], codoHacia: [g * 0.9, -0.8, -0.2], mano: 'agarre' })
  return { ...enBanco(4), tronco: [4, 3 * s, 34 * Math.sin(w - 0.7)], cabeza: [-4, 0, -20 * Math.sin(w - 0.7)], brazoI: m(1), brazoD: m(-1) } as Postura
})

// ------------------------------------------------------------------ aro

const RA = 0.36
const conAro = (y: number, z: number): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([RA, y, z], [-0.75, y < 1 ? 0.5 : -0.5, 0], [0, 0.15, 1], [1, y < 1 ? 0.4 : -0.6, -0.5], 'mundo', 'agarre'))
const pie = (fl: number, i: number): Postura => ({ pierna: pisa(0.1, 0.03, { giro: 8 }), flexion: fl, pelvis: { inclina: i }, tronco: [i * 0.2], cabeza: [-i * 0.4] })
const agacha: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.35, z: -0.2, inclina: 58 }, tronco: [12], cabeza: [-30], pierna: pisa(0.12, 0.05, { giro: 14, talon: 14 }) }
const sube: [number, Postura, number, number][] = [[0, agacha, 0.2, 0.06], [0.6, pie(46, 34), 0.52, 0.06], [1.1, pie(12, 6), 0.86, 0.04], [1.6, pie(5, 0), 1.24, 0.02], [2.15, pie(3, 0), 1.6, 0.04]]
const traje: [number, Postura, number, number][] = [...sube, [2.5, pie(3, 0), 1.62, 0.04], ...sube.slice(0, 4).reverse().map(([t, p, y, z]): [number, Postura, number, number] => [4.65 - t, p, y, z])]

export const MOVILIDAD_ORIGINAL: Clip[] = [
  solo('cadera-9090', 'yaiza', 4.4, alterno([k(0, centro), k(0.8, noventa), k(1.5, noventa)], 2.2), fasesAlternas([fase(0, 'Deja caer las dos rodillas hacia el mismo lado', 'excentrica'), fase(0.8, 'Dos ángulos de 90°: respira', 'isometrica'), fase(1.5, 'Vuelve por el centro sin mover los pies', 'concentrica')], 2.2), { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.1], largo: 1.7, ancho: 1.3 }], camara: { azimut: 32, elevacion: 20 }, poses: [0, 1.1] }),
  solo('angeles-pared', 'airam', 4, [k(0, ang2(0)), k(1.6, ang2(1)), k(2.0, ang2(1)), k(3.6, ang2(0))], [fase(0, 'Desliza los brazos hacia arriba pegados a la pared', 'concentrica'), fase(1.6, 'Crece sin arquear la espalda', 'isometrica'), fase(2, 'Baja dibujando una W', 'excentrica')], { utileria: [{ tipo: 'pared', en: [0, 0, ZW] }], camara: { azimut: 32, elevacion: 6 }, poses: [0, 1.8] }),
  solo('libro-abierto', 'yaiza', 4.6, libro, [fase(0, 'Abre el brazo de arriba como la tapa de un libro', 'concentrica'), fase(1.8, 'Sigue la mano con la mirada; rodillas juntas', 'isometrica'), fase(2.6, 'Cierra el libro', 'excentrica')], { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0.12, 0, 0.05], largo: 1.9, ancho: 1.2, giro: 90 }], camara: { azimut: 24, elevacion: 24 }, poses: [0, 2.2] }),
  solo('tobillo-pared', 'airam', 3, [k(0, tob(0)), k(1.1, tob(1)), k(1.5, tob(1)), k(2.6, tob(0))], [fase(0, 'Lleva la rodilla hacia la pared', 'excentrica'), fase(1.1, 'Toca sin levantar el talón', 'isometrica'), fase(1.5, 'Vuelve', 'concentrica')], { utileria: [{ tipo: 'pared', en: [0, 0, ZT], giro: 180 }], camara: { azimut: 104, elevacion: 7 }, poses: [0, 1.3] }),
  solo('olas-munecas', 'yaiza', 1.8, munecas, [fase(0, 'Dedos entrelazados: la ola pasa de una muñeca a la otra', 'ciclica')], { camara: { azimut: 26, elevacion: 8, zoom: 1.4, mira: [0, 1.05, 0.1] }, poses: [0.2, 0.9, 1.4] }),
  solo('abre-puerta', 'airam', 5.6, alterno(puerta, 2.8), fasesAlternas([fase(0, 'Sube la rodilla al frente', 'concentrica'), fase(0.7, 'Abre la puerta: rodilla hacia fuera', 'ciclica'), fase(1.8, 'Baja y cambia de pierna', 'excentrica')], 2.8), { camara: { azimut: 24, elevacion: 7 }, poses: [0.7, 1.7] }),
  solo('persiana', 'yaiza', 6, [k(0, pers(0)), k(2.4, pers(1)), k(3.1, pers(1)), k(5.4, pers(0))], [fase(0, 'Enrolla la espalda vértebra a vértebra', 'excentrica'), fase(2.4, 'Suelta la cabeza y los brazos', 'isometrica'), fase(3.1, 'Desenróllala: la cabeza llega la última', 'concentrica')], { utileria: [{ tipo: 'pared', en: [0, 0, ZW] }], camara: { azimut: 72, elevacion: 6 }, poses: [0, 1.4, 2.8] }),
  solo('perro-pedalea', 'airam', 2.4, alterno([k(0, perro(16, 52)), k(0.4, perro(16, 54))], 1.2), fasesAlternas([fase(0, 'Baja un talón mientras la otra rodilla se dobla', 'ciclica')], 1.2), { utileria: [colcha(0, 1.9)], camara: { azimut: 68, elevacion: 9 }, poses: [0.2, 1.4] }),
  solo('escapulas', 'yaiza', 3, [k(0, esc(0)), k(1, esc(1)), k(1.4, esc(1)), k(2.5, esc(0))], [fase(0, 'Empuja el suelo y separa los omóplatos', 'concentrica'), fase(1.4, 'Déjalos acercarse sin doblar los codos', 'excentrica')], { camara: { azimut: 58, elevacion: 13 }, poses: [0, 1.2] }),
  solo('hidrante', 'airam', 2.6, hid, [fase(0, 'Dibuja un círculo grande con la rodilla', 'ciclica')], { utileria: [colcha(0.05)], camara: { azimut: 48, elevacion: 13 }, poses: [0, 0.65, 1.95] }),
  solo('kayak', 'yaiza', 2.8, kay, [fase(0, 'Rema a un lado y a otro girando el tronco', 'ciclica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.6 }, { tipo: 'pica-manos', largo: 1.2, color: 'rojo' }], camara: { azimut: 22, elevacion: 8 }, poses: [0.7, 2.1] }),
  solo('mecedora', 'airam', 2.4, [k(0, rueda(38)), k(1.1, rueda(140)), k(1.3, rueda(140)), k(2.3, rueda(38))], [fase(0, 'Rueda hacia atrás hecho una bola', 'ciclica'), fase(1.2, 'Vuelve sin apoyar la cabeza', 'ciclica')], { suelo: true, utileria: [colcha(-0.2, 1.9)], camara: { azimut: 70, elevacion: 11 }, poses: [0, 1.2] }),
  solo('traje-aro', 'yaiza', 5, traje.map(([t, p, y, z]) => k(t, { ...p, ...conAro(y, z) })), [fase(0, 'Sube el aro alrededor del cuerpo sin tocarlo', 'concentrica'), fase(2.2, 'Estírate con el aro arriba', 'isometrica'), fase(2.5, 'Bájalo hasta los pies', 'excentrica')], {
    utileria: [{ tipo: 'aro', en: [0, 0.2, 0.06], diametro: RA * 2, color: 'amarillo', mueve: traje.map(([t, , y, z]) => ({ t, p: [0, y, z] as V3, eje: [0, 1, 0] as V3 })) }], camara: { azimut: 30, elevacion: 9 }, poses: [0.3, 1.2, 2.3],
  }),
]
