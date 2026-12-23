import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { BRAZOS, COLGANDO, DE_PIE, RB, alterno, ang, ciclo, conBalon, espejo, espera, fase, fasesAlternas, k, manoComba, pareja, paseA, pisa, solo, suelta } from '../base'
import { type Bote, aSaltos } from '../marcha'
import { bD, dos, en, enTodos, mano, mezcla } from './comun'

const PI2 = 2 * Math.PI
const junto = (fl = 5): Postura => ({ ...DE_PIE, pierna: pisa(0.12, 0.05, { giro: 8 }), flexion: fl })

// ------------------------------------------------------------------ comba cruzada

/** Una vuelta con los brazos abiertos y otra con los brazos cruzados. */
const cruz = (t: number): Pick<Postura, 'brazoI' | 'brazoD'> => {
  const c = 0.5 - 0.5 * Math.cos(PI2 * (t - 0.36)), q = c * c * (3 - 2 * c)
  const a = manoComba(0.28 + 2 * t).brazoI as Extract<Brazo, { en: V3 }>
  const m = (s: number): Brazo => ({ en: [s * mezcla(a.en[0], -0.13, q), mezcla(a.en[1], a.en[1] + 0.02, q), mezcla(a.en[2], a.en[2] + (s > 0 ? 0.12 : 0.05), q)], rel: 'pelvis', palma: [-s * mezcla(0.55, 0.1, q), mezcla(-0.1, -0.7, q), mezcla(0.8, -0.3, q)], dedos: [s * mezcla(0.8, -0.9, q), 0.05, mezcla(0.55, 0.5, q)], codoHacia: [s * mezcla(0.35, 0.9, q), -0.3, -1], mano: 'agarre' })
  return { brazoI: m(1), brazoD: m(-1) }
}
const salto = (d: number): Cuadro[] => [
  k(d, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 30 }), flexion: 10, cabeza: [-3], ...cruz(d) }), k(d + 0.1, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 13 }), flexion: 27, pelvis: { inclina: 5 }, cabeza: [-4], ...cruz(d + 0.1) }),
  k(d + 0.235, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 36 }), flexion: 8, cabeza: [-3], ...cruz(d + 0.235) }, true), k(d + 0.367, { apoyo: 'libre', pelvis: { x: 0, y: 0.88, z: 0 }, pierna: ang([7, 1, 4], 14, -32), cabeza: [-3], ...cruz(d + 0.367) }, true),
]

// ------------------------------------------------------------------ balón

const TO = 2.4
const oc = (w: number): V3 => [0.33 * Math.sin(w), 0.36, 0.06 - 0.19 * Math.sin(2 * w)]
/** La mano izquierda lleva el balón desde detrás de su pierna, por fuera, hasta el centro; la derecha hace lo mismo al otro lado. */
const manoOcho = (w: number): Brazo => {
  w = ((w % PI2) + PI2) % PI2
  const a = 0.12 * Math.PI, b = 1.12 * Math.PI
  if (w >= a && w <= b) {
    const c = oc(w), u = (w - a) / (b - a)
    const n: V3 = [mezcla(-0.75, -0.3, Math.max(0, (u - 0.7) / 0.3)), -0.35, u < 0.45 ? mezcla(0.65, 0, u / 0.45) : mezcla(0, -0.9, (u - 0.45) / 0.55)], l = Math.hypot(...n)
    return mano([c[0] - (n[0] / l) * RB, c[1] - (n[1] / l) * RB, c[2] - (n[2] / l) * RB], n, [u < 0.4 ? 0.1 : -0.2, -0.8, u < 0.4 ? -0.5 : 0.4], [1, 0.3, -0.5], 'mundo', 'balon')
  }
  const u = (((w - b) % PI2) + PI2) % PI2 / (PI2 - (b - a)), m = u * u * (3 - 2 * u), p = oc(b), q = oc(a)
  return mano([mezcla(p[0] + 0.06, q[0] + 0.12, m) + 0.24 * Math.sin(Math.PI * u), 0.42 + 0.06 * Math.sin(Math.PI * u), mezcla(p[2] + 0.1, q[2] - 0.06, m)], [-1, -0.2, 0.2], [0, -0.9, mezcla(0.4, -0.4, u)], [1, 0.3, -0.5], 'mundo', 'relajada')
}
const ocho = ciclo(TO, 18, (x) => {
  const w = PI2 * x, s = Math.sin(w)
  return { apoyo: 'libre', pierna: pisa(0.27, 0.03, { giro: 18 }), pelvis: { x: 0.03 * s, y: 0.5, z: -0.2, inclina: 62 }, tronco: [14, 0, -10 * s], cabeza: [-40], brazoI: manoOcho(w), brazoD: bD(manoOcho(w + Math.PI)) } as Postura
})

const DBG = 2.7
const quieto = (fl: number, y: number, z = 0.26): Postura => ({ ...junto(fl), pelvis: { inclina: fl * 0.3 }, cabeza: [-6], ...conBalon(y, z, 0, RB) })
const giraB: Cuadro[] = [
  k(0, en(quieto(12, -0.1), 0)), k(0.3, en(quieto(6, 0.12, 0.3), 0)), k(0.46, en({ ...junto(24), pelvis: { inclina: 14 }, brazo: { hombro: [36, 14, 0], codo: 18, prono: 130, mano: 'plana' } }, 0)),
  ...[60, 120, 180, 240, 300, 360].map((r, i) => k(0.62 + i * 0.15, en({ ...junto(14 - 4 * (i % 2)), pierna: undefined, piernaI: pisa(0.09, 0.05, { giro: 6, talon: 16, alza: 0.04 }), piernaD: pisa(-0.09, 0.05, { giro: 6, talon: 16, alza: 0.04 }), cabeza: [-4, 0, 16], brazo: { hombro: [30, 14, 0], codo: 92, prono: 80, mano: 'relajada' } }, 0, r))),
  k(1.66, en({ ...espera({}, 0.32), ...junto(16), cabeza: [-22] }, 0, 360)), k(1.84, en(quieto(16, 0.14, 0.3), 0, 360)), k(2.2, en(quieto(22, -0.1), 0, 360)), k(2.7, en(quieto(12, -0.1), 0, 360)),
]

const bajo = (y: number): { b: Brazo; c: V3 } => {
  const n: V3 = [-0.05, -1, 0.08], l = Math.hypot(...n), p: V3 = [0.27, y, 0.34]
  return { b: mano(p, n, [-0.1, -0.12, 1], [0.9, 0, -1], 'mundo', 'balon'), c: [p[0] + (n[0] / l) * RB, p[1] + (n[1] / l) * RB, p[2] + (n[2] / l) * RB] }
}
const T2 = 0.62
const bote2: Cuadro[] = ([[0, 0.8], [0.07, 0.74], [0.15, 0.62], [0.34, 0.68], [0.45, 0.72], [0.54, 0.79]] as const).map(([t, y]) => k(t, { pierna: pisa(0.16, 0.0, { giro: 10 }), flexion: 34, pelvis: { inclina: 20 }, tronco: [8], cabeza: [-24], ...dos(bajo(y).b) }))

const ded = (y: number, z: number, fl: number, m: 'plana' | 'balon' = 'balon'): Postura => ({
  pierna: undefined, piernaI: pisa(0.12, 0.12, { giro: 6 }), piernaD: pisa(-0.12, -0.06, { giro: 8, talon: 8 }), flexion: fl, pelvis: { inclina: 3 }, cabeza: [-34],
  brazoI: mano([0.085, y, z], [-0.55, 0.65, 0.35], [-0.25, 0.7, -0.35], [1, -0.4, 0.5], 'torax', m), brazoD: mano([-0.085, y, z], [0.55, 0.65, 0.35], [0.25, 0.7, -0.35], [-1, -0.4, 0.5], 'torax', m),
})
const TD = 1.1

const TT = 0.8
/** El balón va y viene entre las caras internas de los pies. */
const tic = (s: number): Postura => ({
  piernaI: s > 0 ? pisa(0.13, 0.05, { giro: 12, talon: 8 }) : ang([10, 7, 16], 26, -4), piernaD: s > 0 ? ang([10, 7, 16], 26, -4) : pisa(-0.13, 0.05, { giro: 12, talon: 8 }), flexion: 18, apoyoEn: s > 0 ? 'I' : 'D',
  pelvis: { inclina: 8 }, tronco: [6], cabeza: [6], brazo: { hombro: [12, 34, 0], codo: 40, prono: 84, mano: 'relajada' },
})

const SP = 1.05, TX = 1.5
const pase2 = (a: boolean, d: number): Cuadro[] => [
  k(d, paseA(2, 0.2, -0.04, 16, RB)), k(d + 0.3, a ? paseA(12, 0.33, 0.03, 18, RB) : paseA(18, 0.3, -0.16, 26, RB)), k(d + 0.4, suelta(paseA(a ? 12 : 18, 0.4))), k(d + 0.62, espera(paseA(4, 0.3))), k(d + 0.84, espera(paseA(4, 0.34))), k(d + 1.1, paseA(2, 0.2, -0.04, 24, RB)),
]
const YA = 1.2, YB = 0.98

// ------------------------------------------------------------------ aros

const THU = 0.84
const hula = ciclo(THU, 12, (x) => {
  const w = PI2 * x
  return { piernaI: pisa(0.12, 0.12, { giro: 8 }), piernaD: pisa(-0.12, -0.04, { giro: 8 }), flexion: 12, equilibrio: [0.045 * Math.sin(w), 0.03 + 0.04 * Math.cos(w)], pelvis: { inclina: 7 * Math.cos(w), ladea: -4 * Math.sin(w) }, tronco: [-6 * Math.cos(w), 4 * Math.sin(w), 0], cabeza: [-2], brazo: { hombro: [34, 62, 0], codo: 88, prono: 90, mano: 'relajada' } } as Postura
})
const aroH: ClavePieza[] = Array.from({ length: 16 }, (_, i) => {
  const w = PI2 * (i / 16) - 0.5
  return { t: (i / 16) * THU, p: [0.25 * Math.sin(w), 0.13, 0.25 * Math.cos(w)], eje: [0.1 * Math.sin(w + 1), 1, 0.1 * Math.cos(w + 1)], en: 'pelvis' }
})

const lz = (y: number, fl: number, cab: number, m: 'agarre' | 'plana' = 'agarre'): Postura => ({ ...junto(fl), brazoI: COLGANDO, brazoD: mano([-0.27, y, 0.36], [1, 0.35, 0], [-0.1, 0.3, 1], [-0.6, -1, -0.4], 'mundo', m), cabeza: [cab] })
const RAR = 0.3, sobre: V3 = [0, RAR, 0]
const vueloA: Cuadro[] = [k(0, lz(0.92, 14, -4)), k(0.4, lz(0.78, 30, -8)), k(0.66, lz(1.32, 5, -24)), k(0.78, lz(1.4, 4, -32, 'plana')), k(1.2, lz(1.3, 8, -34, 'plana')), k(1.52, lz(1.3, 10, -24)), k(1.8, lz(0.94, 26, -10))]

const tiraA = (z: number, y: number, inc: number, fl: number, dz: number): Postura => ({
  apoyo: 'pies', piernaI: pisa(0.1, 0.34, { giro: 4 }), piernaD: pisa(-0.12, -0.24, { giro: 8, talon: 34 }), flexion: fl, apoyoEn: 'I', pelvis: { inclina: inc }, tronco: [inc * 0.4], cabeza: [-inc * 0.7], equilibrio: [0, 0.08 + dz],
  brazoD: mano([-0.24, y, z], [0, -0.7, -0.6], [0, -0.5, 0.85], [-0.4, 0, -1], 'mundo', 'agarre'), brazoI: { hombro: [20, 28, 0], codo: 34, prono: 84 },
})
const RBU = 0.32
const bum: Cuadro[] = [k(0, tiraA(0.3, 0.72, 10, 20, 0)), k(0.5, tiraA(0.02, 0.74, 24, 34, -0.02)), k(0.85, tiraA(0.6, 0.62, 40, 46, 0.04)), k(1.0, tiraA(0.72, 0.78, 32, 38, 0.05)), k(1.6, tiraA(0.46, 0.74, 14, 24, 0.02)), k(2.9, tiraA(0.52, 0.7, 20, 28, 0.02)), k(3.3, tiraA(0.44, 0.7, 20, 28, 0.02)), k(3.8, tiraA(0.3, 0.72, 10, 20, 0))]
const EJX: V3 = [1, 0, 0]
const vidaBum: ClavePieza[] = [
  { t: 0, p: [0, -0.3, 0.02], eje: EJX, en: 'manoD' }, { t: 0.86, p: [0, -0.26, 0.04], eje: EJX, en: 'manoD' }, { t: 0.98, p: [-0.24, RBU + 0.01, 0.9], eje: EJX }, { t: 1.3, p: [-0.24, RBU + 0.01, 1.75], eje: EJX }, { t: 1.6, p: [-0.24, RBU + 0.01, 2.15], eje: EJX }, { t: 1.8, p: [-0.24, RBU + 0.01, 2.22], eje: EJX },
  { t: 2.1, p: [-0.24, RBU + 0.01, 2.0], eje: EJX }, { t: 3.05, p: [-0.24, RBU + 0.01, 0.54], eje: EJX }, { t: 3.3, p: [0, -0.3, 0.02], eje: EJX, en: 'manoD' },
]

// ------------------------------------------------------------------ ritmo

const TL = 2.4
const locos = ciclo(TL, 24, (x) => {
  const w = PI2 * x, y = Math.cos(2 * w)
  return {
    ...junto(7), pierna: pisa(0.15, 0.05, { giro: 8 }), cabeza: [-3],
    brazoI: mano([0.2, 0.12 + 0.36 * y, mezcla(0.28, 0.42, 1 - y * y)], [0, -1, y], [0, y, 1], [0.8, -0.6, -0.3], 'torax', 'senala'),
    brazoD: mano([-0.27 - 0.19 * Math.cos(w), 0.06 + 0.19 * Math.sin(w), 0.36], [0, -1, 0.2], [-0.15, 0.2, 1], [-0.9, -0.8, -0.2], 'torax', 'senala'),
  } as Postura
})

const SR = 0.4
const propia: Brazo = mano([0.018, 1.08, 0.26], [-1, 0, 0], [0, 0.8, 0.6], [1, -0.7, 0]), espalda: Brazo = mano([0.15, 1.06, 0.2], [-0.9, 0, 0.3], [0, 0.8, 0.6], [1, -0.7, 0])
const choca = (x: number): Brazo => mano([x, 1.2, SR - 0.014], [0, 0, 1], [0, 1, 0], [0.7, -1, 0])
const golpes: [Brazo, Brazo][] = [[propia, propia], [espalda, choca(0.0)], [propia, propia], [choca(0.0), espalda], [propia, propia], [choca(0.15), choca(0.15)]]
const palm: Cuadro[] = golpes.flatMap(([i, d], n) => {
  const p: Postura = { ...junto(6), brazoI: i, brazoD: bD(d), cabeza: [0] }
  return [k(n * 0.42, p), k(n * 0.42 + 0.07, p)]
})

const per = (b: Brazo, fl: number, inc = 0, pI = 0): Postura => ({ piernaI: pI ? ang([46, 2, 0], 66, 0) : pisa(0.12, 0.05, { giro: 8 }), piernaD: pisa(-0.12, 0.05, { giro: 8 }), apoyoEn: 'D', flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.4], cabeza: [-inc * 0.8], ...dos(b) })
const bPecho: Brazo = mano([0.065, 0.02, 0.118], [0, 0, -1], [-0.85, 0.5, 0], [1, -0.4, 0], 'torax'), bMuslo: Brazo = mano([0.12, 0.72, 0.13], [-0.1, -0.35, -1], [0, -1, 0.3], [0.8, 0, -1])
const abiertas: Brazo = mano([0.17, 0.0, 0.28], [-1, 0, 0], [0, 0.8, 0.6], [1, -0.6, 0], 'torax'), pp: Brazo = mano([0.018, 0.02, 0.28], [-1, 0, 0], [0, 0.8, 0.6], [1, -0.6, 0], 'torax')
const TP = 0.38
const percu: Cuadro[] = [
  k(0, per(pp, 8)), k(TP * 0.5, per(abiertas, 8)), k(TP, per(bPecho, 6)), k(TP * 1.5, per(abiertas, 8)), k(TP * 2, per(bMuslo, 26, 24)), k(TP * 2.5, per(abiertas, 10, 6, 1)), k(TP * 3, per(abiertas, 14, 4)), k(TP * 3.5, per(abiertas, 8)),
]

const PIE = { giro: 6 }
const pt = (P: Postura['piernaI'], fl: number, tal = 4): Postura => ({ piernaD: pisa(-0.07, 0.05, { ...PIE, talon: tal }), piernaI: P, flexion: fl, apoyoEn: 'D', cabeza: [-2], brazo: BRAZOS.caderas })
const polca: Cuadro[] = [
  k(0, pt(pisa(0.14, 0.4, { giro: 10, talon: -24, alza: 0.06 }), 22)), k(0.12, pt(pisa(0.14, 0.4, { giro: 10, talon: -24 }), 22)), k(0.28, pt(ang([26, 4, 10], 48, -8), 8, 22)), k(0.42, pt(pisa(0.04, -0.24, { giro: 6, talon: 66 }), 20)), k(0.54, pt(pisa(0.04, -0.24, { giro: 6, talon: 66 }), 20)),
  k(0.72, pt(pisa(0.07, 0.05, { ...PIE, talon: 16, alza: 0.05 }), 14, 10)), k(0.86, pt(pisa(0.07, 0.05, { ...PIE, talon: 30 }), 6, 30)), k(1.0, pt(pisa(0.07, 0.05, { ...PIE, talon: 8 }), 16, 8)), k(1.12, pt(pisa(0.07, 0.05, { ...PIE, talon: 28 }), 6, 28)),
]

/** Paso y salto con el mismo pie: el ritmo es largo-corto. */
const skT = 0.62
const sk: Bote[] = [0, 1, 2, 3].flatMap((i): Bote[] => {
  const p = i % 2 ? 'D' : 'I', x = i % 2 ? -0.05 : 0.05, z = -1.25 + i * 0.72
  return [{ t: -0.08 + i * skT, dura: 0.17, x, z, pies: p, abre: 0 }, { t: 0.25 + i * skT, dura: 0.19, x, z: z + 0.22, pies: p, abre: 0 }]
})
const DS = 4 * skT - 0.3
const saltado = aSaltos(sk, {
  dur: DS, abierto: true, recoge: 0, inclina: 5,
  extra: (t, p) => {
    const u = (t + 0.08) / skT, i = Math.floor(u), s = u - i, sg = i % 2 ? -1 : 1
    const v = Math.sin(Math.PI * Math.min(1, s / 0.96)), libre = ang([12 + 68 * v, 1, 2], 48 + 44 * v, -6)
    const e = s > 0.94 ? null : libre
    const b = { brazoI: { hombro: [-34 * sg * v, 12, 0], codo: 72, prono: 80, mano: 'corre' } as Brazo, brazoD: { hombro: [48 * sg * v, 12, 0], codo: 72, prono: 80, mano: 'corre' } as Brazo }
    return { ...p, ...(e ? (sg > 0 ? { piernaD: e } : { piernaI: e }) : {}), ...b, brazo: undefined }
  },
})

// ------------------------------------------------------------------ pies que se cruzan

const TC = 0.46
const abierto: Postura = { pierna: pisa(0.27, 0.05, { giro: 12, talon: 12 }), flexion: 28, pelvis: { inclina: 6 }, cabeza: [-4], brazo: { hombro: [4, 58, 0], codo: 14, prono: 90, mano: 'plana' } }
const cruzado: Postura = { apoyo: 'pies', piernaI: pisa(-0.07, 0.15, { giro: 4, talon: 16 }), piernaD: pisa(0.07, -0.05, { giro: 4, talon: 22 }), flexion: 28, pelvis: { inclina: 6 }, cabeza: [-4], brazoI: { hombro: [34, -8, -30], codo: 40, prono: 90, mano: 'plana' }, brazoD: { hombro: [22, -8, -30], codo: 40, prono: 90, mano: 'plana' } }
const airea = (ab: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: 0.885, z: 0 }, pierna: ang([7, ab, 4], 14, -30), cabeza: [-4], brazo: { hombro: [14, 26, -14], codo: 28, prono: 90, mano: 'plana' } })
const cruza2 = (c: Postura, d: number): Cuadro[] => [k(d, abierto), k(d + 0.13, { ...abierto, flexion: 9, pierna: pisa(0.27, 0.05, { giro: 12, talon: 36 }) }, true), k(d + 0.27, airea(8), true), k(d + TC, c), k(d + TC + 0.13, { ...c, flexion: 9 }, true), k(d + TC + 0.27, airea(8), true)]

export const COORDINACION_ORIGINAL: Clip[] = [
  solo('comba-cruzada', 'airam', 1, [...salto(0), ...salto(0.5)], [fase(0, 'Un salto con los brazos abiertos', 'ciclica'), fase(0.5, 'Otro con los brazos cruzados a la altura de la cintura', 'ciclica')], { utileria: [{ tipo: 'comba', vueltas: 2, fase: 0.28 }], camara: { azimut: 24, elevacion: 5 }, poses: [0.36, 0.86] }),
  solo('ocho-balon', 'yaiza', TO, ocho, [fase(0, 'Dibuja un ocho alrededor de las piernas cambiando de mano', 'ciclica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD' }, { t: TO * 0.06, en: 'manoI' }, { t: TO * 0.56, en: 'manoD' }] }], camara: { azimut: 26, elevacion: 10 }, poses: [0.5, 1.7] }),
  solo('bota-gira', 'airam', DBG, giraB, [fase(0, 'Bota fuerte contra el suelo', 'concentrica'), fase(0.5, 'Da una vuelta completa mientras el balón vuela', 'transicion'), fase(1.6, 'Atrápalo antes de que vuelva a caer', 'excentrica')], { corte: true, utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.36, en: 'libre', p: [0, 0.95, 0.4] }, { t: 0.52, en: 'libre', p: [0, RB, 0.42] }, { t: 1.78, en: 'manos' }] }], camara: { azimut: 48, elevacion: 5 }, poses: [0.3, 1.05, 1.84] }),
  solo('dos-balones', 'yaiza', T2, bote2, [fase(0, 'Los dos balones botan a la vez y a la misma altura', 'ciclica')], { utileria: ([1, -1] as const).map((s) => ({ tipo: 'balon' as const, radio: RB, color: s > 0 ? ('naranja' as const) : ('verde' as const), vida: [{ t: 0, en: s > 0 ? ('manoI' as const) : ('manoD' as const) }, { t: 0.13, en: 'libre' as const, p: [s * bajo(0.64).c[0], bajo(0.64).c[1], bajo(0.64).c[2]] as V3 }, { t: 0.28, en: 'libre' as const, p: [s * 0.27, RB, 0.38] as V3 }, { t: 0.45, en: s > 0 ? ('manoI' as const) : ('manoD' as const) }] })), camara: { azimut: 28, elevacion: 7 }, poses: [0, 0.28] }),
  solo('hula', 'yaiza', THU, hula, [fase(0, 'Empuja el aro con la cintura, con un ritmo constante', 'ciclica')], { utileria: [{ tipo: 'aro', en: [0, 0.95, 0], diametro: 0.84, color: 'rojo', mueve: aroH }], camara: { azimut: 24, elevacion: 10 }, poses: [0, 0.42] }),
  solo('aro-volador', 'airam', 2.3, vueloA, [fase(0, 'Flexiona y prepara', 'excentrica'), fase(0.4, 'Lánzalo hacia arriba con la mano abierta', 'concentrica'), fase(0.75, 'Síguelo con la mirada', 'transicion'), fase(1.5, 'Recógelo y amortigua', 'excentrica')], {
    utileria: [{ tipo: 'aro', en: [0, 1, 0], diametro: RAR * 2, color: 'amarillo', mueve: [{ t: 0, p: sobre, eje: [0, 0, 1], en: 'manoD' }, { t: 0.7, p: sobre, eje: [0, 0, 1], en: 'manoD', vuela: true, voltea: 0 }, { t: 1.52, p: sobre, eje: [0, 0, 1], en: 'manoD' }] }], camara: { azimut: 34, elevacion: 3, zoom: 0.64, mira: [0, 1.36, 0] }, poses: [0.4, 1.1, 1.6],
  }),
  solo('aro-bumeran', 'yaiza', 4.2, bum, [fase(0, 'Lleva el brazo atrás', 'excentrica'), fase(0.5, 'Lánzalo rodando y tira de la muñeca hacia ti', 'concentrica'), fase(1.1, 'El aro frena y vuelve solo', 'transicion'), fase(3.0, 'Recógelo', 'excentrica')], { utileria: [{ tipo: 'aro', en: [0, 0.4, 0], diametro: RBU * 2, color: 'verde', mueve: vidaBum }], camara: { azimut: 306, elevacion: 8 }, poses: [0.5, 0.95, 1.8] }),
  solo('brazos-distintos', 'airam', TL, locos, [fase(0, 'Una mano sube y baja; la otra dibuja un círculo', 'ciclica')], { camara: { azimut: 18, elevacion: 5 }, poses: [0, 0.6, 1.2] }),
  pareja('palmas-ritmo', 2.52, { cuadros: enTodos(palm, -SR) }, { cuadros: enTodos(palm, SR, 180) }, [fase(0, 'Palma propia', 'ciclica'), fase(0.42, 'Derecha con derecha', 'ciclica'), fase(0.84, 'Palma propia', 'ciclica'), fase(1.26, 'Izquierda con izquierda', 'ciclica'), fase(1.68, 'Palma propia', 'ciclica'), fase(2.1, 'Las dos a la vez', 'ciclica')], { camara: { azimut: 70, elevacion: 7 }, poses: [0.45, 1.3, 2.13] }),
  solo('percusion', 'yaiza', TP * 4, percu, [fase(0, 'Palmada', 'ciclica'), fase(TP, 'Pecho', 'ciclica'), fase(TP * 2, 'Muslos', 'ciclica'), fase(TP * 2.6, 'Pisotón', 'ciclica')], { camara: { azimut: 30, elevacion: 5 }, poses: [0, TP, TP * 2] }),
  solo('paso-saltado', 'airam', DS, saltado, [fase(0, 'Paso y salto con el mismo pie; rodilla arriba', 'ciclica')], { corte: true, camara: { azimut: 62, elevacion: 7, sigue: true }, poses: [0.25, 0.9] }),
  solo('tic-tac', 'yaiza', TT, [k(0, tic(1)), k(0.1, tic(1)), k(0.4, tic(-1)), k(0.5, tic(-1))], [fase(0, 'Pasa el balón de un pie a otro con la cara interna', 'ciclica')], { utileria: [{ tipo: 'balon', radio: RB * 0.95, vida: [{ t: 0, en: 'suelo', p: [0.035, RB * 0.95, 0.07] }, { t: 0.05, en: 'suelo', p: [0.035, RB * 0.95, 0.07] }, { t: 0.35, en: 'suelo', p: [-0.035, RB * 0.95, 0.07] }, { t: 0.45, en: 'suelo', p: [-0.035, RB * 0.95, 0.07] }, { t: 0.75, en: 'suelo', p: [0.035, RB * 0.95, 0.07] }] }], camara: { azimut: 22, elevacion: 14 }, poses: [0.05, 0.45] }),
  solo('toque-dedos', 'airam', TD, [k(0, ded(0.37, 0.17, 20)), k(0.12, ded(0.34, 0.16, 26)), k(0.28, ded(0.5, 0.13, 5)), k(0.4, ded(0.53, 0.14, 5, 'plana')), k(0.75, ded(0.42, 0.18, 14))], [fase(0, 'Amortigua con las yemas', 'excentrica'), fase(0.14, 'Empuja con piernas y brazos', 'concentrica'), fase(0.4, 'Colócate debajo otra vez', 'transicion')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos', fuera: 0 }, { t: 0.3, en: 'libre', p: [0, 1.67, 0.2] }] }], camara: { azimut: 48, elevacion: 2 }, poses: [0.12, 0.35] }),
  solo('cruza-abre', 'yaiza', TC * 4, [...cruza2(cruzado, 0), ...cruza2(espejo(cruzado), TC * 2)], [fase(0, 'Abre', 'ciclica'), fase(TC, 'Cruza', 'ciclica'), fase(TC * 2, 'Abre', 'ciclica'), fase(TC * 3, 'Cruza con el otro pie delante', 'ciclica')], { camara: { azimut: 18, elevacion: 8 }, poses: [0, TC] }),
  pareja('pases-simultaneos', TX * 2, { cuadros: enTodos([...pase2(true, 0), ...pase2(true, TX)], -SP) }, { cuadros: enTodos([...pase2(false, 0), ...pase2(false, TX)], SP, 180) }, [fase(0, 'Una persona pasa por el aire y la otra con bote', 'concentrica'), fase(0.5, 'Reciban a la vez', 'excentrica'), fase(TX, 'Repitan sin perder el ritmo', 'concentrica'), fase(TX + 0.5, 'Reciban a la vez', 'excentrica')], {
    utileria: [
      { tipo: 'balon', radio: RB, color: 'naranja', vida: [{ t: 0, en: 'manos' }, { t: 0.34, en: 'libre', p: [0, YA, -SP + 0.45] }, { t: 0.78, en: 'manos2' }, { t: TX + 0.34, en: 'libre', p: [0, YB, SP - 0.45] }, { t: TX + 0.54, en: 'libre', p: [0, RB, 0.02] }, { t: TX + 0.84, en: 'manos' }] },
      { tipo: 'balon', radio: RB, color: 'verde', vida: [{ t: 0, en: 'manos2' }, { t: 0.34, en: 'libre', p: [0, YB, SP - 0.45] }, { t: 0.54, en: 'libre', p: [0, RB, 0.02] }, { t: 0.84, en: 'manos' }, { t: TX + 0.34, en: 'libre', p: [0, YA, -SP + 0.45] }, { t: TX + 0.78, en: 'manos2' }] },
    ], camara: { azimut: 76, elevacion: 8 }, poses: [0.3, 0.5, 0.84],
  }),
  solo('punta-talon', 'airam', 2.48, alterno(polca, 1.24), fasesAlternas([fase(0, 'Talón delante', 'ciclica'), fase(0.42, 'Punta detrás', 'ciclica'), fase(0.72, 'Tres pasos en el sitio', 'ciclica')], 1.24), { camara: { azimut: 50, elevacion: 6 }, poses: [0.06, 0.48] }),
]
