import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import { CUATRO, DE_PIE, alterno, ang, ciclo, fase, fasesAlternas, k, manoSuelo, pisa, solo } from '../base'
import { RAD, bD, colcha, dos, mano, mezcla, tendido } from '../originales/comun'

const PI2 = 2 * Math.PI
const de = (y: Partial<Postura> = {}): Postura => ({ ...DE_PIE, pierna: pisa(0.13, 0.05, { giro: 8 }), flexion: 6, cabeza: [-2], ...y })

// ------------------------------------------------------------------ cadera

const sol = (f: number): Postura => ({
  piernaD: pisa(-0.08, 0.04, { giro: 5 }), piernaI: ang([f, 0, 0], f > 20 ? 8 : 14, 4), apoyoEn: 'D', flexion: 6, pelvis: { inclina: f > 40 ? -4 : 0 }, tronco: [f * 0.12, 0, f * 0.14], cabeza: [f * 0.06],
  brazoD: { hombro: [mezcla(0, 82, f / 74), 4, 0], codo: 8, prono: 90, mano: 'plana' }, brazoI: { hombro: [mezcla(0, -16, f / 74), 26, 0], codo: 12, prono: 80 },
})
const soldado: Cuadro[] = [k(0, de({ brazo: { hombro: [0, 10, 0], codo: 12, prono: 80 } })), k(0.25, sol(4)), k(0.68, sol(76)), k(0.82, sol(74)), k(1.25, sol(4))]

const pasa = (x: number, y: number, piI: [number, number, number], piD: [number, number, number], i: number): Postura => ({
  apoyo: 'libre', pelvis: { x, y, z: -0.1, inclina: i }, tronco: [mezcla(0, 12, i / 60)], cabeza: [-i * 0.3], piernaI: pisa(piI[0], 0.04, { giro: 14, y: piI[1], talon: piI[2], rodilla: [0.5, 0, 1] }), piernaD: pisa(piD[0], 0.04, { giro: 14, y: piD[1], talon: piD[2], rodilla: [-0.5, 0, 1] }),
  ...dos(mano([0.06, 0.02, 0.24], [-0.9, 0, -0.4], [-0.2, 0.9, 0.3], [0.8, -1, 0], 'torax')),
})
const bajo: Cuadro[] = [
  k(0, pasa(-0.5, 0.76, [-0.36, 0, 0], [-0.64, 0, 0], 14)), k(0.5, pasa(-0.42, 0.62, [0.05, 0.05, 10], [-0.64, 0, 0], 38)), k(0.95, pasa(-0.18, 0.48, [0.34, 0, 0], [-0.62, 0, 0], 62)),
  k(1.4, pasa(0.14, 0.48, [0.38, 0, 0], [-0.58, 0, 16], 62)), k(1.85, pasa(0.42, 0.62, [0.4, 0, 0], [0.0, 0.05, 20], 38)), k(2.3, pasa(0.5, 0.76, [0.64, 0, 0], [0.36, 0, 0], 14)),
]

const ven = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.34, z: -0.13, inclina: 48 }, tronco: [mezcla(14, 6, t), 0, 62 * t], cabeza: [mezcla(-18, -6, t), 0, 34 * t], pierna: pisa(0.24, 0.06, { giro: 26, rodilla: [0.5, 0, 1] }),
  brazoD: bD(manoSuelo(0.1, 0.33, { gira: 10, codo: [0.7, 0, -0.5] })), brazoI: t < 0.3 ? manoSuelo(0.12, 0.33, { gira: 10, codo: [0.7, 0, -0.5] }) : { hombro: [mezcla(60, 8, t), mezcla(40, 98, t), 0], codo: 8, prono: 30, mano: 'plana' },
})

const PIC = (y: number, z: number): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([0.38, y, z], [0, -0.2, -1], [-0.15, -1, 0.2], [0.9, 0.1, -0.5], 'mundo', 'agarre'))
const pp = (pi: Postura['piernaI'], y: number, yp: number, i: number, x = -0.05, z = -0.04, zp = 0.3): Postura => ({ apoyo: 'libre', pelvis: { x, y, z, inclina: i }, tronco: [i * 0.3], cabeza: [mezcla(0, 12, i / 40)], piernaI: pi, piernaD: pisa(-0.09, 0.03, { giro: 6 }), ...PIC(yp, zp) })
const picaPaso: Cuadro[] = [
  k(0, pp(pisa(0.09, 0.03, { giro: 6 }), 0.81, 0.76, 2, 0, 0, 0.2)), k(0.6, pp(ang([104, 0, 0], 112, 0), 0.765, 0.5, 34)), k(0.95, pp(ang([100, 0, 0], 62, 4), 0.75, 0.42, 38)), k(1.35, pp(pisa(0.09, 0.44, { giro: 4 }), 0.72, 0.4, 36, -0.02, 0.1, 0.26)), k(1.65, pp(pisa(0.09, 0.44, { giro: 4 }), 0.72, 0.4, 36, -0.02, 0.1, 0.26)),
  k(2.05, pp(ang([100, 0, 0], 62, 4), 0.75, 0.42, 38)), k(2.4, pp(ang([104, 0, 0], 112, 0), 0.765, 0.5, 34)),
]

// ------------------------------------------------------------------ columna

const ola: Cuadro[] = (() => {
  const H = manoSuelo(0.18, 0.62, { gira: 2, codo: [0.5, 0, -1] }), h = (a: number) => ({ y: 0.055 + 0.37 * Math.cos(a * RAD), z: -0.37 * Math.sin(a * RAD) })
  const nino: Postura = { apoyo: 'libre', pelvis: { x: 0, ...h(58), inclina: 90 }, columna: [4, 2, 0], cabeza: [-18], pierna: ang([156, 4, 0], 148, -56), brazo: H }
  const redonda: Postura = { ...CUATRO, pelvis: { x: 0, ...h(12), inclina: 74 }, columna: [18, 20, 10], cabeza: [8], pierna: ang([86, 4, 0], 102, -54), brazo: H }
  const baja: Postura = { apoyo: 'libre', pelvis: { x: 0, ...h(-38), inclina: 84 }, columna: [-4, 2, 4], cabeza: [-6], pierna: ang([46, 4, 0], 52, -50), brazo: H }
  const media: Postura = { ...baja, pelvis: { x: 0, ...h(-59), inclina: 81 }, columna: [-8, -4, 0], pierna: ang([22, 4, 0], 31, -48) }
  const cobra: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.135, z: 0.33, inclina: 76 }, columna: [-16, -16, -12], cabeza: [-8], pierna: ang([-3, 4, 0], 5, -46), brazo: H }
  return [k(0, nino), k(0.9, redonda), k(1.5, baja), k(1.9, media), k(2.3, cobra), k(3.0, cobra), k(3.35, { ...media, columna: [0, 2, 2] }), k(3.75, { ...baja, columna: [6, 8, 6] }), k(4.3, redonda)]
})()

const esc = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: tendido(180 - 46 * t), tronco: [-4 * t, 0, 42 * t], cabeza: [0, 0, 20], piernaI: ang([0, 4, 0], 3, -44), piernaD: ang([mezcla(0, -20, t), mezcla(4, -6, t), 0], mezcla(3, 84, t), -20),
  brazo: { hombro: [0, 88, 0], codo: 6, prono: 170, mano: 'plana' },
})

const arco = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.2, 0.4, t), z: mezcla(-0.02, 0.02, t), inclina: mezcla(-36, -84, t), gira: -6 * t }, tronco: [-6 * t, 0, 30 * t], cabeza: [mezcla(4, -12, t), 0, 22 * t], pierna: pisa(0.15, 0.42, { giro: 6 }),
  brazoD: bD(manoSuelo(0.24, -0.38, { gira: 160, codo: [0.5, 0, -1] })), brazoI: t < 0.2 ? manoSuelo(0.24, -0.38, { gira: 160, codo: [0.5, 0, -1] }) : { hombro: [mezcla(50, 158, t), 12, 0], codo: 10, prono: 80, mano: 'plana' },
})

const flecha = (t: number, abre = 1): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.79, 0.735, abre), z: 0, gira: mezcla(0, 14, abre) }, tronco: [0, 0, mezcla(0, 22, abre) - 30 * t], cabeza: [0, 0, mezcla(0, 34, abre) + 28 * t], piernaI: pisa(mezcla(0.13, 0.36, abre), 0.1, { giro: mezcla(8, 48, abre) }), piernaD: pisa(mezcla(-0.13, -0.26, abre), -0.05, { giro: 10 }),
  brazoI: abre < 0.5 ? { hombro: [4, 12, 0], codo: 16, prono: 76 } : mano([mezcla(0.66, 0.7, t), 1.16, mezcla(0.2, 0.06, t)], [0.2, 0, 1], [0.3, 1, 0], [-0.1, -1, -0.4], 'mundo', 'agarre'),
  brazoD: abre < 0.5 ? bD({ hombro: [4, 12, 0], codo: 16, prono: 76 }) : mano([mezcla(0.42, -0.13, t), mezcla(1.16, 1.18, t), mezcla(0.3, 0.18, t)], [0, -0.2, -1], [1, 0, 0], [-1, 0.1, -0.3], 'mundo', 'agarre'),
})

// ------------------------------------------------------------------ cuello, hombros y tobillos

const mira = (g: number, c = 0): Postura => de({ cabeza: [c, 0, g], brazo: { hombro: [-4, 12, 0], codo: 12, prono: 100 } })
const codos = ciclo(2.4, 14, (x) => {
  const w = PI2 * x, v: V3 = [1, Math.sin(w) * 1.25, Math.cos(w) * 1.15]
  const b: Brazo = { en: [0.158, 0.088, 0.13], rel: 'torax', palma: [0, -0.8, -0.6], dedos: [-0.35, -0.2, -0.9], codoHacia: v, mano: 'plana' }
  return de({ brazo: undefined, hombros: [3 + 5 * Math.sin(w), 4 * Math.cos(w)], ...dos(b) })
})
const vaiven = (t: number): Postura => ({
  apoyo: 'libre', pelvis: t > 0 ? { x: 0, y: 0.82 + 0.066 * t, z: 0.02 + 0.055 * t, inclina: 2 } : { x: 0, y: 0.82 + 0.004 * t, z: 0.02 + 0.075 * t, inclina: 2 - 10 * t }, pierna: pisa(0.11, 0.05, { giro: 6, talon: t > 0 ? 40 * t : 16 * t }), cabeza: [-2],
  brazo: { hombro: [t > 0 ? 6 + 20 * t : 6 - 46 * t, 14, 0], codo: 12, prono: 86, mano: 'plana' },
})
const juntas = (l: 1 | -1, px: number, py: number): Brazo => mano([l * 0.055 + px * 0.5, py, 0.36 - 0.12 * Math.abs(px)], [-l, 0, 0.1], [0, 0.35, 1], [l * 0.8, -1, 0], 'torax', 'agarre')
const ocho = ciclo(2.4, 16, (x) => {
  const w = PI2 * x, px = 0.4 * Math.sin(w), py = -0.16 + 0.22 * Math.sin(2 * w)
  return de({ pierna: pisa(0.2, 0.04, { giro: 10 }), flexion: 18 + 6 * Math.cos(2 * w), equilibrio: [0.08 * Math.sin(w), 0.01], brazo: undefined, tronco: [4, 6 * Math.sin(w), 24 * Math.sin(w)], cabeza: [4, 0, 6 * Math.sin(w)], ...({ brazoI: juntas(1, px, py), brazoD: juntas(-1, px, py) }) })
})

const IV = 'concentrica' as const
export const MOVILIDAD_TERCERA: Clip[] = [
  solo('soldado', 'yaiza', 3, alterno(soldado, 1.5), fasesAlternas([fase(0, 'Sube la pierna estirada hacia la mano contraria', IV), fase(0.75, 'Bájala frenando, sin encorvarte', 'excentrica')], 1.5), { camara: { azimut: 60, elevacion: 7 }, poses: [0, 0.72] }),
  solo('ola-suelo', 'airam', 5, ola, [fase(0, 'Redondea la espalda y adelanta el cuerpo', 'transicion'), fase(1.5, 'Baja la cadera y abre el pecho', 'excentrica'), fase(3.1, 'Regresa vértebra a vértebra', IV)], { utileria: [colcha(0.05, 2.1)], camara: { azimut: 74, elevacion: 10 }, poses: [0, 0.9, 2.6] }),
  solo('escorpion', 'yaiza', 6.4, alterno([k(0, esc(0)), k(1.2, esc(1)), k(1.9, esc(1)), k(3.0, esc(0))], 3.2), fasesAlternas([fase(0, 'Cruza un pie por detrás, hacia la mano contraria', IV), fase(1.25, 'Respira con el pecho en el suelo', 'isometrica'), fase(1.9, 'Vuelve sin dejarte caer', 'excentrica')], 3.2), { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0], largo: 2.1, ancho: 1.4 }], camara: { azimut: 38, elevacion: 30 }, poses: [0, 1.5] }),
  solo('tunel-cuerda', 'airam', 5.2, [...bajo, k(2.6, bajo[5].p), ...bajo.slice(1, 5).reverse().map((c, i) => k([3.05, 3.5, 3.95, 4.4][i], c.p)), k(4.9, bajo[0].p)], [fase(0, 'Da un paso largo de lado y baja la cadera', 'excentrica'), fase(1.15, 'Pasa el peso al otro pie por debajo de la cuerda', 'transicion'), fase(1.7, 'Sube al otro lado', IV), fase(2.6, 'Vuelve por el mismo túnel', 'transicion')], { utileria: [{ tipo: 'cuerda', puntos: [[0, 1.152, -1.9], [0, 1.066, -1.3], [0, 1.012, -0.7], [0, 0.990, 0], [0, 1.012, 0.7], [0, 1.066, 1.3], [0, 1.152, 1.9]], radio: 0.013 }], camara: { azimut: 22, elevacion: 8 }, poses: [0, 1.15, 2.4] }),
  solo('puntas-talones', 'yaiza', 2.8, [k(0, vaiven(0)), k(0.5, vaiven(1)), k(0.8, vaiven(1)), k(1.4, vaiven(0)), k(1.9, vaiven(-1)), k(2.2, vaiven(-1))], [fase(0, 'Sube a las puntas', IV), fase(0.8, 'Baja con suavidad', 'excentrica'), fase(1.4, 'Levanta las punteras y quédate en los talones', IV)], { camara: { azimut: 74, elevacion: 5 }, poses: [0.65, 2.05] }),
  solo('mirada-lenta', 'airam', 7.2, [k(0, mira(0)), k(1.1, mira(62)), k(1.7, mira(62)), k(2.7, mira(0)), k(3.7, mira(-62)), k(4.3, mira(-62)), k(5.3, mira(0)), k(5.9, mira(0, 30)), k(6.3, mira(0, 30))], [fase(0, 'Mira por encima de un hombro, con la barbilla horizontal', IV), fase(2.7, 'Ahora por encima del otro', IV), fase(5.3, 'Barbilla hacia el pecho y al frente', 'excentrica')], { camara: { azimut: 14, elevacion: 4, zoom: 1.3, mira: [0, 1.1, 0] }, poses: [0, 1.4, 4.0] }),
  solo('cangrejo-arco', 'yaiza', 5, alterno([k(0, arco(0)), k(0.5, arco(0.5)), k(1.0, arco(1)), k(1.5, arco(1)), k(2.0, arco(0.5))], 2.5), fasesAlternas([fase(0, 'Sube la cadera y abre un brazo hacia atrás', IV), fase(1, 'Empuja el suelo con la otra mano', 'isometrica'), fase(1.5, 'Baja y cambia de brazo', 'excentrica')], 2.5), { camara: { azimut: 62, elevacion: 10 }, poses: [0, 1.25] }),
  solo('codos-circulos', 'airam', 2.4, codos, [fase(0, 'Dibuja círculos grandes con los codos', 'ciclica')], { camara: { azimut: 32, elevacion: 5, zoom: 1.25, mira: [0, 1.05, 0] }, poses: [0.6, 1.8] }),
  solo('ventana-sentadilla', 'yaiza', 5.6, alterno([k(0, ven(0)), k(0.45, ven(0.35)), k(1.1, ven(1)), k(1.7, ven(1)), k(2.3, ven(0.35))], 2.8), fasesAlternas([fase(0, 'Abre un brazo hacia el techo y síguelo con la mirada', IV), fase(1.1, 'Talones en el suelo y pecho abierto', 'isometrica'), fase(1.7, 'Cierra la ventana y cambia', 'excentrica')], 2.8), { camara: { azimut: 24, elevacion: 9 }, poses: [0, 1.4] }),
  solo('arquero', 'airam', 7.2, alterno([k(0, flecha(0, 0)), k(0.7, flecha(0)), k(1.6, flecha(1)), k(2.2, flecha(1)), k(2.45, flecha(0.25)), k(2.7, flecha(0))], 3.6), fasesAlternas([fase(0, 'Apunta con un brazo y coloca los pies', 'transicion'), fase(0.7, 'Tensa el arco: codo atrás y pecho abierto', IV), fase(1.6, 'Mantén la tensión', 'isometrica'), fase(2.2, 'Suelta la flecha y cambia de lado', 'transicion')], 3.6), { camara: { azimut: 12, elevacion: 6 }, poses: [0.7, 1.9] }),
  solo('pica-paso', 'yaiza', 6, alterno(picaPaso, 3), fasesAlternas([fase(0, 'Baja la pica y sube la rodilla por encima', IV), fase(1, 'Apoya el pie al otro lado, sin soltar', 'excentrica'), fase(1.65, 'Vuelve por el mismo camino', IV)], 3), { utileria: [{ tipo: 'pica-manos', largo: 1.2, color: 'amarillo' }], camara: { azimut: 52, elevacion: 8 }, poses: [0, 0.65, 1.5] }),
  solo('ochos-peto', 'airam', 2.4, ocho, [fase(0, 'Dibuja un ocho tumbado, de cadera a cadera', 'ciclica')], { utileria: [{ tipo: 'peto-manos', color: 'rojo' }], camara: { azimut: 26, elevacion: 6 }, poses: [0.6, 1.8] }),
]
