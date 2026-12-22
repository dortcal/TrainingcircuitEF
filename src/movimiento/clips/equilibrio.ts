import type { Clip, Cuadro } from '../clip'
import type { V3 } from '../mat'
import type { Brazo, BrazoAngulos, Postura } from '../postura'
import { COLGANDO, DE_PIE, RB, alterno, ang, conBalon, con, espera, fase, fasesAlternas, k, pareja, pisa, solo, suelta } from './base'
import { ESTILOS, type Trazado, porRecorrido } from './marcha'

type Paso = Trazado['pasos'][number]
const PD = pisa(-0.07, 0.05, { giro: 6 })
const abiertos: BrazoAngulos = { hombro: [4, 74, 0], codo: 10, prono: 92, mano: 'plana' }

// ------------------------------------------------------------------ a una pierna

const juntos: Postura = { ...DE_PIE, pierna: pisa(0.075, 0.05, { giro: 6 }), flexion: 4 }
const unaP: Postura = { piernaD: PD, piernaI: ang([82, 2, 0], 88, 4), flexion: 6, apoyoEn: 'D', cabeza: [-2], brazo: abiertos }
const sube: Postura = { piernaD: PD, piernaI: ang([40, 2, 0], 62, -8), flexion: 6, apoyoEn: 'D', brazo: { hombro: [6, 42, 0], codo: 12, prono: 86, mano: 'plana' } }
const una: Cuadro[] = [k(0, juntos), k(0.35, { ...sube, piernaI: ang([14, 2, 0], 30, -26), brazo: { ...COLGANDO, hombro: [6, 26, 0] } }), k(0.65, sube), k(1.05, unaP), k(1.9, con(unaP, { flexion: 8 })), k(2.6, unaP), k(3.05, { ...sube, piernaI: ang([16, 2, 0], 32, -26) })]

const pieArbol = ang([13.5, 54, 68], 106.4, -27)
const manosArriba = (s: number): Brazo => ({ en: [s * 0.012, 0.255, 0.015], rel: 'cabeza', palma: [-s, 0, 0], dedos: [0, 1, 0.05], codoHacia: [s, -0.2, -0.15], mano: 'plana' })
const manosPecho = (s: number): Brazo => ({ en: [s * 0.012, 0.02, 0.17], rel: 'torax', palma: [-s, 0, 0], dedos: [0, 1, 0.12], codoHacia: [s, -0.6, 0], mano: 'plana' })
const arb = (a: 'pecho' | 'arriba'): Postura => ({ piernaD: PD, piernaI: pieArbol, flexion: 3, apoyoEn: 'D', cabeza: [-2], brazoI: a === 'pecho' ? manosPecho(1) : manosArriba(1), brazoD: a === 'pecho' ? manosPecho(-1) : manosArriba(-1) })
const arbol: Cuadro[] = [
  k(0, juntos), k(0.55, { piernaD: PD, piernaI: ang([24, 26, 34], 66, -22), flexion: 5, apoyoEn: 'D', brazo: { hombro: [10, 38, 0], codo: 20, prono: 84, mano: 'plana' } }),
  k(1.1, arb('pecho')), k(1.5, arb('pecho')), k(2.3, arb('arriba')), k(3.6, arb('arriba')), k(4.2, arb('pecho')), k(4.7, { piernaD: PD, piernaI: ang([24, 26, 34], 66, -22), flexion: 5, apoyoEn: 'D', brazo: { hombro: [10, 38, 0], codo: 20, prono: 84, mano: 'plana' } }),
]

const avi = (i: number): Postura => ({ piernaD: PD, piernaI: ang([-4, 1, 0], 6 + 8 * (1 - i), -24), flexion: 10, apoyoEn: 'D', pelvis: { inclina: 72 * i }, tronco: [-2], cabeza: [-15 * i], brazo: { hombro: [2, 40 + 46 * i, 0], codo: 8, prono: 92, mano: 'plana' } })
const avion: Cuadro[] = [k(0, juntos), k(0.4, { ...avi(0.12), piernaI: ang([2, 1, 0], 20, -28) }), k(1.4, avi(1)), k(2.7, avi(1)), k(3.5, { ...avi(0.14), piernaI: ang([2, 1, 0], 18, -28) })]

// ------------------------------------------------------------------ estrella

const est = (x: number, z: number, o: Partial<Postura> = {}, tal = 34): Postura => ({ piernaD: pisa(-0.03, 0.03, { giro: 5 }), piernaI: pisa(x, z, { talon: tal, giro: 6, alza: 0.05 }), flexion: 50, apoyoEn: 'D', pelvis: { inclina: 20 }, tronco: [6], cabeza: [-18], brazo: { hombro: [16, 50, 0], codo: 24, prono: 88, mano: 'plana' }, ...o })
const centroE: Postura = { piernaD: pisa(-0.03, 0.03, { giro: 5 }), piernaI: ang([22, 4, 0], 44, -18), flexion: 9, apoyoEn: 'D', cabeza: [-6], brazo: { hombro: [8, 40, 0], codo: 18, prono: 86, mano: 'plana' } }
const DE = 4.8
const estrella: Cuadro[] = [
  k(0, centroE), k(0.62, est(0.06, 0.56, { pelvis: { inclina: 8 }, tronco: [2], flexion: 38 }, 4)), k(0.86, est(0.06, 0.56, { pelvis: { inclina: 8 }, tronco: [2], flexion: 38 }, 4)), k(1.5, centroE),
  k(2.12, est(0.62, 0.02)), k(2.36, est(0.62, 0.02)), k(3.0, centroE), k(3.62, est(0.1, -0.55, { pelvis: { inclina: 34 }, tronco: [8], cabeza: [-28] }, 60)), k(3.86, est(0.1, -0.55, { pelvis: { inclina: 34 }, tronco: [8], cabeza: [-28] }, 60)), k(4.5, centroE),
]

// ------------------------------------------------------------------ banco y línea

const brazosEq = (t: number): Pick<Postura, 'brazoI' | 'brazoD'> => {
  const s = 7 * Math.sin(t * 2.1)
  return { brazoI: { hombro: [2, 78 + s, 0], codo: 9, prono: 92, mano: 'plana' }, brazoD: { hombro: [2, 78 - s, 0], codo: 9, prono: 92, mano: 'plana' } }
}
const marchaLenta = (n: number, rp: number, largo: number, z0: number, suelo: number) => {
  const pasos: Paso[] = Array.from({ length: n + 4 }, (_, i): Paso => ({ t: (i - 1.4) * rp, lado: i % 2 ? 'D' : 'I', dura: rp * 1.34, x: i % 2 ? -0.006 : 0.006, z: z0 + (i - 1) * largo, giro: 1, talon0: -6, talon1: 38 }))
  const dur = n * rp
  return { dur, cuadros: porRecorrido({ ...ESTILOS.marcha, alto: 0.822, bote: 0.006, inclina: 2, giroTronco: 0 }, {
    dur, en: (t) => ({ x: 0, z: z0 + largo * (t / rp - 0.06), rumbo: 0 }), pasos,
  }, { abierto: true, huellas: 0.06, suelo, n: Math.round(dur * 7), extra: (t, p) => ({ ...p, pelvis: { ...p.pelvis, ladea: 0 }, tronco: [2, 2.2 * Math.sin(t * 2.1), 0], cabeza: [-4, 0, 0], ...brazosEq(t) }) }) }
}
const banco = marchaLenta(6, 0.68, 0.29, -0.86, 0.3)
const linea = marchaLenta(7, 0.68, 0.225, -0.8, 0)

// ------------------------------------------------------------------ salto con recepción

const DS = 3.4
const arranca: Postura = { apoyo: 'pies', piernaD: pisa(-0.07, -0.42, { giro: 5 }), piernaI: ang([24, 2, 0], 56, -14), flexion: 8, apoyoEn: 'D', brazo: { hombro: [4, 28, 0], codo: 22, prono: 82 } }
const carga: Postura = { ...arranca, flexion: 52, piernaI: ang([8, 2, 0], 70, -14), pelvis: { inclina: 26 }, tronco: [10], cabeza: [-26], brazo: { hombro: [-44, 14, 0], codo: 18, prono: 78 } }
const sale: Postura = { apoyo: 'libre', piernaD: pisa(-0.07, -0.42, { giro: 5, talon: 52 }), piernaI: ang([58, 2, 0], 66, -6), pelvis: { x: -0.04, y: 0.85, z: -0.18, inclina: 14 }, tronco: [4], cabeza: [-14], brazo: { hombro: [72, 22, 0], codo: 30, prono: 84, mano: 'plana' } }
const aire: Postura = { apoyo: 'libre', piernaD: ang([-8, 1, 0], 44, -26), piernaI: ang([46, 2, 0], 34, -4), pelvis: { x: 0, y: 0.93, z: 0.06, inclina: 12 }, tronco: [4], cabeza: [-14], brazo: { hombro: [40, 52, 0], codo: 20, prono: 88, mano: 'plana' } }
const llega: Postura = { apoyo: 'libre', piernaI: pisa(0.07, 0.42, { giro: 5, talon: 12 }), piernaD: ang([4, 2, 0], 46, -20), pelvis: { x: 0.05, y: 0.785, z: 0.28, inclina: 18 }, tronco: [6], cabeza: [-20], brazo: { hombro: [14, 66, 0], codo: 16, prono: 90, mano: 'plana' } }
const clava = (fl: number, inc: number): Postura => ({ piernaI: pisa(0.07, 0.42, { giro: 5 }), piernaD: ang([10, 3, 0], 58, -14), flexion: fl, apoyoEn: 'I', pelvis: { inclina: inc }, tronco: [inc * 0.3], cabeza: [-inc], brazo: { hombro: [10, 70, 0], codo: 14, prono: 90, mano: 'plana' } })
const salto: Cuadro[] = [k(0, arranca), k(0.3, arranca), k(0.72, carga), k(0.96, sale, true), k(1.12, aire, true), k(1.28, llega), k(1.52, clava(54, 26)), k(2.0, clava(38, 18)), k(2.9, clava(36, 17)), k(3.2, clava(20, 8))]

// ------------------------------------------------------------------ parejas

const SQ = 0.86
const en = (p: Postura, z: number, rumbo = 0): Postura => ({ ...p, sitio: { z, rumbo } })
const unaB = (lado: 'I' | 'D', b: Partial<Postura>): Postura => {
  const p: Postura = { piernaD: PD, piernaI: ang([44, 3, 0], 72, -4), flexion: 11, apoyoEn: 'D', pelvis: { inclina: 4 }, tronco: [4], cabeza: [-6] }
  if (lado === 'D') return { ...p, ...b }
  return { piernaI: { ...PD, pie: [0.07, 0.05] }, piernaD: ang([44, 3, 0], 72, -4), flexion: 11, apoyoEn: 'I', pelvis: { inclina: 4 }, tronco: [4], cabeza: [-6], ...b }
}
const TQ = 3.0
const hh = conBalon(-0.04, 0.22, 0, RB), hz = conBalon(-0.02, 0.38, 0, RB), rc = conBalon(-0.02, 0.33, 0, RB)
const eA = (b: Partial<Postura>) => unaB('D', b), eB = (b: Partial<Postura>) => unaB('I', b)
const pasa: Cuadro[] = [k(0, eA(hh)), k(0.3, eA(hz)), k(0.4, eA(suelta({}, 0.43))), k(0.9, eA(espera({}, 0.35))), k(1.78, eA(espera({}, 0.36))), k(1.94, eA(rc)), k(2.25, eA(hh)), k(2.7, eA(hh))]
const pasaB: Cuadro[] = [k(0, eB(espera({}, 0.35))), k(0.62, eB(espera({}, 0.36))), k(0.78, eB(rc)), k(1.1, eB(hh)), k(1.2, eB(hh)), k(1.46, eB(hz)), k(1.56, eB(suelta({}, 0.43))), k(2.1, eB(espera({}, 0.35)))]

const SA = 0.79
/** Avión por parejas: las manos se encuentran en el centro y dan estabilidad. */
const mano2 = (s: number, arriba: boolean, y: number, z: number): Brazo => ({ en: [s * 0.15, y + (arriba ? 0.022 : -0.022), z], palma: [0, arriba ? -1 : 1, 0], dedos: [0, 0.05, 1], codoHacia: [s, -0.6, -0.2], mano: 'plana' })
const av2 = (i: number, y: number, z: number, arriba: boolean): Postura => ({
  piernaD: PD, piernaI: ang([-2, 1, 0], 6 + 12 * (1 - i), -24), flexion: 10, apoyoEn: 'D', pelvis: { inclina: 62 * i + 4 }, tronco: [0], cabeza: [-26 * i], brazoI: mano2(1, arriba, y, z), brazoD: mano2(-1, arriba, y, z),
})
const p2 = (arriba: boolean): Cuadro[] => {
  const d: Postura = { ...juntos, piernaI: { ...PD, pie: [0.07, 0.05] }, piernaD: PD, pierna: undefined, brazo: undefined, brazoI: mano2(1, arriba, 1.0, SA * 0.62), brazoD: mano2(-1, arriba, 1.0, SA * 0.62) }
  return [k(0, d), k(0.4, { ...av2(0.12, 1.0, SA * 0.7, arriba), piernaI: ang([4, 1, 0], 22, -28) }), k(1.5, av2(1, 0.93, SA, arriba)), k(2.9, av2(1, 0.93, SA, arriba)), k(3.8, { ...av2(0.12, 1.0, SA * 0.7, arriba), piernaI: ang([4, 1, 0], 20, -28) })]
}

export const EQUILIBRIO: Clip[] = [
  solo('una-pierna', 'yaiza', 6.8, alterno(una, 3.4), fasesAlternas([fase(0, 'Pasa el peso a una pierna', 'transicion'), fase(0.65, 'Sube la rodilla y mantén la cadera nivelada', 'isometrica'), fase(2.65, 'Baja con control', 'excentrica')], 3.4), { camara: { azimut: 34, elevacion: 5 }, poses: [0.65, 1.6] }),
  solo('arbol', 'airam', 10.4, alterno(arbol, 5.2), fasesAlternas([fase(0, 'Pie contra la pantorrilla, nunca contra la rodilla', 'transicion'), fase(1.1, 'Junta las manos y busca un punto fijo', 'isometrica'), fase(1.6, 'Crece hacia arriba y respira', 'isometrica'), fase(3.7, 'Deshaz la postura despacio', 'excentrica')], 5.2), { camara: { azimut: 18, elevacion: 4 }, poses: [1.3, 3.0] }),
  solo('avion', 'yaiza', 8.2, alterno(avion, 4.1), fasesAlternas([fase(0, 'Bisagra desde la cadera, con la espalda larga', 'excentrica'), fase(1.4, 'Mantén tronco y pierna en línea', 'isometrica'), fase(2.75, 'Sube apretando el glúteo', 'concentrica')], 4.1), { camara: { azimut: 62, elevacion: 8 }, poses: [0.4, 2.0] }),
  solo('estrella', 'airam', DE, estrella, [fase(0, 'Alcanza delante con la punta del pie', 'excentrica'), fase(1.5, 'Alcanza al lado', 'excentrica'), fase(3.0, 'Alcanza detrás y vuelve al centro', 'excentrica')], {
    utileria: [{ tipo: 'cono', en: [0.06, 0, 0.92], color: 'amarillo' }, { tipo: 'cono', en: [0.92, 0, 0.05], color: 'rojo' }, { tipo: 'cono', en: [0.12, 0, -0.86], color: 'verde' }], camara: { azimut: 34, elevacion: 12 }, poses: [0.7, 2.2, 3.7],
  }),
  solo('banco-invertido', 'yaiza', banco.dur, banco.cuadros, [fase(0, 'Un pie delante del otro, brazos abiertos y mirada al frente', 'isometrica')], {
    corte: true, utileria: [{ tipo: 'banco', en: [0, 0, 0.02], giro: 90, largo: 2.7, invertido: true }, { tipo: 'colchoneta', en: [0.72, 0.03, 0], largo: 2.0, ancho: 0.9 }, { tipo: 'colchoneta', en: [-0.72, 0.03, 0], largo: 2.0, ancho: 0.9 }], camara: { azimut: 40, elevacion: 10 }, poses: [1.0, 2.2],
  }),
  solo('linea-talon-punta', 'airam', linea.dur, linea.cuadros, [fase(0, 'Apoya el talón justo delante de la punta del otro pie', 'isometrica')], {
    corte: true, utileria: [{ tipo: 'linea', de: [0, 0, -1.3], a: [0, 0, 1.3], color: 'blanco', ancho: 0.05 }], camara: { azimut: 38, elevacion: 9 }, poses: [1.0, 2.2],
  }),
  solo('salto-recepcion', 'yaiza', DS, salto, [fase(0, 'Equilibrio sobre un pie', 'isometrica'), fase(0.35, 'Carga y salta hacia delante', 'concentrica'), fase(1.25, 'Cae en el otro pie y amortigua', 'excentrica'), fase(1.9, 'Aguanta sin moverte', 'isometrica')], { corte: true, utileria: [{ tipo: 'linea', de: [-0.35, 0, 0.08], a: [0.35, 0, 0.08], color: 'blanco' }], camara: { azimut: 58, elevacion: 7 }, poses: [0.72, 1.12, 2.4] }),
  pareja('pase-una-pierna', TQ, { cuadros: pasa.map((c) => k(c.t, en(c.p, -SQ))) }, { cuadros: pasaB.map((c) => k(c.t, en(c.p, SQ, 180))) }, [
    fase(0, 'Pasa el balón sin apoyar el otro pie', 'concentrica'), fase(0.7, 'Recibe flexionando un poco la rodilla', 'excentrica'), fase(1.2, 'Devuelve el pase', 'concentrica'), fase(1.86, 'Recibe y estabiliza', 'excentrica'),
  ], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.34, en: 'libre', p: [0, 1.18, -SQ + 0.46] as V3 }, { t: 0.78, en: 'manos2' }, { t: 1.5, en: 'libre', p: [0, 1.18, SQ - 0.46] as V3 }, { t: 1.94, en: 'manos' }] }], camara: { azimut: 70, elevacion: 7 }, poses: [0.2, 0.8] }),
  pareja('avion-pareja', 4.4, { cuadros: p2(true).map((c) => k(c.t, en(c.p, -SA))) }, { cuadros: p2(false).map((c) => k(c.t, en(c.p, SA, 180))) }, [
    fase(0, 'Cogeos de las manos e inclinaos a la vez', 'excentrica'), fase(1.5, 'Mantened la postura ayudándoos', 'isometrica'), fase(3.0, 'Volved juntos al inicio', 'concentrica'),
  ], { camara: { azimut: 78, elevacion: 7 }, poses: [0.4, 2.2] }),
]
