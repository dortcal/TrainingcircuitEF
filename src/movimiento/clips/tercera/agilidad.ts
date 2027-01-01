import type { Clip, Cuadro } from '../../clip'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { RB, alterno, ang, ciclo, conBalon, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo } from '../base'
import { type Bote, ESTILOS as E, aSaltos, porRecorrido, ritmo, senda } from '../marcha'
import { RAD, bD, dos, en, enTodos, mano, mezcla, pata } from '../originales/comun'

const PI2 = 2 * Math.PI

// ------------------------------------------------------------------ conos

const XC = 0.62, ZCO = 0.34
const bajo = (x: number, o: Partial<Postura>): Postura => ({ apoyo: 'libre', sitio: { x }, pelvis: { x: 0, y: 0.5, z: -0.16, inclina: 46 }, tronco: [12], cabeza: [-16], pierna: pisa(0.24, 0.02, { giro: 16 }), ...o })
const alta = (x: number, o: Partial<Postura>, ta = 14): Postura => ({ sitio: { x }, pierna: pisa(0.18, 0.02, { giro: 10, talon: ta, alza: 0.05 }), flexion: 30, pelvis: { inclina: 16 }, tronco: [4], cabeza: [-8], ...o })
const libreB: Brazo = { hombro: [24, 34, 0], codo: 50, prono: 84, mano: 'relajada' }
const alC: Brazo = mano([-0.02, 0.26, ZCO - 0.02], [0, -0.75, 0.35], [0, -0.35, 1], [0.9, 0.1, -0.6], 'mundo', 'agarre')
const llevaC: Brazo = mano([0.1, 0.95, 0.34], [0, -0.75, 0.35], [0, -0.35, 1], [0.9, -0.6, -0.4], 'mundo', 'agarre')
const mit: Cuadro[] = [
  k(0, bajo(XC, { brazoI: alC, brazoD: bD(libreB) })), k(0.12, bajo(XC, { brazoI: alC, brazoD: bD(libreB) })), k(0.42, alta(XC * 0.75, { brazoI: llevaC, brazoD: bD(libreB) }, 30)), k(0.66, alta(0, { brazoI: llevaC, brazoD: bD(libreB) }, 4)), k(0.9, alta(-XC * 0.7, { brazoI: llevaC, brazoD: bD(libreB) }, 26)),
  k(1.2, bajo(-XC, { brazoI: alC, brazoD: bD(libreB) })), k(1.3, bajo(-XC, { brazoI: alC, brazoD: bD(libreB) })), k(1.6, { ...alta(-XC, { brazo: libreB }, 20), flexion: 12, pelvis: { inclina: 6 } }),
]
const TCO = 1.95
// Tras dejar el cono, lo recoge la otra mano: la segunda mitad es el reflejo de la primera
const conoV: ClavePieza[] = [
  { t: 0, p: [XC, 0, ZCO], eje: [0, 1, 0] }, { t: 0.12, p: [XC, 0, ZCO], eje: [0, 1, 0] }, { t: 0.16, p: [0, -0.26, 0.02], eje: [0, 1, 0], en: 'manoI' }, { t: 1.18, p: [0, -0.26, 0.02], eje: [0, 1, 0], en: 'manoI' }, { t: 1.22, p: [-XC, 0, ZCO], eje: [0, 1, 0] },
  { t: TCO + 0.12, p: [-XC, 0, ZCO], eje: [0, 1, 0] }, { t: TCO + 0.16, p: [0, -0.26, 0.02], eje: [0, 1, 0], en: 'manoD' }, { t: TCO + 1.18, p: [0, -0.26, 0.02], eje: [0, 1, 0], en: 'manoD' }, { t: TCO + 1.22, p: [XC, 0, ZCO], eje: [0, 1, 0] },
]

const DO = 4.8, ZO = 0.95
const enO = (t: number) => { const w = (PI2 * t) / DO; return { x: 0.62 * Math.sin(2 * w), z: 1.55 * Math.sin(w) } }
const ruO = (t: number): number => { const h = 0.02, a = enO(t - h), b = enO(t + h); return Math.atan2(b.x - a.x, b.z - a.z) / RAD }
const rumbosO = (() => { const n = 240, r = [ruO(0)]; for (let i = 1; i <= n; i++) { let v = ruO((i / n) * DO); while (v - r[i - 1] > 180) v -= 360; while (v - r[i - 1] < -180) v += 360; r.push(v) } return (t: number) => { const u = (((t % DO) + DO) % DO) / DO * n, i = Math.floor(u); return mezcla(r[i], r[Math.min(n, i + 1)], u - i) } })()
const ochoC = porRecorrido({ ...E.suave, paso: 0.3, alto: 0.77 }, { dur: DO, en: (t) => ({ ...enO(t), rumbo: rumbosO(t) }), pasos: ritmo(DO, 16, 0.6) }, { n: 80 })

const fintaX = senda([[0, 0], [0.5, 0], [0.86, 0.3], [1.0, 0.31], [1.4, -0.4], [1.8, -0.62], [2.3, -0.62]]), fintaZ = senda([[0, -2], [0.5, -0.85], [0.86, -0.38], [1.0, -0.3], [1.4, 0.32], [1.8, 1.3], [2.3, 2.9]])
const pf = (t: number, lado: 'I' | 'D', dura: number, x: number, z: number, giro = 4, t0 = 10, t1 = 46) => ({ t, lado, dura, x, z, giro, talon0: t0, talon1: t1 })
const finta = porRecorrido({ ...E.viva, alto: 0.775 }, {
  dur: 2.3, en: (t) => ({ x: fintaX(t), z: fintaZ(t), rumbo: 0 }),
  pasos: [pf(-0.05, 'I', 0.18, 0.06, -1.95), pf(0.22, 'D', 0.18, -0.06, -1.35), pf(0.48, 'D', 0.01, -0.06, -1.3), pf(0.48, 'I', 0.0101, 0.06, -0.8), pf(0.52, 'D', 0.2, -0.05, -0.72), pf(0.8, 'I', 0.34, 0.62, -0.24, -10, 8, 40), pf(1.2, 'D', 0.18, -0.34, 0.1, 20), pf(1.45, 'I', 0.17, -0.4, 0.55), pf(1.68, 'D', 0.16, -0.68, 1.12), pf(1.9, 'I', 0.15, -0.56, 1.78), pf(2.11, 'D', 0.14, -0.68, 2.45)].filter((p) => p.dura > 0.02),
}, { abierto: true, n: 44, extra: (t, p) => { const b = Math.max(0, 1 - Math.abs(t - 0.95) / 0.3); return { ...p, pelvis: { ...p.pelvis, y: (p.pelvis!.y ?? 0.77) - 0.09 * b }, tronco: [(p.tronco?.[0] ?? 0) + 8 * b, 12 * b, -10 * b], cabeza: [-8, 0, 0] } } })

// ------------------------------------------------------------------ suelo

const bola = (z: number, i: number, flex: number, rod: number, o: Partial<Postura> = {}): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z, inclina: i }, columna: [17, 17, 12], cabeza: [30], pierna: ang([flex, 8, 0], rod, -10), ...o })
const MV = 0.34
const volt: Cuadro[] = [
  k(0, { pierna: pisa(0.09, -0.3, { giro: 4 }), flexion: 6, pelvis: { z: undefined }, cabeza: [0], brazo: { hombro: [80, 6, 0], codo: 8, prono: 90, mano: 'plana' } }),
  k(0.55, { apoyo: 'libre', pierna: pisa(0.09, -0.3, { giro: 4, talon: 34 }), pelvis: { x: 0, y: 0.4, z: -0.42, inclina: 66 }, tronco: [14], cabeza: [10], brazo: manoSuelo(0.2, MV, { gira: 2, codo: [0.8, 0, -0.6] }) }),
  k(0.9, { apoyo: 'libre', pierna: pisa(0.09, -0.3, { giro: 4, talon: 58 }), pelvis: { x: 0, y: 0.66, z: -0.02, inclina: 128 }, columna: [14, 14, 10], cabeza: [44], brazo: manoSuelo(0.2, MV, { gira: 2, codo: [0.9, 0.2, -0.3] }) }),
  k(1.14, bola(0.44, 186, 84, 50, { brazo: manoSuelo(0.22, MV, { gira: 2, codo: [0.9, 0.2, 0] }) })), k(1.34, bola(0.84, 228, 104, 96, { brazo: { hombro: [90, 14, 0], codo: 30, prono: 90, mano: 'plana' } })), k(1.54, bola(1.08, 274, 120, 128, { brazo: { hombro: [84, 10, 0], codo: 40, prono: 90, mano: 'plana' } })),
  k(1.74, bola(1.28, 322, 124, 128, { brazo: { hombro: [88, 6, 0], codo: 16, prono: 90, mano: 'plana' } })),
  k(1.98, { apoyo: 'libre', pierna: pisa(0.1, 1.62, { giro: 6, talon: 12 }), pelvis: { x: 0, y: 0.34, z: 1.44, inclina: 408 }, tronco: [12], cabeza: [-20], brazo: { hombro: [92, 6, 0], codo: 8, prono: 90, mano: 'plana' } }),
  k(2.5, { apoyo: 'libre', pierna: pisa(0.1, 1.62, { giro: 6 }), pelvis: { x: 0, y: 0.815, z: 1.59, inclina: 362 }, cabeza: [-2], brazo: { hombro: [172, 8, 0], codo: 8, prono: 80, mano: 'plana' } }), k(2.9, { apoyo: 'libre', pierna: pisa(0.1, 1.62, { giro: 6 }), pelvis: { x: 0, y: 0.815, z: 1.59, inclina: 362 }, cabeza: [-2], brazo: { hombro: [172, 8, 0], codo: 8, prono: 80, mano: 'plana' } }),
]
delete volt[0].p.pelvis

/** El cuerpo gira como los radios de una rueda: mano, mano, pie, pie. */
const ruedaL = (g: number, x: number, ab = 42, o: Partial<Postura> = {}): Postura => ({ apoyo: 'cuerpo', pelvis: { x, z: 0, ladea: g, inclina: 0 }, tronco: [0], cabeza: [-16], pierna: ang([0, ab, 10], 3, -18), brazo: { hombro: [176, 30, 0], codo: 4, prono: 90, mano: 'plana', muneca: 20 }, ...o })
const rl: Cuadro[] = [
  k(0, { ...ruedaL(0, -1.15, 6), pierna: ang([0, 5, 10], 3, 0) }), k(0.4, ruedaL(4, -1.02, 20, { piernaI: ang([30, 26, 20], 16, -10), piernaD: ang([0, 8, 10], 3, -6), pierna: undefined })),
  ...[34, 70, 108, 146, 180, 214, 252, 290, 326].map((g, i) => k(0.64 + i * 0.1, ruedaL(g, -0.82 + (g - 34) * 0.0061, 40 + 8 * Math.sin(g * RAD)))),
  k(1.72, ruedaL(356, 1.1, 20)), k(1.98, { ...ruedaL(360, 1.16, 8), pierna: ang([0, 8, 10], 4, 0) }), k(2.4, { ...ruedaL(360, 1.16, 8), pierna: ang([0, 8, 10], 4, 0) }),
]

const TR = 1.5
const reptar = ciclo(TR, 16, (x) => {
  const br = (l: 1 | -1, d: number): Brazo => { const q = pata(x, d, 0.3, 0.6); return { codoEn: [l * 0.27, 0.04 + 0.05 * q.y, 0.34 + q.d], antebrazo: [-l * 0.55, 0.06 + 0.1 * q.y, 1], palma: [0, -1, 0], mano: 'plana' } }
  const pr = (d: number) => { const q = pata(x, d, 1, 0.6).d + 0.5; return ang([2 + 60 * q, 8 + 56 * q, 8 + 30 * q], 8 + 80 * q, -40) }
  const w = PI2 * x
  return { apoyo: 'libre', pelvis: { x: 0.02 * Math.sin(w), y: 0.185, z: 0, inclina: 89, ladea: 7 * Math.sin(w), gira: 5 * Math.cos(w) }, tronco: [-16, -8 * Math.sin(w), 0], cabeza: [-16], brazoI: br(1, 0), brazoD: br(-1, 0.5), piernaI: pr(0.5), piernaD: pr(0) } as Postura
})

const TLA = 1.9
const laga = ciclo(TLA, 18, (x) => {
  const V = 0.38, w = PI2 * x
  const m = (l: 1 | -1, d: number): Brazo => { const q = pata(x, d, V, 0.64); return manoSuelo(l * 0.26, 0.37 + q.d, { gira: l * 6, y: 0.07 * q.y, codo: [l * 0.9, 0.35, -0.7] }) }
  const p = (l: 1 | -1, d: number) => { const q = pata(x, d, V, 0.64); return pisa(l * mezcla(0.24, 0.4, q.d / V + 0.5), -0.62 + q.d, { giro: 24, talon: mezcla(74, 46, q.d / V + 0.5), y: 0.07 * q.y, rodilla: [l * 1, 0.2, 0.6] }) }
  return { apoyo: 'libre', pelvis: { x: 0.03 * Math.sin(w), y: 0.375, z: 0, inclina: 85, gira: 9 * Math.cos(w) }, tronco: [0, 10 * Math.cos(w), 0], cabeza: [-20], brazoI: m(1, 0), brazoD: m(-1, 0.5), piernaI: p(1, 0.5), piernaD: p(-1, 0) } as Postura
})

// ------------------------------------------------------------------ parejas

const roca: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.235, z: -0.2, inclina: 86 }, columna: [16, 14, 8], cabeza: [34], pierna: ang([136, 8, 0], 140, -50), brazo: { codoEn: [0.19, 0.04, 0.16], antebrazo: [-0.5, 0.03, 0.8], palma: [0, -1, 0], mano: 'plana' } }
const sobreR = (z: number): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([0.12, 0.47, z], [0, -1, 0.05], [0.25, -0.1, 1], [0.8, 0.2, -0.6]))
const abreP = (y: number, z: number, inc: number, m: number | null, flex = 70): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z, inclina: inc }, tronco: [10], cabeza: [-20], pierna: ang([flex, 52, 10], 24, -20), ...(m === null ? { brazo: { hombro: [64, 26, 0], codo: 20, prono: 90, mano: 'plana' } as Brazo } : sobreR(m)) })
const cerca = (z: number, fl: number, tal: number, o: Partial<Postura> = {}): Postura => ({ apoyo: 'pies', pierna: pisa(0.13, z, { giro: 4, talon: tal }), flexion: fl, pelvis: { inclina: fl * 0.6 }, cabeza: [-4], brazo: { hombro: [30, 14, 0], codo: 40, prono: 90, mano: 'plana' }, ...o })
const pido: Cuadro[] = [
  k(0, cerca(-0.86, 8, 0)), k(0.34, cerca(-0.86, 40, 12, { brazo: { hombro: [-20, 16, 0], codo: 20, prono: 90, mano: 'plana' } })), k(0.58, { apoyo: 'libre', pelvis: { x: 0, y: 0.84, z: -0.62, inclina: 46 }, tronco: [10], cabeza: [-16], pierna: pisa(0.14, -0.86, { giro: 4, talon: 52 }), ...sobreR(-0.02) }, true),
  k(0.72, abreP(0.95, -0.38, 56, -0.02, 62), true), k(0.86, abreP(0.99, -0.08, 46, -0.02, 84), true), k(1.0, abreP(0.93, 0.26, 22, null, 72), true),
  k(1.14, { apoyo: 'libre', pelvis: { x: 0, y: 0.8, z: 0.54, inclina: 14 }, cabeza: [-2], pierna: pisa(0.18, 0.68, { giro: 6, talon: 26 }), brazo: { hombro: [60, 26, 0], codo: 24, prono: 90, mano: 'plana' } }), k(1.34, cerca(0.68, 44, 2, { pierna: pisa(0.18, 0.68, { giro: 6 }), brazo: { hombro: [64, 24, 0], codo: 20, prono: 90, mano: 'plana' } })), k(1.8, cerca(0.68, 10, 0, { pierna: pisa(0.18, 0.68, { giro: 6 }) })), k(2.3, cerca(0.68, 6, 0, { pierna: pisa(0.18, 0.68, { giro: 6 }) })),
]

const TSB = 2.4, ZR = 2.3
const salta: Bote[] = [{ t: -0.6, dura: 0.95, x: 0, z: 0, pies: '2', abre: 0.1 }, { t: 0.52, dura: 0.16, x: 0, z: 0, pies: '2', abre: 0.1 }, { t: 0.84, dura: 0.24, x: 0, z: 0, pies: '2', abre: 0.1 }, { t: 1.52, dura: 0.24, x: 0, z: 0, pies: '2', abre: 0.1 }, { t: 1.96, dura: 0.9, x: 0, z: 0, pies: '2', abre: 0.1 }]
const saltaB = aSaltos(salta, { dur: TSB, abierto: true, recoge: 42, inclina: 10, extra: (_t, p) => ({ ...p, cabeza: [10] }) })
const rod = (b: Brazo, i: number, fl: number): Postura => ({ piernaI: pisa(0.12, 0.3, { giro: 4 }), piernaD: pisa(-0.12, -0.24, { giro: 8, talon: 40 }), flexion: fl, apoyoEn: 'I', pelvis: { inclina: i }, tronco: [i * 0.45], cabeza: [-i * 0.9], brazoI: { hombro: [10, 30, 0], codo: 30, prono: 84 }, brazoD: b })
const rodador: Cuadro[] = [k(0, rod({ hombro: [-20, 12, 0], codo: 10, prono: 10, mano: 'balon' }, 20, 30)), k(0.24, rod({ hombro: [-44, 14, 0], codo: 6, prono: 10, mano: 'balon' }, 34, 48)), k(0.52, rod(mano([-0.18, 0.1, 0.5], [0, 0.4, 0.9], [0, -0.8, 0.5], [-0.6, 0.4, -0.8], 'mundo', 'balon'), 48, 66)), k(0.7, rod({ hombro: [96, 6, 0], codo: 12, prono: 20, mano: 'plana' }, 40, 54)), k(1.2, rod({ hombro: [20, 14, 0], codo: 16, prono: 60 }, 8, 14)), k(2.4, rod({ hombro: [10, 12, 0], codo: 16, prono: 76 }, 8, 12))]

// ------------------------------------------------------------------ pivote

const PX = 0.15
const pv = (r: number, o: { fl?: number; b?: [number, number, number]; paso?: number; talI?: number; alza?: number } = {}): Postura => {
  const a = r * RAD, c = Math.cos(a), s = Math.sin(a)
  // el pie izquierdo no se mueve del punto (0, 0): el cuerpo gira a su alrededor
  const bx = -PX * c - 0.05 * s, bz = PX * s - 0.05 * c, P = (x: number, z: number): [number, number] => [x * c + z * s + bx, -x * s + z * c + bz]
  return {
    sitio: { x: bx, z: bz, rumbo: r }, piernaI: pisa(0, 0, { mundo: true, giro: r, talon: o.talI ?? 0 }), piernaD: pisa(...P(-0.2, 0.05 + (o.paso ?? 0)), { mundo: true, giro: -r + 8, talon: (o.alza ?? 0) > 0 ? 20 : 4, y: o.alza ?? 0 }),
    apoyo: 'libre', pelvis: { x: 0, y: 0.69 - (o.fl ?? 0), z: -0.04 + (o.paso ?? 0) * 0.3, inclina: 18 }, tronco: [6], cabeza: [-16], ...conBalon(...((o.b ?? [-0.1, 0.25, 0]) as [number, number, number]), RB),
  }
}
const piv: Cuadro[] = [
  k(0, pv(0)), k(0.35, pv(0, { paso: 0.34, b: [0.0, 0.34, -0.12], fl: 0.03 })), k(0.55, pv(0, { paso: 0.34, b: [0.0, 0.34, -0.12], fl: 0.03 })), k(0.85, pv(-50, { alza: 0.06, talI: 16 })), k(1.1, pv(-100, { alza: 0.05, talI: 16 })), k(1.35, pv(-130, { paso: 0.24, fl: 0.02 })), k(1.65, pv(-130, { paso: 0.24, fl: 0.03, b: [0.02, 0.33, 0.12] })),
  k(1.95, pv(-80, { alza: 0.06, talI: 16 })), k(2.25, pv(-30, { alza: 0.05, talI: 14 })), k(2.5, pv(0)),
]

const TSE = 2.0
const serp: Bote[] = [{ t: -0.1, dura: 0.24, x: -0.3, z: 0, pies: '2', abre: 0.09 }, { t: 0.4, dura: 0.24, x: 0.3, z: 0.08, pies: '2', abre: 0.09 }, { t: 0.9, dura: 0.24, x: -0.3, z: 0, pies: '2', abre: 0.09 }, { t: 1.4, dura: 0.24, x: 0.3, z: -0.08, pies: '2', abre: 0.09 }]
const serpJ = aSaltos(serp, { dur: TSE, recoge: 22, inclina: 10, extra: (_t, p) => ({ ...p, cabeza: [12] }) })
const agita = ciclo(TSE, 16, (x) => { const w = PI2 * 4 * x; return { apoyo: 'libre', pelvis: { x: 0, y: 0.36, z: -0.14, inclina: 34 }, tronco: [8], cabeza: [-20], pierna: pisa(0.2, 0.05, { giro: 18, talon: 22 }), brazoD: mano([-0.04 + 0.11 * Math.sin(w), 0.16, 0.44], [0.9, 0, 0.1], [0, -0.3, 1], [-0.8, 0, -0.6], 'mundo', 'agarre'), brazoI: mano([0.24, 0.42, 0.18], [0, -1, 0], [-0.1, -0.2, 1], [0.9, 0.2, -0.4]) } as Postura })

export const AGILIDAD_TERCERA: Clip[] = [
  solo('cosecha-conos', 'yaiza', TCO * 2, alterno(mit, TCO), fasesAlternas([fase(0, 'Baja con las piernas y recoge el cono', 'excentrica'), fase(0.35, 'Desplázate de lado, sin cruzar los pies', 'ciclica'), fase(1.05, 'Déjalo de pie al otro lado', 'excentrica')], TCO), { utileria: [{ tipo: 'cono', en: [XC, 0, ZCO], alto: 0.26, color: 'naranja', mueve: conoV }], camara: { azimut: 16, elevacion: 9 }, poses: [0.05, 0.66, 1.25] }),
  solo('ocho-conos', 'airam', DO, ochoC, [fase(0, 'Inclínate hacia el cono que rodeas', 'ciclica')], { utileria: [{ tipo: 'cono', en: [0, 0, ZO] }, { tipo: 'cono', en: [0, 0, -ZO] }], camara: { azimut: 52, elevacion: 17 }, poses: [0.6, 1.6] }),
  solo('voltereta', 'yaiza', 2.9, volt, [fase(0, 'Agáchate y apoya las manos', 'excentrica'), fase(0.6, 'Barbilla al pecho y empuja con las piernas', 'concentrica'), fase(1.1, 'Rueda sobre la espalda redonda', 'transicion'), fase(1.75, 'Levántate sin apoyar las manos', 'concentrica')], { corte: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.75], largo: 3, ancho: 1.1 }], camara: { azimut: 74, elevacion: 10 }, poses: [0.55, 0.92, 1.4] }),
  solo('rueda-lateral', 'airam', 2.4, rl, [fase(0, 'Mira el suelo y da un paso de lado', 'transicion'), fase(0.55, 'Mano, mano: las piernas pasan por arriba', 'concentrica'), fase(1.2, 'Pie, pie: termina de pie y estirado', 'excentrica')], { corte: true, suelo: true, camara: { azimut: 8, elevacion: 7 }, poses: [0.3, 1.04] }),
  pareja('pidola', 2.3, { cuadros: pido }, { cuadros: [k(0, roca), k(1.15, { ...roca, cabeza: [36] })], suelo: true }, [fase(0, 'Flexiona y mira la espalda del compañero', 'excentrica'), fase(0.45, 'Apoya las manos y salta con las piernas abiertas', 'concentrica'), fase(1.1, 'Cae con los dos pies y dobla las rodillas', 'excentrica')], { corte: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.1], largo: 2.4, ancho: 1.1 }], camara: { azimut: 62, elevacion: 9 }, poses: [0.34, 0.86] }),
  solo('reptar', 'yaiza', TR, reptar, [fase(0, 'Codo y rodilla contraria, pegado al suelo', 'ciclica')], { cinta: [0, -0.3 / (0.6 * TR)], camara: { azimut: 52, elevacion: 14 }, poses: [0.2, 0.95] }),
  pareja('salta-balon', TSB, { cuadros: saltaB }, { cuadros: enTodos(rodador, ZR, 180) }, [fase(0, 'Mira el balón desde que sale', 'transicion'), fase(0.8, 'Salta cuando esté a un paso', 'concentrica'), fase(1.5, 'Cae suave y date la vuelta', 'excentrica')], { corte: true, utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD2' }, { t: 0.54, en: 'suelo', p: [0.14, RB, ZR - 0.66] }, { t: 1.28, en: 'suelo', p: [0, RB, 0.05] }, { t: TSB, en: 'suelo', p: [-0.1, RB, -2.2] }] }], camara: { azimut: 52, elevacion: 10 }, poses: [0.5, 1.28] }),
  solo('lagarto', 'airam', TLA, laga, [fase(0, 'Avanza mano y pie contrarios, con el cuerpo bajo', 'ciclica')], { cinta: [0, -0.38 / (0.64 * TLA)], camara: { azimut: 48, elevacion: 15 }, poses: [0.25, 1.2] }),
  solo('pivote', 'yaiza', 2.8, piv, [fase(0, 'Finta con un pie; el otro queda clavado', 'transicion'), fase(0.6, 'Gira sobre la punta del pie de pivote', 'transicion'), fase(1.35, 'Protege el balón, para y vuelve', 'isometrica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 36, elevacion: 9 }, poses: [0.45, 1.5] }),
  solo('finta-cono', 'airam', 2.3, finta, [fase(0, 'Corre directo hacia el cono', 'ciclica'), fase(0.7, 'Engaña con el pie, los hombros y la mirada', 'excentrica'), fase(1.05, 'Empuja fuerte y sal por el otro lado', 'concentrica')], { corte: true, utileria: [{ tipo: 'cono', en: [0, 0, 0.55] }], camara: { azimut: 24, elevacion: 11, sigue: true }, poses: [0.95, 1.5] }),
  pareja('serpiente-cuerda', TSE, { cuadros: serpJ }, { cuadros: agita.map((c) => ({ ...c, p: en(c.p, 1.45, 180) })) }, [fase(0, 'Salta de lado sin pisar la serpiente', 'ciclica')], { utileria: [{ tipo: 'cuerda', puntos: ['manoD2', [0.02, 0.1, 0.72], [0, 0.08, 0.2], [0, 0.08, -0.5], [0, 0.02, -1.1]], onda: { alto: 0.05, crestas: 3, vueltas: 4 } }], camara: { azimut: 48, elevacion: 13 }, poses: [0.25, 0.5] }),
]
