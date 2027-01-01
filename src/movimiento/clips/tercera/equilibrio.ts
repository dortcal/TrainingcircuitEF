import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { BOCA_ARRIBA, BRAZOS, DE_PIE, ang, fase, k, pareja, pisa, solo } from '../base'
import { ESTILOS as E, type Estilo, enCinta } from '../marcha'
import { colcha, dos, enTodos, mano, mezcla } from '../originales/comun'

const de = (fl = 5, y: Partial<Postura> = {}): Postura => ({ ...DE_PIE, pierna: pisa(0.12, 0.05, { giro: 8 }), flexion: fl, cabeza: [-2], ...y })
const ALAS: Brazo = { hombro: [6, 78, 0], codo: 10, prono: 90, mano: 'plana' }

// ------------------------------------------------------------------ parejas

const SE = 0.325
const est = (d: number, l = 0): Postura => ({ piernaI: pisa(0.07, 0.14, { giro: 6 }), piernaD: pisa(-0.07, -0.14, { giro: 14 }), flexion: 14 + 3 * Math.abs(d), pelvis: { inclina: 2 - 3 * d, ladea: l * 2 }, equilibrio: [0.02 * l, 0.03 - 0.03 * d], tronco: [-5 * d, 4 * l, 0], cabeza: [-2 + 3 * d, -2 * l, 0], brazo: { hombro: [10 + 10 * d, 28 + 8 * d, 0], codo: 22, prono: 88, mano: 'plana' } })
const toque = (xI: number, zI: number, xD: number, zD: number): Postura => ({ piernaI: pisa(0.11, 0.1, { giro: 6 }), piernaD: pisa(-0.11, -0.12, { giro: 10, talon: 8 }), flexion: 10, pelvis: { inclina: 5 }, tronco: [3], cabeza: [0], brazoI: mano([xI, 1.17, zI], [0, 0, 1], [0, 1, 0], [0.7, -1, 0]), brazoD: mano([xD, 1.17, zD], [0, 0, 1], [0, 1, 0], [-0.7, -1, 0]) })
const lejos = 0.27, cercaZ = 2 * SE - 0.125
const empuja: Cuadro[] = [k(0, toque(0.15, lejos, -0.15, lejos)), k(0.55, toque(0.15, cercaZ, -0.15, lejos)), k(0.75, toque(0.15, cercaZ + 0.02, -0.15, lejos)), k(1.25, toque(0.15, lejos, -0.15, lejos)), k(1.85, toque(0.15, lejos, -0.15, cercaZ)), k(2.05, toque(0.15, lejos, -0.15, cercaZ + 0.02)), k(2.55, toque(0.15, lejos, -0.15, lejos))]
const aguanta: Cuadro[] = [k(0, est(0)), k(0.55, est(0.1, -0.2)), k(0.78, est(1, -1)), k(1.25, est(0)), k(1.85, est(0.1, 0.2)), k(2.08, est(1, 1)), k(2.55, est(0))]

// ------------------------------------------------------------------ conos

const ZCO = 0.34, YB = 0.3
const TOMA: V3 = [0, -0.75, 0.35]
const enCono = (x: number, y: number, z: number): Brazo => mano([x, y, z], TOMA, [0, -0.35, 1], [-0.9, 0.1, -0.6], 'mundo', 'agarre')
const PA = pisa(0.02, 0.03, { giro: 4 })
const garza = (t: number, bd: Brazo): Postura => ({
  apoyo: 'libre', piernaI: PA, pelvis: { x: 0.045, y: mezcla(0.81, 0.69, t), z: mezcla(0.0, -0.13, t), inclina: mezcla(2, 76, t) }, tronco: [8 * t], cabeza: [mezcla(0, -18, t)], piernaD: ang([mezcla(4, 2, t), 2, 0], mezcla(34, 14, t), mezcla(-10, -20, t)),
  brazoD: bd, brazoI: { hombro: [mezcla(6, 20, t), mezcla(60, 78, t), 0], codo: 10, prono: 90, mano: 'plana' },
})
const llevaG: Brazo = enCono(-0.16, 1.0, 0.32)
const garzaC: Cuadro[] = [k(0, garza(0, { hombro: [6, 60, 0], codo: 10, prono: 90, mano: 'plana' })), k(1.1, garza(1, enCono(-0.1, 0.235, ZCO))), k(1.3, garza(1, enCono(-0.1, 0.235, ZCO))), k(2.3, garza(0, llevaG)), k(2.9, garza(0, llevaG)), k(3.9, garza(1, enCono(-0.1, 0.235, ZCO))), k(4.1, garza(1, enCono(-0.1, 0.235, ZCO)))]
const conoG: ClavePieza[] = [{ t: 0, p: [-0.1, 0, ZCO + 0.01], eje: [0, 1, 0] }, { t: 1.28, p: [-0.1, 0, ZCO + 0.01], eje: [0, 1, 0] }, { t: 1.32, p: [0, -0.235, 0.01], eje: [0, 1, 0], en: 'manoD' }, { t: 4.06, p: [0, -0.235, 0.01], eje: [0, 1, 0], en: 'manoD' }, { t: 4.1, p: [-0.1, 0, ZCO + 0.01], eje: [0, 1, 0] }]

// agacharse en el banco, con un pie delante del otro
const tan = (t: number, bd: Brazo): Postura => ({
  apoyo: 'libre', piernaI: pisa(0.03, 0.14, { y: YB, giro: 4, rodilla: [0.25, 0, 1] }), piernaD: pisa(-0.03, -0.2, { y: YB, giro: 8, talon: mezcla(8, 48, t), rodilla: [-0.25, 0, 1] }), pelvis: { x: 0, y: YB + mezcla(0.79, 0.4, t), z: mezcla(-0.03, -0.1, t), inclina: mezcla(2, 30, t) }, tronco: [6 * t], cabeza: [mezcla(4, -4, t)],
  brazoD: bd, brazoI: { hombro: [10, mezcla(74, 84, t), 0], codo: 10, prono: 90, mano: 'plana' },
})
const ZK = 0.46, tomaK = enCono(-0.02, YB + 0.215, ZK - 0.01), altoK = enCono(-0.16, YB + 1.0, 0.3)
const cornisa: Cuadro[] = [k(0, tan(0, { hombro: [10, 74, 0], codo: 10, prono: 90, mano: 'plana' })), k(1.2, tan(1, tomaK)), k(1.45, tan(1, tomaK)), k(2.5, tan(0, altoK)), k(3.1, tan(0, altoK)), k(4.2, tan(1, tomaK)), k(4.4, tan(1, tomaK))]
const conoK: ClavePieza[] = [{ t: 0, p: [-0.02, YB, ZK], eje: [0, 1, 0] }, { t: 1.43, p: [-0.02, YB, ZK], eje: [0, 1, 0] }, { t: 1.47, p: [0, -0.215, 0.01], eje: [0, 1, 0], en: 'manoD' }, { t: 4.36, p: [0, -0.215, 0.01], eje: [0, 1, 0], en: 'manoD' }, { t: 4.4, p: [-0.02, YB, ZK], eje: [0, 1, 0] }]

// helado: un cono boca abajo con un balón encima
const lentaE: Estilo = { ...E.marcha, paso: 0.56, delante: 0.18, detras: -0.18, bote: 0.004, giroTronco: 2, braceo: 12 }
const HX = -0.2, HY = 1.06, HZ = 0.36
const helado = enCinta(lentaE, { ciclos: 2, extra: (x) => ({ cabeza: [6, 0, -6], pelvis: { x: 0.012 * Math.cos(2 * Math.PI * x), y: 0.812, z: 0, inclina: 2 }, tronco: [0], brazo: undefined, brazoI: ALAS, brazoD: mano([HX - 0.045, HY, HZ], [1, 0, 0.1], [0.1, 0.1, 1], [-0.7, -1, -0.3], 'mundo', 'agarre') }) })

// ------------------------------------------------------------------ vela, giros y apoyos

const vela = (t: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: mezcla(0, -0.2, t), inclina: mezcla(-96, -166, t) }, columna: [mezcla(4, 0, t), mezcla(4, 8, t), mezcla(2, 18, t)], cabeza: [mezcla(6, 42, t)], pierna: ang([mezcla(110, 2, t), 2, 0], mezcla(110, 3, t), -24),
  ...(t < 0.3 ? { brazo: { hombro: [-6, 20, 0], codo: 6, prono: 150, mano: 'plana' } as Brazo } : dos(mano([0.115, 0.1, -0.1], [-0.3, 0.1, 1], [-0.5, -0.85, 0.1], [0.9, 0.4, -0.9], 'pelvis'))),
})
const velaC: Cuadro[] = [k(0, { ...BOCA_ARRIBA }), k(0.8, vela(0.05)), k(1.4, vela(0.55)), k(2.0, vela(1)), k(4.0, vela(1)), k(4.7, vela(0.55)), k(5.3, vela(0.05))]

const TB = 1.0, RB2 = 0.34
const rosa: [number, number][] = [[0, RB2], [0, 0], [-RB2, 0], [0, 0], [0, -RB2], [0, 0], [RB2, 0], [0, 0]]
const pataQ = (x: number, z: number, fl: number, tal: number, br = 1, y = 0): Postura => ({ sitio: { x, z }, piernaI: pisa(0.0, 0.05, { giro: 4, talon: tal, y }), piernaD: ang([34, 2, 0], 84, -6), apoyoEn: 'I', flexion: fl, pelvis: { inclina: fl * 0.35 }, tronco: [fl * 0.12], cabeza: [-4], brazo: { hombro: [14, 50 + 22 * br, 0], codo: 20, prono: 90, mano: 'plana' } })
const bruj: Cuadro[] = rosa.flatMap(([x, z], i): Cuadro[] => {
  const [nx, nz] = rosa[(i + 1) % rosa.length], t = i * TB
  return [k(t, pataQ(x, z, 18, 14)), k(t + 0.14, pataQ(x, z, 34, 0, 1.3)), k(t + 0.5, pataQ(x, z, 16, 0)), k(t + 0.68, pataQ(x, z, 30, 4, 0.2)), k(t + 0.8, pataQ(x, z, 6, 40, 1), true), k(t + 0.9, { ...pataQ((x + nx) / 2, (z + nz) / 2, 10, 0), apoyo: 'libre', pelvis: { x: 0, y: 0.875, z: 0, inclina: 6 }, piernaI: ang([16, 0, 4], 24, -24) }, true)]
})

const gue = (t: number, a: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.79, 0.57, t), z: mezcla(0.02, 0.08, t), inclina: 12 * t }, tronco: [-11 * t], cabeza: [mezcla(0, -8, a)], piernaI: pisa(0.09, mezcla(0.05, 0.46, t), { giro: 2 }), piernaD: pisa(-0.09, mezcla(0.05, -0.44, t), { giro: 2, talon: mezcla(0, 60, t) }),
  brazo: { hombro: [mezcla(4, 174, a), mezcla(10, 8, a) + 40 * Math.sin(Math.PI * a), 0], codo: 8, prono: 80, mano: 'plana' },
})
const guerr: Cuadro[] = [k(0, gue(0, 0)), k(0.7, gue(1, 0.15)), k(1.5, gue(1, 1)), k(3.0, { ...gue(1, 1), pelvis: { x: 0.012, y: 0.56, z: 0.08, inclina: 12 } }), k(3.7, gue(1, 0.2)), k(4.3, gue(0, 0))]

const gir = (r: number, o: Partial<Postura>): Postura => ({ sitio: { rumbo: r }, ...o })
const enPunta = (r: number, tal = 42): Cuadro['p'] => {
  // el pie de apoyo gira en su sitio
  return { sitio: { x: 0, z: 0, rumbo: r }, apoyo: 'libre', pelvis: { x: 0.0, y: 0.818 + tal * 0.0016, z: 0.02, inclina: 0 }, tronco: [0], cabeza: [-2], piernaI: pisa(0.0, 0.0, { giro: 0, talon: tal }), piernaD: ang([52, 24, 30], 104, -30), ...dos(mano([0.06, 0.0, 0.33], [0, 0, -1], [-1, 0, 0.05], [1, -0.1, 0.3], 'torax')) }
}
const piru: Cuadro[] = [
  k(0, gir(0, { ...de(5), brazo: COLG() })), k(0.5, gir(0, { piernaI: pisa(0.03, 0.0, { giro: 0 }), piernaD: pisa(-0.14, -0.28, { giro: 20, talon: 20 }), flexion: 30, pelvis: { inclina: 6 }, tronco: [0, 0, -16], brazoI: { hombro: [70, 10, 0], codo: 20, prono: 90, mano: 'plana' }, brazoD: { hombro: [10, 84, 0], codo: 12, prono: 90, mano: 'plana' } })),
  k(0.82, enPunta(40)), ...[110, 180, 250, 320].map((r, i) => k(0.98 + i * 0.16, enPunta(r))), k(1.64, enPunta(360, 26)),
  k(1.9, gir(360, { piernaI: pisa(0.06, 0.0, { giro: 0 }), piernaD: pisa(-0.16, 0.02, { giro: 12 }), flexion: 24, pelvis: { inclina: 8 }, brazo: { hombro: [30, 60, 0], codo: 16, prono: 90, mano: 'plana' } })), k(2.5, gir(360, { ...de(6), brazo: { hombro: [20, 50, 0], codo: 16, prono: 90, mano: 'plana' } })), k(3.0, gir(360, { ...de(5), brazo: COLG() })),
]
function COLG(): Brazo { return { hombro: [3, 12, 0], codo: 13, prono: 76 } }

const ZBA = 0.5
const cima: Cuadro[] = [
  k(0, de(5, { brazo: COLG() })), k(0.5, { apoyo: 'libre', pelvis: { x: 0.0, y: 0.8, z: 0.08, inclina: 8 }, cabeza: [6], piernaD: pisa(-0.1, 0.05, { giro: 6 }), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: { hombro: [20, 30, 0], codo: 30, prono: 86 } }),
  k(0.85, { apoyo: 'libre', pelvis: { x: 0.02, y: 0.88, z: 0.3, inclina: 20 }, cabeza: [0], piernaD: pisa(-0.1, 0.05, { giro: 6, talon: 50 }), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: { hombro: [30, 40, 0], codo: 24, prono: 88 } }),
  k(1.3, { apoyo: 'libre', pelvis: { x: 0.08, y: YB + 0.805, z: ZBA - 0.04, inclina: 2 }, cabeza: [-2], piernaD: ang([88, 2, 0], 92, 0), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: ALAS }), k(2.8, { apoyo: 'libre', pelvis: { x: 0.075, y: YB + 0.8, z: ZBA - 0.04, inclina: 2 }, cabeza: [-2], piernaD: ang([88, 2, 0], 92, 0), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: ALAS }),
  k(3.4, { apoyo: 'libre', pelvis: { x: 0.03, y: 0.9, z: 0.26, inclina: 16 }, cabeza: [6], piernaD: pisa(-0.1, 0.05, { giro: 6, talon: 46 }), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: { hombro: [26, 40, 0], codo: 24, prono: 88 } }),
  k(3.8, { apoyo: 'libre', pelvis: { x: 0.0, y: 0.795, z: 0.06, inclina: 6 }, cabeza: [4], piernaD: pisa(-0.1, 0.05, { giro: 6 }), piernaI: pisa(0.05, ZBA, { giro: 4, y: YB }), brazo: { hombro: [14, 24, 0], codo: 26, prono: 86 } }),
]

const PF = pisa(0.085, 0.42, { giro: 3 })
const cab = (y: number, z: number, i: number, D: Postura['piernaD'], b: Brazo = BRAZOS.caderas): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z, inclina: i }, tronco: [2], cabeza: [-i * 0.4], piernaI: PF, piernaD: D, brazo: b })
const caballero: Cuadro[] = [
  k(0, cab(0.425, 0, 2, pisa(-0.085, -0.37, { giro: 0, talon: 76, rodilla: [0, -0.4, 1] }))), k(0.35, cab(0.44, 0.05, 20, pisa(-0.085, -0.37, { giro: 0, talon: 76, rodilla: [0, -0.4, 1] }))), k(0.85, cab(0.64, 0.24, 24, pisa(-0.085, -0.37, { giro: 0, talon: 82, rodilla: [0, -0.3, 1] }))),
  k(1.35, { ...cab(0.805, 0.4, 4, ang([72, 0, 0], 88, 0)), pelvis: { x: 0.055, y: 0.805, z: 0.4, inclina: 2 } }), k(2.5, { ...cab(0.805, 0.4, 4, ang([86, 0, 0], 92, 0)), pelvis: { x: 0.05, y: 0.805, z: 0.4, inclina: 2 } }), k(3.1, cab(0.66, 0.24, 20, pisa(-0.085, -0.37, { giro: 0, talon: 82, rodilla: [0, -0.3, 1] }))), k(3.6, cab(0.46, 0.05, 14, pisa(-0.085, -0.37, { giro: 0, talon: 76, rodilla: [0, -0.4, 1] }))),
]

const ISO = 'isometrica' as const
export const EQUILIBRIO_TERCERA: Clip[] = [
  pareja('estatua-empujon', 2.9, { cuadros: enTodos(aguanta, SE, 180) }, { cuadros: enTodos(empuja, -SE) }, [fase(0, 'Un empujoncito suave en un hombro', 'transicion'), fase(0.7, 'La estatua cede un poco y vuelve a su sitio', ISO), fase(1.4, 'Ahora en el otro, sin avisar', 'transicion')], { camara: { azimut: 70, elevacion: 7 }, poses: [0.1, 0.78] }),
  solo('cono-cornisa', 'airam', 5.4, cornisa, [fase(0, 'Baja despacio, con un pie delante del otro', 'excentrica'), fase(1.45, 'Coge el cono y sube sin mirar al suelo', 'concentrica'), fase(3.1, 'Vuelve a dejarlo de pie', 'excentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, 0.1], giro: 90, largo: 2 }, { tipo: 'cono', en: [0, YB, ZK], alto: 0.22, color: 'naranja', mueve: conoK }, { tipo: 'colchoneta', en: [0.72, 0.03, 0.1], largo: 2.0, ancho: 0.9 }, { tipo: 'colchoneta', en: [-0.72, 0.03, 0.1], largo: 2.0, ancho: 0.9 }], camara: { azimut: 52, elevacion: 10 }, poses: [0, 1.3, 2.8] }),
  solo('garza-cono', 'yaiza', 5.2, garzaC, [fase(0, 'Inclínate desde la cadera: la pierna libre sube', 'excentrica'), fase(1.3, 'Recoge el cono y vuelve a subir', 'concentrica'), fase(2.9, 'Déjalo en el mismo sitio', 'excentrica')], { utileria: [{ tipo: 'cono', en: [-0.1, 0, ZCO], alto: 0.24, color: 'naranja', mueve: conoG }], camara: { azimut: 66, elevacion: 8 }, poses: [0, 1.2, 2.6] }),
  solo('vela', 'airam', 6, velaC, [fase(0, 'Lleva las rodillas al pecho', 'concentrica'), fase(1, 'Sube la cadera y sujétala con las manos', 'concentrica'), fase(2, 'Mantén: el peso en los hombros, no en el cuello', ISO), fase(4.1, 'Baja enrollando la espalda', 'excentrica')], { suelo: true, utileria: [colcha(-0.2, 2)], camara: { azimut: 74, elevacion: 9 }, poses: [0, 3] }),
  solo('brujula-pata', 'yaiza', TB * 8, bruj, [fase(0, 'Salta a un punto cardinal y congélate', ISO), fase(4, 'Siempre de vuelta al centro', ISO)], { camara: { azimut: 32, elevacion: 13 }, poses: [0.4, 1.4] }),
  solo('guerrero', 'airam', 5, guerr, [fase(0, 'Da un paso largo y baja la cadera', 'excentrica'), fase(0.8, 'Sube los brazos sin arquear la espalda', 'concentrica'), fase(1.5, 'Mantén con la mirada fija', ISO), fase(3.1, 'Baja los brazos y junta los pies', 'transicion')], { camara: { azimut: 66, elevacion: 7 }, poses: [0, 2.2] }),
  solo('pirueta', 'yaiza', 3.4, piru, [fase(0, 'Prepara: flexiona y abre un brazo', 'excentrica'), fase(0.55, 'Cierra los brazos y gira sobre la punta', 'concentrica'), fase(1.65, 'Aterriza y quédate inmóvil', ISO)], { corte: true, camara: { azimut: 24, elevacion: 6 }, poses: [0.5, 0.82, 1.95] }),
  solo('cima-banco', 'airam', 4.4, cima, [fase(0, 'Apoya el pie entero en el banco', 'transicion'), fase(0.55, 'Empuja y sube la otra rodilla', 'concentrica'), fase(1.3, 'Conquista la cima: tres segundos inmóvil', ISO), fase(2.8, 'Baja con el mismo control', 'excentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, ZBA], largo: 1.6 }], camara: { azimut: 62, elevacion: 8 }, poses: [0.45, 2] }),
  solo('caballero', 'yaiza', 4.1, caballero, [fase(0, 'Una rodilla en el suelo y el tronco alto', ISO), fase(0.35, 'Empuja con el pie de delante', 'concentrica'), fase(1.35, 'Aguanta sobre una pierna', ISO), fase(2.5, 'Baja hasta rozar el suelo con la rodilla', 'excentrica')], { utileria: [colcha(0.05, 1.5)], camara: { azimut: 68, elevacion: 8 }, poses: [0, 1.8] }),
  solo('helado', 'airam', helado.dur, helado.cuadros, [fase(0, 'Camina suave: la mano va quieta aunque el cuerpo avance', 'ciclica')], { cinta: helado.cinta, utileria: [{ tipo: 'cono', en: [HX, HY + 0.11, HZ + 0.03], alto: 0.26, color: 'naranja', mueve: [{ t: 0, p: [HX + 0.01, HY + 0.13, HZ + 0.03], eje: [0, -1, 0] }, { t: helado.dur * 0.9, p: [HX + 0.01, HY + 0.13, HZ + 0.03], eje: [0, -1, 0] }] }, { tipo: 'balon', radio: 0.095, color: 'verde', vida: [{ t: 0, en: 'suelo', p: [HX + 0.01, HY + 0.19, HZ + 0.03] }] }], camara: { azimut: 32, elevacion: 7 }, poses: [0, 0.56] }),
]
