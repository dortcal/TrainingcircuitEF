import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import { COLGANDO, DE_PIE, RB, alterno, ang, ciclo, conBalon, espera, fase, fasesAlternas, k, manoComba, manoSuelo, pareja, pisa, solo, suelta, tabla } from '../base'
import { ESTILOS, type Trazado, enCinta, porRecorrido, senda } from '../marcha'
import { bD, dos, enTodos, mano, mezcla, talones } from '../originales/comun'

const E = ESTILOS
type Paso = Trazado['pasos'][number]
const paso = (t: number, lado: 'I' | 'D', dura: number, x: number, z: number, talon0 = 16, talon1 = 50): Paso => ({ t, lado, dura, x, z, giro: 4, talon0, talon1 })

// ------------------------------------------------------------------ salidas

const zCai = senda([[0, 0], [0.45, 0.01], [0.86, 0.17], [1.08, 0.5], [1.3, 1.12], [1.52, 1.92], [1.74, 2.86], [1.96, 3.92], [2.2, 5.15]])
const incC = senda([[0, 0], [0.4, 3], [0.86, 24], [1.1, 32], [1.6, 20], [2.2, 10]])
const caida = porRecorrido(E.sprint, {
  dur: 2.2, en: (t) => ({ x: 0, z: zCai(t), rumbo: 0 }),
  pasos: [paso(-0.4, 'I', 1.53, 0.085, 0.05, 0, 58), paso(-0.4, 'D', 1.3, -0.085, 0.05, 0, 48), paso(0.99, 'D', 0.21, -0.07, 0.48), paso(1.22, 'I', 0.17, 0.065, 1.06), paso(1.43, 'D', 0.155, -0.065, 1.76), paso(1.64, 'I', 0.14, 0.06, 2.6), paso(1.85, 'D', 0.13, -0.06, 3.58), paso(2.05, 'I', 0.13, 0.06, 4.6)],
}, {
  abierto: true, n: 34,
  extra: (t, p) => {
    const i = incC(t), q: Postura = { ...p, pelvis: { ...p.pelvis, inclina: i, y: 0.815 - Math.max(0, t - 0.5) * 0.02 - (t > 0.8 ? 0.02 : 0) }, tronco: [3, 0, t < 0.9 ? 0 : p.tronco?.[2] ?? 0], cabeza: [-i * 0.6, 0, 0] }
    return t < 0.84 ? { ...q, brazoI: COLGANDO, brazoD: COLGANDO } : q
  },
})

const ZM = 0.14
const pecho: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.125, z: -0.28, inclina: 89 }, columna: [-3, -4, -3], cabeza: [-22], pierna: pisa(0.1, -1.06, { giro: 3, talon: 82 }), brazo: manoSuelo(0.24, ZM - 0.02, { gira: 2, codo: [0.5, 0.6, -1] }) }
const zLag = senda([[1.2, 0.04], [1.42, 0.34], [1.64, 0.96], [1.85, 1.72], [2.06, 2.6], [2.26, 3.58], [2.5, 4.9]])
const incL = senda([[1.2, 52], [1.45, 42], [1.9, 24], [2.5, 11]])
const lagCorre = porRecorrido(E.sprint, {
  dur: 2.5, en: (t) => ({ x: 0, z: zLag(t), rumbo: 0 }),
  pasos: [paso(0.6, 'I', 0.82, 0.09, -0.16, 40, 62), paso(0, 'D', 1.0, -0.09, -1.0, 80, 80), paso(1.42, 'D', 0.2, -0.07, 0.42), paso(1.65, 'I', 0.17, 0.065, 1.02), paso(1.86, 'D', 0.15, -0.065, 1.78), paso(2.07, 'I', 0.14, 0.06, 2.66), paso(2.27, 'D', 0.13, -0.06, 3.64)],
}, { abierto: true, n: 40, extra: (t, p) => ({ ...p, pelvis: { ...p.pelvis, inclina: incL(t), y: mezcla(0.6, 0.79, Math.min(1, Math.max(0, (t - 1.2) / 0.6))) }, cabeza: [-incL(t) * 0.6] }) })
const lagarto: Cuadro[] = [
  k(0, pecho), k(0.5, pecho), k(0.72, { ...tabla(0.4, { zPie: -1.03, abre: 0.1 }), brazo: manoSuelo(0.24, ZM, { gira: 2, codo: [0.6, 0.1, -1] }), cabeza: [-20] }),
  k(0.98, { apoyo: 'libre', pelvis: { x: 0, y: 0.5, z: -0.3, inclina: 76 }, tronco: [8], cabeza: [-30], piernaI: pisa(0.09, -0.16, { giro: 3, talon: 40, alza: 0.04 }), piernaD: pisa(-0.1, -1.0, { giro: 3, talon: 74 }), brazo: manoSuelo(0.24, ZM, { gira: 2, codo: [0.6, 0.1, -1] }) }),
  ...lagCorre.filter((c) => c.t >= 1.22),
]

const zFre = senda([[0, 0], [0.24, 0.9], [0.48, 1.85], [0.72, 2.8], [0.98, 3.62], [1.28, 4.2], [1.6, 4.48], [1.9, 4.55], [2.6, 4.55]])
const frena = porRecorrido({ ...E.viva, alto: 0.785 }, {
  dur: 2.6, en: (t) => ({ x: 0, z: zFre(t), rumbo: 0 }),
  pasos: [paso(-0.06, 'I', 0.17, 0.06, 0.12), paso(0.2, 'D', 0.16, -0.06, 1.1), paso(0.45, 'I', 0.16, 0.06, 2.08), paso(0.7, 'D', 0.22, -0.1, 3.14, -8, 44), paso(0.98, 'I', 0.28, 0.12, 4.0, -8, 34), { ...paso(1.3, 'D', 1.5, -0.14, 4.6, -4, 0) }, { ...paso(1.56, 'I', 1.2, 0.14, 4.6, 0, 0) }],
}, { abierto: true, n: 40, extra: (t, p) => { const b = senda([[0.6, 0], [1.0, 0.7], [1.45, 1], [1.85, 0.9], [2.5, 0.25]])(t); return { ...p, pelvis: { ...p.pelvis, y: 0.79 - 0.12 * b, inclina: (p.pelvis?.inclina ?? 0) * (1 - b) + 20 * b }, cabeza: [-16 * b - 4], ...(t > 1.5 ? { brazo: { hombro: [34, 22, 0], codo: 44, prono: 88, mano: 'relajada' } as Brazo, brazoI: undefined, brazoD: undefined } : {}) } } })

// ------------------------------------------------------------------ parejas que corren

const NC = 4, r0 = enCinta(E.viva, { ciclos: NC }), DR = r0.dur
const TE = DR * 0.5
const sigue = (t: number, a: number, b: number, c: number, d: number) => Math.max(0, Math.min(1, t < b ? (t - a) / (b - a) : (d - t) / (d - c)))
const lleva: Cuadro[] = r0.cuadros.map((c) => {
  const e = sigue(c.t, TE - 0.5, TE - 0.16, TE + 0.06, TE + 0.4)
  return { ...c, p: { ...c.p, sitio: { z: -0.47, x: 0.12 }, ...(e > 0.02 ? { brazoD: { hombro: [mezcla(10, 62, e), 4, 0], codo: mezcla(84, 16, e), prono: 84, mano: 'agarre' } as Brazo } : {}) } }
})
const recibe: Cuadro[] = r0.cuadros.map((c) => {
  const e = sigue(c.t, TE - 0.62, TE - 0.28, TE + 0.06, TE + 0.4)
  return { ...c, p: { ...c.p, sitio: { z: 0.42, x: -0.12 }, ...(e > 0.02 ? { brazoI: { hombro: [mezcla(-10, -58, e), 8, 0], codo: mezcla(84, 8, e), prono: mezcla(80, 160, e), mano: 'plana' } as Brazo } : {}) } }
})

const DL = 2.2
const corre = (z0: number, v: number, f: number, toca = false): Cuadro[] => porRecorrido(E.viva, { dur: DL, en: (t) => ({ x: 0, z: z0 + v * t, rumbo: 0 }), pasos: Array.from({ length: 10 }, (_, i): Paso => ({ t: -0.2 + f + i * 0.28, lado: i % 2 ? 'D' : 'I', dura: 0.16 })) }, {
  abierto: true, n: 40, extra: (t, p) => (toca && t > 1.72 ? { ...p, brazoD: { hombro: [mezcla(20, 84, Math.min(1, (t - 1.72) / 0.26)), 0, 0], codo: 12, prono: 96, mano: 'plana' } } : !toca && t > 0.6 && t < 1.2 ? { ...p, cabeza: [-4, 0, 44] } : p),
})

// ------------------------------------------------------------------ velocidad gestual

const base = (fl: number, i = 2): Postura => ({ pierna: pisa(0.14, 0.05, { giro: 9 }), flexion: fl, pelvis: { inclina: i }, tronco: [i * 0.4], cabeza: [-2] })
const enCabeza: Postura = { ...base(5), ...dos(mano([0.095, 0.12, 0.02], [-0.9, -0.4, 0], [-0.3, 0.9, 0], [1, 0.1, 0.2], 'cabeza')) }
const enHombros: Postura = { ...base(7), ...dos(mano([0.155, 0.085, 0.135], [0, -0.35, -1], [0, 1, -0.35], [0.5, -1, 0.3], 'torax')) }
const enRodillas: Postura = { ...base(34, 46), tronco: [20], cabeza: [-26], ...dos(mano([0.135, 0.47, 0.13], [0, -0.15, -1], [0, -1, 0.1], [0.8, 0.2, -0.6])) }
const enPies: Postura = { apoyo: 'libre', pierna: pisa(0.14, 0.05, { giro: 9 }), pelvis: { x: 0, y: 0.52, z: -0.2, inclina: 74 }, tronco: [34], cabeza: [-20], ...dos(mano([0.14, 0.09, 0.1], [0, -1, -0.1], [0, -0.2, 1], [0.8, 0.3, -0.5])) }
const chr: Cuadro[] = [enCabeza, enHombros, enRodillas, enPies].flatMap((p, i) => [k(i * 0.46, p), k(i * 0.46 + 0.14, p)])

const sube = (y: number, x: number, mn: number): Postura => ({
  piernaD: pisa(-0.07, 0.05, { giro: 5, talon: 8 }), piernaI: ang([92, 2, 0], 92, 0), flexion: 10, apoyoEn: 'D', pelvis: { inclina: -2 }, tronco: [mn], cabeza: [4],
  brazoI: mano([0.085 + x, y, 0.24], [-1, 0.1, 0], [0, 0.1, 1], [1, 0, -0.4]), brazoD: mano([0.055 - x, y, 0.24], [1, 0.1, 0], [0, 0.1, 1], [-1, 0, -0.4]),
})
const TPR = 0.44
const abiertos: Postura = { ...base(12), pierna: pisa(0.085, 0.05, { giro: 5, talon: 22 }), brazo: { hombro: [30, 52, 0], codo: 30, prono: 60, mano: 'plana' } }
const bajoR: Cuadro[] = [k(0, abiertos), k(0.17, sube(0.66, 0.1, 14)), k(0.25, sube(0.68, 0.0, 16)), k(0.32, sube(0.68, 0.09, 12))]

const pera = ciclo(0.5, 10, (x) => {
  const m = (s: number, f: number): Brazo => { const w = 2 * Math.PI * (x + f); return mano([s * 0.045, 0.13 + 0.075 * Math.cos(w), 0.28 + 0.075 * Math.sin(w)], [0, -0.6, -0.8], [-s, 0.05, 0], [s, -0.35, 0.1], 'torax', 'puno') }
  return { piernaI: pisa(0.12, 0.14, { giro: 6 }), piernaD: pisa(-0.12, -0.1, { giro: 12, talon: 14 }), flexion: 20, pelvis: { inclina: 4 }, tronco: [4], cabeza: [2], brazoI: m(1, 0), brazoD: m(-1, 0.5) } as Postura
})

// torre de conos
const YC = 0.2
const arrod: Postura = { ...talones(0.94, 18), tronco: [12], cabeza: [12] }
const sobreC = (x: number, y: number, z = 0.36): V3 => [x, y + 0.19, z - 0.01]
const cM = (p: V3): Brazo => mano(p, [0, -0.75, 0.35], [0, -0.35, 1], [0.9, 0.1, -0.6], 'mundo', 'agarre')
const reposo: Brazo = mano([0.13, 0.33, 0.12], [0, -1, 0.1], [0, -0.1, 1], [0.9, 0, -0.6])
const XC = 0.27, NI = 0.055
const torre: Cuadro[] = ((): Cuadro[] => {
  const d = (p: V3) => bD(cM([-p[0], p[1], p[2]]))
  const lado = (I: Brazo, D: Brazo): Postura => ({ ...arrod, brazoI: I, brazoD: D })
  const z: V3 = sobreC(-XC, 0), arr: V3 = [-XC * 0.5, 0.5, 0.35], c1: V3 = sobreC(0, NI), zi: V3 = sobreC(XC, 0), ai: V3 = [XC * 0.5, 0.56, 0.35], c2: V3 = sobreC(0, 2 * NI), R = reposo, RD = bD(reposo)
  return [k(0, lado(R, RD)), k(0.24, lado(cM(zi), d(z))), k(0.3, lado(cM(zi), d(z))), k(0.48, lado(cM(zi), d(arr))), k(0.66, lado(cM(zi), d(c1))), k(0.72, lado(cM(ai), d(c1))), k(0.92, lado(cM(c2), RD)), k(0.98, lado(cM(c2), RD)), k(1.2, lado(R, RD)), k(1.5, lado(R, RD)), k(1.74, lado(cM(c2), RD)), k(1.8, lado(cM(c2), RD)), k(1.98, lado(cM(ai), d(c1))), k(2.16, lado(cM(zi), d(c1))), k(2.22, lado(cM(zi), d(arr))), k(2.42, lado(R, d(z))), k(2.48, lado(R, d(z)))]
})()
const enH = (m: 'manoI' | 'manoD') => ({ p: [0, -0.19, 0.01] as V3, en: m })

// ------------------------------------------------------------------ parejas: dianas, portero y giro

const SD = 0.43
type P2 = [number, number]
const dianas: { i: P2; d: P2; g: 'I' | 'D' }[] = [{ i: [-0.24, 1.3], d: [0.16, 1.16], g: 'I' }, { i: [-0.1, 1.16], d: [0.32, 1.34], g: 'D' }, { i: [-0.34, 1.16], d: [0.12, 1.36], g: 'I' }, { i: [-0.14, 1.34], d: [0.26, 1.15], g: 'D' }]
const TDI = 0.56
const ofrece: Cuadro[] = dianas.flatMap(({ i, d }, n) => { const p: Postura = { ...DE_PIE, ...base(8), brazo: undefined, brazoD: mano([i[0], i[1], SD - 0.014], [0, 0, 1], [0, 1, 0], [-0.7, -1, 0]), brazoI: mano([d[0], d[1], SD - 0.014], [0, 0, 1], [0, 1, 0], [0.7, -1, 0]) }; return [k(n * TDI + 0.02, p), k(n * TDI + 0.4, p)] })
const guard = (l: 1 | -1): Brazo => mano([l * 0.13, 0.03, 0.24], [0, 0, 1], [0, 1, 0.1], [l * 0.8, -1, 0], 'torax')
const ataca: Cuadro[] = dianas.flatMap(({ i, d, g }, n) => {
  // las dianas del compañero quedan en espejo
  const T = g === 'I' ? [-i[0], i[1]] : [-d[0], d[1]], s = T[0] > 0 ? 1 : -1
  const b: Postura = { ...base(18, 6), pierna: undefined, piernaI: pisa(0.13, 0.12, { giro: 6 }), piernaD: pisa(-0.13, -0.08, { giro: 12, talon: 14 }) }
  const to: Brazo = mano([T[0], T[1], SD - 0.016], [0, 0, 1], [0, 1, 0], [s * 0.7, -1, 0])
  const g0: Postura = { ...b, brazoI: guard(1), brazoD: guard(-1) }, hit: Postura = { ...b, tronco: [5, 0, -12 * s], brazoI: s > 0 ? to : guard(1), brazoD: s > 0 ? guard(-1) : to }
  return [k(n * TDI, g0), k(n * TDI + 0.24, hit), k(n * TDI + 0.3, hit)]
})

const XB = 0.72, ZB = 0.38
const alerta = (x: number, tal = 12): Postura => ({ sitio: { x }, pierna: pisa(0.2, 0.05, { giro: 10, talon: tal, alza: 0.04 }), flexion: 46, pelvis: { inclina: 28 }, tronco: [6], cabeza: [-24], brazo: { hombro: [34, 24, 0], codo: 50, prono: 130, mano: 'plana' } })
const para = (y: number, m: Brazo): Postura => ({ apoyo: 'libre', sitio: { x: XB }, pelvis: { x: 0, y, z: -0.2, inclina: 48 }, tronco: [22], cabeza: [-32], pierna: pisa(0.24, 0.05, { giro: 16 }), ...dos(m) })
const cojeB: Brazo = mano([RB, RB + 0.02, ZB], [-1, 0.1, -0.2], [0, -0.7, 0.7], [0.7, 0.2, -0.8], 'mundo', 'balon')
const portero: Cuadro[] = [k(0, alerta(0)), k(0.35, { ...alerta(0), flexion: 40 }), k(0.7, alerta(0)), k(0.95, alerta(0.3, 26)), k(1.2, alerta(XB, 18)), k(1.42, para(0.42, mano([0.14, 0.16, ZB + 0.06], [-0.6, 0, 0.8], [0, -0.7, 0.7], [0.7, 0.2, -0.8], 'mundo', 'balon'))), k(1.56, para(0.4, cojeB)), k(1.9, para(0.4, cojeB)), k(2.5, { ...alerta(XB, 0), flexion: 20, pelvis: { inclina: 8 }, tronco: [4], cabeza: [-6], brazo: undefined, ...conBalon(-0.1, 0.24, 0, RB) })]
const rodador = (b: Brazo, i: number, fl: number): Postura => ({ sitio: { z: 2.6, rumbo: 180 }, piernaI: pisa(0.12, 0.3, { giro: 4 }), piernaD: pisa(-0.12, -0.24, { giro: 8, talon: 40 }), flexion: fl, apoyoEn: 'I', pelvis: { inclina: i }, tronco: [i * 0.45], cabeza: [-i * 0.9], brazoI: { hombro: [10, 30, 0], codo: 30, prono: 84 }, brazoD: b })
const rueda: Cuadro[] = [k(0, rodador({ hombro: [10, 12, 0], codo: 16, prono: 10, mano: 'balon' }, 12, 20)), k(0.38, rodador({ hombro: [-44, 14, 0], codo: 6, prono: 10, mano: 'balon' }, 34, 48)), k(0.66, rodador(mano([-0.18, 0.1, 0.5], [0, 0.4, 0.9], [0, -0.8, 0.5], [-0.6, 0.4, -0.8], 'mundo', 'balon'), 48, 66)), k(0.84, rodador({ hombro: [96, 6, 0], codo: 12, prono: 20, mano: 'plana' }, 40, 54)), k(1.5, rodador({ hombro: [20, 14, 0], codo: 16, prono: 60 }, 8, 14)), k(2.5, rodador({ hombro: [10, 12, 0], codo: 16, prono: 70 }, 6, 12))]

const ZG = 2.5
const tumbo = (r: number, fl: number, o: Partial<Postura> = {}): Postura => ({ sitio: { rumbo: r }, pierna: pisa(0.12, 0.04, { giro: 7, talon: 14, alza: 0.05 }), flexion: fl, pelvis: { inclina: 8 }, tronco: [4], cabeza: [-4], brazo: { hombro: [34, 18, 0], codo: 78, prono: 80, mano: 'relajada' }, ...o })
const gira: Cuadro[] = [
  k(0, tumbo(0, 20)), k(0.3, tumbo(0, 16)), k(0.6, tumbo(0, 22)), k(0.76, tumbo(44, 24, { cabeza: [-4, 0, 50] })), k(0.9, tumbo(108, 20, { cabeza: [-4, 0, 40] })), k(1.04, tumbo(164, 24, { ...espera({}, 0.34), brazo: undefined, cabeza: [-6, 0, 10] })), k(1.18, tumbo(180, 26, { ...espera({}, 0.36), brazo: undefined })),
  k(1.32, tumbo(180, 30, { ...conBalon(-0.02, 0.32, 0, RB), brazo: undefined })), k(1.6, tumbo(180, 22, { ...conBalon(-0.08, 0.24, 0, RB), brazo: undefined })), k(2.3, tumbo(180, 12, { ...conBalon(-0.08, 0.24, 0, RB), brazo: undefined })),
]
const pasaB = (z: number, i: number, fl: number): Postura => ({ piernaI: pisa(0.1, 0.17, { giro: 4 }), piernaD: pisa(-0.11, -0.13, { giro: 10, talon: 10 }), flexion: fl, apoyoEn: 'I', pelvis: { inclina: i * 0.4 }, tronco: [i * 0.6], cabeza: [-4], ...conBalon(-0.04, z, 0, RB) })
const lanza: Cuadro[] = [k(0, pasaB(0.2, 2, 14)), k(0.5, pasaB(0.19, 0, 22)), k(0.72, pasaB(0.36, 12, 14)), k(0.84, suelta(pasaB(0.4, 14, 14))), k(1.3, { ...pasaB(0.3, 2, 10), ...dos(COLGANDO) }), k(2.3, { ...pasaB(0.3, 2, 8), ...dos(COLGANDO) })]

const comba = enCinta({ ...E.suave, paso: 0.35, delante: 0.16, detras: -0.24 }, { extra: (x) => ({ ...manoComba(x - 0.42), brazo: undefined, tronco: [2, 0, 0], cabeza: [-4] }) })

export const VELOCIDAD_TERCERA: Clip[] = [
  solo('salida-caida', 'airam', 2.2, caida, [fase(0, 'De pie, cuerpo recto como una tabla', 'isometrica'), fase(0.45, 'Déjate caer hacia delante sin doblar la cadera', 'transicion'), fase(0.92, 'Mete el pie y acelera antes de caerte', 'concentrica')], { corte: true, utileria: [{ tipo: 'linea', de: [-0.5, 0, 0.14], a: [0.5, 0, 0.14], color: 'blanco' }], camara: { azimut: 76, elevacion: 6, sigue: true }, poses: [0.2, 0.84, 1.7] }),
  solo('salida-lagarto', 'yaiza', 2.5, lagarto, [fase(0, 'Boca abajo, con las manos junto a los hombros', 'isometrica'), fase(0.5, 'A la señal, empuja el suelo', 'concentrica'), fase(0.85, 'Mete un pie debajo del cuerpo', 'transicion'), fase(1.3, 'Sal con el tronco inclinado', 'concentrica')], { corte: true, camara: { azimut: 70, elevacion: 8, sigue: true }, poses: [0.2, 0.98, 1.9] }),
  pareja('relevo-testigo', DR, { cuadros: lleva }, { cuadros: recibe }, [fase(0, 'Corran a la misma velocidad', 'ciclica'), fase(TE - 0.55, 'Mano atrás y abierta, sin mirar', 'transicion'), fase(TE - 0.1, 'Entrega el testigo en la palma', 'transicion'), fase(TE + 0.35, 'Sigue acelerando', 'ciclica')], { corte: true, cinta: r0.cinta, utileria: [{ tipo: 'pica', de: [0, 0, 0], a: [0, 0.3, 0], color: 'rojo', mueve: [{ t: 0, p: [0, 0.05, 0.04], eje: [0, 1, 0.5], en: 'manoD' }, { t: TE - 0.1, p: [0, 0.02, 0.07], eje: [0, 0.5, 1], en: 'manoD' }, { t: TE + 0.04, p: [0, 0.0, -0.05], eje: [0, 0.5, 1], en: 'manoI2' }, { t: TE + 0.4, p: [0, 0.05, 0.04], eje: [0, 1, 0.5], en: 'manoI2' }, { t: DR, p: [0, 0.05, 0.04], eje: [0, 1, 0.5], en: 'manoI2' }] }], camara: { azimut: 72, elevacion: 7 }, poses: [0.3, TE - 0.05, 2.1] }),
  pareja('liebre-galgo', DL, { cuadros: corre(-0.4, 3.0, 0) }, { cuadros: corre(-1.85, 3.36, 0.1, true) }, [fase(0, 'La liebre sale con ventaja', 'ciclica'), fase(0.7, 'El galgo recorta distancia', 'ciclica'), fase(1.75, 'Toca la espalda con la mano abierta', 'transicion')], { corte: true, camara: { azimut: 64, elevacion: 8, sigue: true }, poses: [0.4, 1.2, 2.05] }),
  solo('cabeza-hombros', 'yaiza', 1.84, chr, [fase(0, 'Cabeza', 'ciclica'), fase(0.4, 'Hombros', 'ciclica'), fase(0.86, 'Rodillas', 'ciclica'), fase(1.3, 'Pies', 'ciclica')], { camara: { azimut: 38, elevacion: 7 }, poses: [0.07, 0.53, 0.99, 1.45] }),
  solo('palmada-rodilla', 'airam', TPR * 2, alterno(bajoR, TPR), fasesAlternas([fase(0, 'Sube la rodilla y da la palmada por debajo', 'ciclica')], TPR), { camara: { azimut: 46, elevacion: 5 }, poses: [0.25, 0.69] }),
  solo('pera-rapida', 'yaiza', 0.5, pera, [fase(0, 'Un puño persigue al otro en círculos pequeños', 'ciclica')], { camara: { azimut: 48, elevacion: 5 }, poses: [0, 0.25] }),
  solo('torre-conos', 'airam', 2.7, torre, [fase(0, 'Una mano lleva su cono al centro', 'transicion'), fase(0.68, 'La otra completa la torre', 'transicion'), fase(1.5, 'Desmonta: cada cono a su sitio', 'transicion')], {
    utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.0], largo: 1.3, ancho: 1.1 },
      { tipo: 'cono', en: [0, 0.03, 0.36], alto: YC, color: 'amarillo' },
      { tipo: 'cono', en: [-XC, 0.03, 0.36], alto: YC, color: 'rojo', mueve: [{ t: 0, p: [-XC, 0.03, 0.36] }, { t: 0.29, p: [-XC, 0.03, 0.36] }, { t: 0.32, ...enH('manoD') }, { t: 0.66, ...enH('manoD') }, { t: 0.69, p: [0, 0.03 + NI, 0.36] }, { t: 1.97, p: [0, 0.03 + NI, 0.36] }, { t: 2.17, ...enH('manoD') }, { t: 2.42, ...enH('manoD') }, { t: 2.45, p: [-XC, 0.03, 0.36] }] },
      { tipo: 'cono', en: [XC, 0.03, 0.36], alto: YC, color: 'naranja', mueve: [{ t: 0, p: [XC, 0.03, 0.36] }, { t: 0.65, p: [XC, 0.03, 0.36] }, { t: 0.68, ...enH('manoI') }, { t: 0.92, ...enH('manoI') }, { t: 0.95, p: [0, 0.03 + 2 * NI, 0.36] }, { t: 1.77, p: [0, 0.03 + 2 * NI, 0.36] }, { t: 1.8, ...enH('manoI') }, { t: 2.16, ...enH('manoI') }, { t: 2.19, p: [XC, 0.03, 0.36] }] }],
    camara: { azimut: 30, elevacion: 16 }, poses: [0.48, 0.98],
  }),
  pareja('palmas-diana', TDI * 4, { cuadros: enTodos(ataca, -SD) }, { cuadros: enTodos(ofrece, SD, 180) }, [fase(0, 'Una persona cambia las palmas de sitio', 'transicion'), fase(0.2, 'La otra toca solo la palma que queda a su alcance', 'ciclica')], { camara: { azimut: 62, elevacion: 7 }, poses: [0.27, 0.83] }),
  pareja('portero-rodado', 2.5, { cuadros: portero }, { cuadros: rueda }, [fase(0, 'Piernas flexionadas y manos abiertas', 'isometrica'), fase(0.7, 'Lee la dirección y desplázate de lado', 'concentrica'), fase(1.3, 'Baja la cadera y para el balón con las dos manos', 'excentrica')], { corte: true, utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD2' }, { t: 0.66, en: 'suelo', p: [0.2, RB, 2.0] }, { t: 1.54, en: 'suelo', p: [XB, RB, ZB] }, { t: 1.9, en: 'manos' }] }], camara: { azimut: 52, elevacion: 10 }, poses: [0.3, 0.95, 1.7] }),
  solo('frenada-tres', 'yaiza', 2.6, frena, [fase(0, 'Llega con velocidad', 'ciclica'), fase(0.7, 'Tres apoyos para frenar, cada vez más bajos', 'excentrica'), fase(1.55, 'Quieto antes de la línea', 'isometrica')], { corte: true, utileria: [{ tipo: 'linea', de: [-0.7, 0, 4.86], a: [0.7, 0, 4.86], color: 'blanco' }], camara: { azimut: 68, elevacion: 8, sigue: true }, poses: [0.3, 1.1, 1.8] }),
  pareja('gira-atrapa', 2.3, { cuadros: gira }, { cuadros: enTodos(lanza, -ZG) }, [fase(0, 'De espaldas a quien lanza, sin mirar', 'isometrica'), fase(0.62, 'A la voz, media vuelta: primero la cabeza', 'concentrica'), fase(1.15, 'Encuentra el balón y atrápalo', 'excentrica')], { corte: true, utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos2' }, { t: 0.76, en: 'libre', p: [0, 1.06, -ZG + 0.5] }, { t: 1.3, en: 'manos' }] }], camara: { azimut: 76, elevacion: 8 }, poses: [0.3, 0.9, 1.35] }),
  solo('comba-carrera', 'airam', comba.dur, comba.cuadros, [fase(0, 'Una vuelta de cuerda por cada dos pasos', 'ciclica')], { cinta: comba.cinta, utileria: [{ tipo: 'comba', vueltas: 1, fase: 0.58 }], camara: { azimut: 58, elevacion: 6 }, poses: [0.1, 0.45] }),
]
