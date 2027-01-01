import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { BRAZOS, DE_PIE, RB, ang, ciclo, conBalon, fase, k, manoComba, pareja, pisa, solo } from '../base'
import { ESTILOS as E, porRecorrido, ritmo } from '../marcha'
import { RAD, dos, enTodos, mano, mezcla } from '../originales/comun'

const PI2 = 2 * Math.PI
const de = (fl = 5, y: Partial<Postura> = {}): Postura => ({ ...DE_PIE, pierna: pisa(0.13, 0.05, { giro: 8 }), flexion: fl, cabeza: [-2], ...y })

// ------------------------------------------------------------------ combas

/** Un salto a pies juntos cada medio segundo; `b` da los brazos en cada instante. */
const TS = 0.5
const bota = (b: (t: number) => Partial<Postura>): Cuadro[] => [
  k(0, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 30 }), flexion: 10, cabeza: [-3], ...b(0) }), k(0.1, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 13 }), flexion: 27, pelvis: { inclina: 5 }, cabeza: [-4], ...b(0.1) }),
  k(0.235, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 36 }), flexion: 8, cabeza: [-3], ...b(0.235) }, true), k(0.367, { apoyo: 'libre', pelvis: { x: 0, y: 0.88, z: 0 }, pierna: ang([7, 1, 4], 14, -32), cabeza: [-3], ...b(0.367) }, true),
]
const DUO = 0.17

// ------------------------------------------------------------------ escalera

interface Pisada { x: number; I: [number, number]; D: [number, number] }
/** Saltitos en los que cada pie cae en un punto elegido de la pista. */
const brinca = (P: Pisada[], T: number, c: number): Cuadro[] => P.flatMap((p, i): Cuadro[] => {
  const n = P[i + 1], t = i * T, h = (T - c) ** 2 * 1.226
  const pies = (I: [number, number], D: [number, number], talon: number, y = 0): Pick<Postura, 'piernaI' | 'piernaD'> => ({ piernaI: pisa(I[0], I[1], { mundo: true, giro: 6, talon, y }), piernaD: pisa(D[0], D[1], { mundo: true, giro: 6, talon, y }) })
  const s = Math.sign(p.I[1] - p.D[1]), br = (q: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-26 * q, 14, 0], codo: 84, prono: 78, mano: 'corre' }, brazoD: { hombro: [26 * q, 14, 0], codo: 84, prono: 78, mano: 'corre' } })
  const q = (y: number, x: number, inc: number): Postura => ({ apoyo: 'libre', sitio: { x, z: -0.13 }, pelvis: { x: 0, y, z: 0, inclina: inc }, tronco: [4], cabeza: [6] })
  const r = [k(t, { ...q(0.8, p.x, 8), ...pies(p.I, p.D, 30), ...br(s * 0.8) }), k(t + c * 0.45, { ...q(0.745, p.x, 13), ...pies(p.I, p.D, 16), ...br(s) })]
  if (!n) return r
  const m = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  return [...r, k(t + c, { ...q(0.805, mezcla(p.x, n.x, 0.2), 8), ...pies(p.I, p.D, 40), ...br(s * 0.6) }, true), k((t + c + t + T) / 2, { ...q(0.805 + h, mezcla(p.x, n.x, 0.5), 8), ...pies(m(p.I, n.I), m(p.D, n.D), 40, h + 0.035), ...br(0) }, true)]
})
const CP = 0.42, x0 = -0.84, TE = 0.42
const tij: Pisada[] = Array.from({ length: 10 }, (_, i) => { const c = x0 + Math.floor(i / 2) * CP, dentro = i % 2 === 0, x = dentro ? c - 0.1 : c + 0.1; return { x, I: [x + 0.1, dentro ? 0.02 : -0.34], D: [x - 0.1, dentro ? -0.34 : 0.02] } })

// ------------------------------------------------------------------ pica, charlestón y balón por la espalda

const TM = 1.8, CM: V3 = [0, 1.08, 0.42]
const molin = ciclo(TM, 16, (x) => {
  const izq = x < 0.5, u = izq ? x * 2 : x * 2 - 1, f = (izq ? -90 - 180 * u : 90 - 180 * u) * RAD, n: V3 = [Math.cos(f), Math.sin(f), 0]
  const coge: Brazo = mano([CM[0] - n[0] * 0.02, CM[1] - n[1] * 0.02, CM[2] - 0.01], n, [0, 0, 1], [izq ? 0.9 : -0.9, -0.8, -0.2], 'mundo', 'agarre')
  const s = izq ? -1 : 1, e = Math.sin(Math.PI * u)
  const libre: Brazo = mano([s * mezcla(0.07, 0.2, e), mezcla(1.06, 0.98, e), mezcla(0.36, 0.26, e)], [-s * 0.6, 0, 0.8], [0, 0.5, 0.86], [s * 0.9, -0.8, -0.2], 'mundo', 'relajada')
  return de(10, { pierna: pisa(0.16, 0.05, { giro: 10 }), cabeza: [6], brazo: undefined, brazoI: izq ? coge : libre, brazoD: izq ? libre : coge })
})
const palo: ClavePieza[] = Array.from({ length: 16 }, (_, i) => { const a = -PI2 * (i / 16); return { t: (i / 16) * TM, p: CM, eje: [Math.cos(a), Math.sin(a), 0] } })

const ch = (I: Postura['piernaI'], D: Postura['piernaD'], a: 'I' | 'D', s: number, fl = 12, inc = 4): Postura => ({
  piernaI: I, piernaD: D, apoyoEn: a, flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.5, 0, -10 * s], cabeza: [-2, 0, 8 * s],
  brazoI: { hombro: [-34 * s + 6, 22, 0], codo: 34, prono: 90, mano: 'plana' }, brazoD: { hombro: [34 * s + 6, 22, 0], codo: 34, prono: 90, mano: 'plana' },
})
const AP = { giro: 24, talon: 10 }, TC = 0.44
const charles: Cuadro[] = [
  k(0, ch(ang([-6, 4, 0], 46, -20), pisa(-0.07, 0.12, { ...AP, giro: -6 }), 'D', 0.1, 16)), k(TC * 0.75, ch(ang([62, 0, 0], 12, -20), pisa(-0.07, 0.12, AP), 'D', 1, 10, -6)), k(TC, ch(ang([60, 0, 0], 16, -16), pisa(-0.07, 0.12, AP), 'D', 1, 10, -6)),
  k(TC * 2, ch(pisa(0.07, -0.1, { ...AP, giro: -6 }), ang([14, 4, 0], 50, -20), 'I', -0.1, 16)), k(TC * 2.75, ch(pisa(0.07, -0.1, AP), pisa(-0.08, -0.66, { giro: 10, talon: 66 }), 'I', -1, 18, 12)), k(TC * 3, ch(pisa(0.07, -0.1, AP), pisa(-0.08, -0.66, { giro: 10, talon: 66 }), 'I', -1, 18, 12)),
]

const conD = (b: Brazo, o: Partial<Postura> = {}): Postura => de(10, { brazo: undefined, brazoD: b, brazoI: { hombro: [24, 24, 0], codo: 40, prono: 84, mano: 'relajada' }, ...o })
const porEsp: Cuadro[] = [
  k(0, de(10, { brazo: undefined, ...conBalon(-0.12, 0.24, 0, RB) })), k(0.45, conD({ hombro: [6, 34, 0], codo: 20, prono: 10, mano: 'balon' }, { flexion: 16, tronco: [4, -6, -12] })),
  k(0.8, conD({ hombro: [-38, 10, 0], codo: 42, prono: 40, mano: 'balon' }, { flexion: 24, pelvis: { inclina: 14 }, tronco: [8, 0, -10], cabeza: [-4, 0, 26] })), k(0.98, conD({ hombro: [-54, 4, 20], codo: 46, prono: 50, mano: 'plana' }, { flexion: 6, pelvis: { inclina: 12 }, tronco: [8, 0, -4], cabeza: [-14, 0, 24] })),
  k(1.3, de(12, { cabeza: [-26, 0, 6], brazo: undefined, ...dos(mano([0.15, 0.04, 0.32], [-0.6, 0.5, 0.2], [0.1, 0.5, 0.8], [0.8, -1, 0], 'torax', 'balon')) })), k(1.58, de(18, { cabeza: [-8], brazo: undefined, ...conBalon(-0.02, 0.32, 0, RB) })), k(2, de(20, { brazo: undefined, ...conBalon(-0.12, 0.25, 0, RB) })),
]

// ------------------------------------------------------------------ aro como comba

const DA = 0.9, HY = 1.0, HZ = 0.32, TA = 1.8
const agA = (a: number): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([0.17, HY - 0.035, HZ], [0, -Math.cos(a * RAD) * 0.3, -1], [-0.2, -0.95, 0.1], [0.8, -0.5, -0.6], 'mundo', 'agarre'))
const angA = (t: number) => { const u = t / TA; return u < 0.5 ? 46 * -Math.cos(PI2 * u) : 46 * -Math.cos(PI2 * u) }
const aroC: Cuadro[] = [0, 1].flatMap((i) => {
  const t = i * (TA / 2), q = (o: Postura, d: number): Cuadro => k(t + d, { cabeza: [14], ...agA(0), ...o }, d > 0.2 && d < 0.6)
  return [
    q({ pierna: pisa(0.08, 0.02, { giro: 4, talon: 10 }), flexion: 22, pelvis: { inclina: 8 } }, 0), q({ pierna: pisa(0.08, 0.02, { giro: 4, talon: 8 }), flexion: 34, pelvis: { inclina: 12 } }, 0.14), q({ pierna: pisa(0.08, 0.02, { giro: 4, talon: 40 }), flexion: 6, pelvis: { inclina: 4 } }, 0.25),
    q({ apoyo: 'libre', pelvis: { x: 0, y: 0.99, z: -0.03, inclina: 8 }, tronco: [6], pierna: ang([46, 2, 0], 74, -14) }, 0.35), q({ apoyo: 'libre', pelvis: { x: 0, y: 1.03, z: -0.03, inclina: 8 }, tronco: [6], pierna: ang([58, 2, 0], 92, -10) }, 0.45), q({ apoyo: 'libre', pelvis: { x: 0, y: 0.98, z: -0.03, inclina: 8 }, tronco: [4], pierna: ang([34, 2, 0], 52, -20) }, 0.56),
    q({ pierna: pisa(0.08, 0.02, { giro: 4, talon: 24 }), flexion: 14, pelvis: { inclina: 6 } }, 0.67),
  ]
})
const aroK: ClavePieza[] = Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * TA, a = angA(t) * RAD; return { t, p: [0, HY - (DA / 2) * Math.cos(a), HZ - (DA / 2) * Math.sin(a)], eje: [0, -Math.sin(a), Math.cos(a)] } })

// ------------------------------------------------------------------ malabares y antebrazos

const TJ = 1.4, RP = 0.065
const mj = (s: 1 | -1, x: number): Brazo => {
  // lanza en 0 (derecha) o 0,25 de ciclo, dos veces por vuelta
  const w = PI2 * 2 * x
  return mano([s * (0.2 + 0.035 * Math.sin(w - 0.9)), 1.02 - 0.06 * Math.cos(w - 2.6), 0.34], [0, 1, 0], [-s * 0.25, 0.1, 1], [s * 0.6, -1, -0.3], 'mundo', 'balon')
}
const malab = ciclo(TJ, 16, (x) => de(9, { brazo: undefined, cabeza: [-10], brazoD: mj(-1, x), brazoI: mj(1, x + 0.25) }))
const yL = 1.02 - 0.06 * Math.cos(-2.6) + RP + 0.03
const pR = (z: number): V3 => [-0.17, yL, z], pL = (z: number): V3 => [0.17, yL, z]

const TAB = 0.96
const ant = (y: number, fl: number, tal = 0): Postura => ({
  piernaI: pisa(0.19, 0.16, { giro: 6 }), piernaD: pisa(-0.19, -0.02, { giro: 8, talon: tal }), flexion: fl, pelvis: { inclina: 12 + fl * 0.25 }, tronco: [8], cabeza: [-26],
  brazoI: mano([0.02, y, 0.56], [-1, 0.1, 0], [-0.1, -0.5, 1], [0.1, -1, 0], 'mundo', 'puno'), brazoD: mano([-0.02, y, 0.56], [1, 0.1, 0], [0.1, -0.5, 1], [-0.1, -1, 0], 'mundo', 'puno'),
})
const ante: Cuadro[] = [k(0, ant(0.8, 24, 10)), k(0.12, ant(0.86, 14, 20)), k(0.3, ant(0.78, 26, 8)), k(0.62, ant(0.66, 44, 8)), k(0.8, ant(0.68, 42, 8))]

// ------------------------------------------------------------------ balón con los pies

const DC = 3.6, vC = 1.25, zI = -2.1
const pxC = (t: number) => 0.34 * Math.sin((Math.PI * t) / 0.9)
const conduce = porRecorrido({ ...E.suave, paso: 0.3, alto: 0.785 }, { dur: DC, en: (t) => ({ x: pxC(t), z: zI + vC * t, rumbo: 34 * Math.cos((Math.PI * t) / 0.9) }), pasos: ritmo(DC, 12, 0.6) }, { abierto: true, n: 60, extra: (_t, p) => ({ ...p, cabeza: [16, 0, 0] }) })
const balC = Array.from({ length: 13 }, (_, i) => { const t = i * 0.3, d = (i % 2 ? 0.5 : 0.36) / vC; return { t, en: 'suelo' as const, p: [pxC(t + d) * 1.0, RB, zI + vC * (t + d)] as V3 } })

const SP = 1.02, TPP = 2.6
const pasP = (I: Postura['piernaI'], D: Postura['piernaD'], fl: number, inc = 6, g = 0): Postura => ({ piernaI: I, piernaD: D, apoyoEn: 'I', flexion: fl, pelvis: { inclina: inc, gira: g }, tronco: [inc * 0.5, 0, -g], cabeza: [12], brazoI: { hombro: [16 + g, 42, 0], codo: 34, prono: 88, mano: 'relajada' }, brazoD: { hombro: [-10 - g, 34, 0], codo: 34, prono: 88, mano: 'relajada' } })
const PI0 = pisa(0.1, 0.04, { giro: 6 })
const golpea: Cuadro[] = [
  k(0, pasP(PI0, ang([-26, 8, 46], 42, -6), 16, 8, -14)), k(0.2, pasP(PI0, ang([20, 2, 66], 16, 2), 16, 6, 6)), k(0.42, pasP(PI0, ang([40, 0, 50], 12, 2), 14, 2, 14)), k(0.8, pasP(PI0, pisa(-0.12, 0.06, { giro: 12, talon: 12 }), 18)),
  k(1.32, pasP(PI0, pisa(-0.12, 0.06, { giro: 12, talon: 18 }), 20)), k(1.58, pasP(PI0, ang([22, 2, 62], 24, 2), 18)), k(1.8, pasP(PI0, ang([16, 2, 62], 22, 2), 20)), k(2.2, pasP(PI0, pisa(-0.13, -0.02, { giro: 20, talon: 20 }), 18)),
]
const desfasa = (c: Cuadro[], d: number, T: number) => c.map((q) => ({ ...q, t: +((q.t + d) % T).toFixed(4) })).sort((a, b) => a.t - b.t)
const zB = SP - 0.36

// ------------------------------------------------------------------ puntería

const lanzaA = (b: Brazo, fl: number, inc: number, tal = 20, cab = 0): Postura => ({ piernaI: pisa(0.11, 0.24, { giro: 4 }), piernaD: pisa(-0.12, -0.2, { giro: 14, talon: tal }), apoyoEn: 'I', flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.5], cabeza: [cab], brazoD: b, brazoI: { hombro: [14, 28, 0], codo: 34, prono: 86, mano: 'relajada' } })
const asa = (y: number, z: number, m: 'agarre' | 'plana' = 'agarre'): Brazo => mano([-0.2, y, z], [0.5, -0.75, 0.2], [0.35, 0.05, 1], [-0.8, -0.8, -0.4], 'mundo', m)
const diana: Cuadro[] = [k(0, lanzaA(asa(0.92, 0.36), 14, 6)), k(0.45, lanzaA(asa(0.7, 0.1), 26, 16, 10, -10)), k(0.8, lanzaA(asa(0.96, 0.56), 12, 12, 40, -6)), k(0.94, lanzaA(asa(1.04, 0.62, 'plana'), 10, 10, 44, -4)), k(1.5, lanzaA(asa(0.9, 0.44, 'plana'), 12, 6, 30)), k(2.2, lanzaA(BRAZOS.caderas && { hombro: [6, 16, 0], codo: 24, prono: 84 }, 10, 3, 14))]
const RAD0 = 0.25, ZD = 1.9
const aroT: ClavePieza[] = [{ t: 0, p: [0, 0, RAD0 - 0.02], eje: [0, 1, 0], en: 'manoD' }, { t: 0.84, p: [0, 0.0, RAD0 - 0.02], eje: [0, 1, -0.05], en: 'manoD' }, { t: 0.9, p: [-0.2, 1.04, 0.9], eje: [0, 1, -0.05], vuela: true }, { t: 1.52, p: [0, 0.26, ZD], eje: [0.05, 1, 0.02] }, { t: 1.64, p: [0, 0.02, ZD], eje: [0, 1, 0] }, { t: 2.2, p: [0, 0.02, ZD], eje: [0, 1, 0] }]

const bolo = (b: Brazo, inc: number, fl: number, I: Postura['piernaI'] = pisa(0.1, 0.3, { giro: 4 }), D: Postura['piernaD'] = pisa(-0.13, -0.28, { giro: 10, talon: 44 })): Postura => ({ piernaI: I, piernaD: D, apoyoEn: 'I', flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.4], cabeza: [-inc * 0.9], brazoD: b, brazoI: { hombro: [8, 48, 0], codo: 20, prono: 88, mano: 'plana' } })
const bolos: Cuadro[] = [
  k(0, bolo({ hombro: [30, 6, 0], codo: 50, prono: 10, mano: 'balon' }, 6, 14)), k(0.5, bolo({ hombro: [-46, 12, 0], codo: 6, prono: 10, mano: 'balon' }, 34, 44)), k(0.82, bolo(mano([-0.17, 0.11, 0.52], [0, 0.4, 0.9], [0, -0.8, 0.5], [-0.6, 0.4, -0.8], 'mundo', 'balon'), 48, 62)),
  k(1.0, bolo({ hombro: [100, 4, 0], codo: 12, prono: 20, mano: 'plana' }, 38, 50)), k(1.5, bolo({ hombro: [60, 14, 0], codo: 20, prono: 40, mano: 'relajada' }, 16, 24)), k(2.4, bolo({ hombro: [8, 14, 0], codo: 20, prono: 76 }, 4, 10)),
]
const TG = 1.56, ZG = 2.35
const cae = (x: number, z: number, d: number, dx: number, dz: number): { tipo: 'cono'; en: V3; color: 'naranja' | 'verde' | 'amarillo'; alto: number; mueve: ClavePieza[] } => ({
  tipo: 'cono', en: [x, 0, z], alto: 0.3, color: x < 0 ? 'verde' : x > 0 ? 'amarillo' : 'naranja',
  mueve: [{ t: 0, p: [x, 0, z], eje: [0, 1, 0] }, { t: TG + d, p: [x, 0, z], eje: [0, 1, 0] }, { t: TG + d + 0.12, p: [x + dx * 0.4, 0.09, z + dz * 0.4], eje: [dx, 0.6, dz] }, { t: TG + d + 0.34, p: [x + dx, 0.1, z + dz], eje: [dx, -0.12, dz] }, { t: 2.4, p: [x + dx, 0.1, z + dz], eje: [dx, -0.12, dz] }],
})

const cic = (n: string) => [fase(0, n, 'ciclica')]
export const COORDINACION_TERCERA: Clip[] = [
  solo('comba-atras', 'yaiza', TS, bota((t) => manoComba(0.72 - 2 * t)), cic('La cuerda baja por detrás: salta al oírla, no al verla'), { utileria: [{ tipo: 'comba', vueltas: -1, fase: 0.72 }], camara: { azimut: 52, elevacion: 5 }, poses: [0.12, 0.36] }),
  pareja('comba-duo', TS, { cuadros: enTodos(bota((t) => manoComba(0.28 + 2 * t)), -DUO) }, { cuadros: enTodos(bota(() => ({ brazo: BRAZOS.caderas })), DUO + 0.12, 180) }, cic('Salten a la vez, con el mismo ritmo'), { utileria: [{ tipo: 'comba', vueltas: 1, fase: 0.28 }], camara: { azimut: 62, elevacion: 6 }, poses: [0.12, 0.36] }),
  solo('escalera-tijera', 'airam', 9 * TE + 0.1, brinca(tij, TE, 0.2), cic('Un pie dentro y otro fuera: salta y cámbialos'), { corte: true, utileria: [{ tipo: 'escalera', en: [x0 - CP / 2, 0, 0.03], giro: 90, peldanos: 5, paso: CP }], camara: { azimut: 20, elevacion: 15 }, poses: [0.9, 1.34] }),
  solo('molinete-pica', 'yaiza', TM, molin, [fase(0, 'Una mano da media vuelta a la pica', 'ciclica'), fase(TM / 2, 'La otra la recibe y completa el giro', 'ciclica')], { utileria: [{ tipo: 'pica', de: [-0.5, 1.08, 0.42], a: [0.5, 1.08, 0.42], color: 'amarillo', mueve: palo }], camara: { azimut: 26, elevacion: 5 }, poses: [0.25, 1.1] }),
  solo('charleston', 'airam', TC * 4, charles, [fase(0, 'Paso adelante y patada al frente', 'ciclica'), fase(TC * 2, 'Paso atrás y toque con la punta', 'ciclica')], { camara: { azimut: 58, elevacion: 6 }, poses: [TC * 0.9, TC * 2.9] }),
  solo('lanza-espalda', 'yaiza', 2.3, porEsp, [fase(0, 'Lleva el balón por detrás de la espalda', 'transicion'), fase(0.8, 'Lánzalo por encima del hombro contrario', 'concentrica'), fase(1.1, 'Búscalo con la mirada y recógelo delante', 'excentrica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.22, en: 'manoD' }, { t: 0.96, en: 'libre', p: [0.02, 1.12, -0.34] }, { t: 1.56, en: 'manos' }] }], camara: { azimut: 64, elevacion: 6 }, poses: [0.78, 1.25] }),
  solo('aro-comba', 'airam', TA, aroC, [fase(0, 'El aro pasa bajo los pies hacia atrás', 'ciclica'), fase(TA / 2, 'Y vuelve hacia delante con otro salto', 'ciclica')], { utileria: [{ tipo: 'aro', en: [0, 0.5, 0.5], diametro: DA, color: 'rojo', mueve: aroK }], camara: { azimut: 58, elevacion: 6 }, poses: [0.1, 0.45] }),
  solo('malabares', 'yaiza', TJ, malab, cic('Lanza una, y cuando llegue arriba lanza la otra'), { utileria: [{ tipo: 'balon', radio: RP, color: 'naranja', vida: [{ t: 0, en: 'libre', p: pR(0.3) }, { t: 0.6, en: 'manoI' }, { t: 0.7, en: 'libre', p: pL(0.3) }, { t: 1.3, en: 'manoD' }] }, { tipo: 'balon', radio: RP, color: 'verde', vida: [{ t: 0.25, en: 'manoI' }, { t: 0.35, en: 'libre', p: pL(0.43) }, { t: 0.95, en: 'manoD' }, { t: 1.05, en: 'libre', p: pR(0.43) }] }], camara: { azimut: 14, elevacion: 4, zoom: 0.88, mira: [0, 0.95, 0.1] }, poses: [0.3, 0.65] }),
  solo('conduccion-pies', 'airam', DC, conduce, cic('Toques cortos: el balón siempre cerca'), { corte: true, utileria: [...[-1.65, -0.52, 0.6, 1.72].map((z, i) => ({ tipo: 'cono' as const, en: [i % 2 ? 0.1 : -0.1, 0, z] as V3 })), { tipo: 'balon', radio: RB, vida: balC }], camara: { azimut: 34, elevacion: 15 }, poses: [1.2, 1.9] }),
  pareja('pase-pies', TPP, { cuadros: enTodos(golpea, -SP) }, { cuadros: enTodos(desfasa(golpea, TPP / 2, TPP), SP, 180) }, [fase(0, 'Golpea con la cara interna del pie', 'concentrica'), fase(0.9, 'Frena el balón acompañándolo hacia atrás', 'excentrica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0.2, en: 'suelo', p: [-0.13, RB, -zB] }, { t: 0.88, en: 'suelo', p: [0.1, RB, zB - 0.02] }, { t: 1.1, en: 'suelo', p: [0.13, RB, zB + 0.06] }, { t: 1.5, en: 'suelo', p: [0.13, RB, zB] }, { t: 2.18, en: 'suelo', p: [-0.1, RB, -zB + 0.02] }, { t: 2.4, en: 'suelo', p: [-0.13, RB, -zB - 0.06] }] }], camara: { azimut: 66, elevacion: 10 }, poses: [0.24, 1.55] }),
  solo('antebrazos-balon', 'yaiza', TAB, ante, [fase(0, 'Brazos estirados: el impulso sale de las piernas', 'concentrica'), fase(0.3, 'Flexiona y espera el balón', 'excentrica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0.04, en: 'libre', p: [0, 1.08, 0.42] }, { t: 0.999 * TAB, en: 'libre', p: [0, 1.06, 0.42] }] }], camara: { azimut: 58, elevacion: 5, zoom: 0.8, mira: [0, 1.05, 0.15] }, poses: [0.05, 0.6] }),
  solo('aro-diana', 'airam', 2.2, diana, [fase(0, 'Mira el cono y balancea el aro', 'excentrica'), fase(0.45, 'Suéltalo plano, a la altura del pecho', 'concentrica'), fase(1, 'Acompaña con la mano hacia el cono', 'transicion')], { corte: true, utileria: [{ tipo: 'cono', en: [0, 0, ZD], alto: 0.3, color: 'naranja' }, { tipo: 'aro', en: [0, 1, 0.5], diametro: RAD0 * 2, color: 'azul', mueve: aroT }], camara: { azimut: 58, elevacion: 9 }, poses: [0.45, 1.1] }),
  solo('bolos-conos', 'yaiza', 2.4, bolos, [fase(0, 'Lleva el balón atrás con el brazo estirado', 'excentrica'), fase(0.5, 'Agáchate y suéltalo a ras de suelo', 'concentrica'), fase(1, 'La mano termina señalando los conos', 'transicion')], { corte: true, utileria: [cae(0, ZG, 0, 0.03, 0.34), cae(0.2, ZG + 0.22, 0.08, 0.3, 0.16), cae(-0.2, ZG + 0.22, 0.1, -0.3, 0.14), { tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD' }, { t: 0.84, en: 'suelo', p: [-0.16, RB, 0.66] }, { t: TG, en: 'suelo', p: [0, RB, ZG - 0.2] }, { t: 2.4, en: 'suelo', p: [0.05, RB, ZG + 1.4] }] }], camara: { azimut: 46, elevacion: 10 }, poses: [0.5, 1.0] }),
]
