import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { ang, espejo, fase, k, manoSuelo, pareja, pisa, solo } from '../base'
import { type Bote, aSaltos } from '../marcha'
import { RAD, bD, dos, enTodos, mano, tendido } from './comun'

// ------------------------------------------------------------------ salto del conejo

const enB = (x: number, y = 0.3): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: manoSuelo(0.075 + x, 0.24, { y, gira: 2, codo: [0.7, 0, -1] }), brazoD: bD(manoSuelo(0.075 - x, 0.24, { y, gira: 2, codo: [0.7, 0, -1] })) })
const lado = (y: number, talon: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0.27, y, z: -0.22, inclina: 74, gira: -12, ladea: -8 }, tronco: [6], cabeza: [-30], piernaI: pisa(0.4, -0.2, { giro: 0, talon }), piernaD: pisa(0.26, -0.2, { giro: 0, talon }), ...enB(0) })
const vuelo = (x: number, y: number): Postura => ({ apoyo: 'libre', pelvis: { x, y, z: -0.12, inclina: 98, gira: -20 * x, ladea: -14 * x }, tronco: [10], cabeza: [-30], pierna: ang([118, 2, 0], 118, -20), ...enB(0) })
const TJ = 1.2
const conejo: Cuadro[] = ((): Cuadro[] => {
  const m: Cuadro[] = [k(0, lado(0.5, 50)), k(0.2, lado(0.44, 48)), k(0.4, lado(0.6, 56), true), k(0.52, vuelo(0.16, 0.78), true), k(0.64, vuelo(-0.02, 0.84), true), k(0.76, vuelo(-0.18, 0.76), true)]
  return [...m, { t: 0.92, p: espejo(lado(0.56, 44)) }, ...m.map((c) => ({ ...c, t: c.t + TJ, p: espejo(c.p) })), { t: 0.92 + TJ, p: lado(0.56, 44) }]
})()

// ------------------------------------------------------------------ picas que se cruzan

const XP = 0.72, ZP = 0.42
const camP = (s: 1 | -1): Cuadro[] => {
  const zc = 0.3 * s
  const B: Bote[] = [
    { t: -0.4, dura: 1.0, x: XP * s, z: 0, pies: '2', abre: 0.13 }, { t: 0.82, dura: 0.16, x: 0, z: -0.1 - zc, pies: '2', abre: 0.12 }, { t: 1.2, dura: 1.5, x: -XP * s, z: 0, pies: '2', abre: 0.13 },
    { t: 2.92, dura: 0.16, x: 0, z: -0.1 - zc, pies: '2', abre: 0.12 }, { t: 3.3, dura: 0.5, x: XP * s, z: 0, pies: '2', abre: 0.13 },
  ]
  const coge: Brazo = mano([-0.1, 1.0, ZP + 0.02], [0.35, 0, 0.94], [0.75, 0.1, -0.3], [-0.6, -1, -0.4], 'mundo', 'agarre')
  return aSaltos(B, {
    dur: 3.8, abierto: true, recoge: 6, inclina: 8,
    extra: (t, p) => {
      const pone = t < 0.42 || (t > 1.27 && t < 2.52) || t > 3.37
      const b: Brazo = { hombro: [46, 34, 0], codo: 50, prono: 84, mano: 'relajada' }
      return { ...p, brazo: undefined, brazoI: { hombro: [16, 30, 0], codo: 50, prono: 84, mano: 'relajada' }, brazoD: pone ? { ...(coge as object), en: [-0.1, 1.0, ZP + 0.02] } as Brazo : b }
    },
  })
}
const picaX = (x: number, s: number): ClavePieza[] => {
  const c: V3 = [x - 0.1, 0.6, ZP], e = (a: number): V3 => [a * s, 1, 0.3 * a]
  return [{ t: 0, p: c, eje: [0, 1, 0] }, { t: 0.45, p: c, eje: [0, 1, 0] }, { t: 1.25, p: c, eje: e(0.1) }, { t: 1.4, p: c, eje: [0, 1, 0] }, { t: 2.55, p: c, eje: [0, 1, 0] }, { t: 3.35, p: c, eje: e(-0.1) }, { t: 3.5, p: c, eje: [0, 1, 0] }]
}

// ------------------------------------------------------------------ mono

const NM = 3, DM = 0.5, TM = 1.05
const mono: Cuadro[] = Array.from({ length: NM + 1 }, (_, i) => i).flatMap((i): Cuadro[] => {
  const x = -0.75 + i * DM, t = i * TM
  const pies = (d: number, talon: number): Pick<Postura, 'piernaI' | 'piernaD'> => ({ piernaI: pisa(x + 0.19 + d, 0.02, { giro: 20, talon }), piernaD: pisa(x - 0.19 + d, 0.02, { giro: 20, talon }) })
  const manos = (d: number, y = 0): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: manoSuelo(x + d + 0.1, 0.32, { gira: 4, y, codo: [0.6, 0, -1] }), brazoD: manoSuelo(x + d - 0.1, 0.32, { gira: -4, y, codo: [-0.6, 0, -1] }) })
  const r: Cuadro[] = [k(t, { apoyo: 'libre', pelvis: { x, y: 0.4, z: -0.2, inclina: 52 }, tronco: [12], cabeza: [-34], ...pies(0, 14), ...manos(0.02, 0.1) })]
  if (i === NM) return r
  r.push(k(t + 0.32, { apoyo: 'libre', pelvis: { x: x + 0.13, y: 0.42, z: -0.16, inclina: 66 }, tronco: [10, 8, 0], cabeza: [-34], ...pies(0, 26), ...manos(DM * 0.8) }))
  r.push(k(t + 0.48, { apoyo: 'libre', pelvis: { x: x + 0.2, y: 0.52, z: -0.12, inclina: 80 }, tronco: [8], cabeza: [-36], ...pies(0, 50), ...manos(DM * 0.8) }, true))
  r.push(k(t + 0.64, { apoyo: 'libre', pelvis: { x: x + 0.37, y: 0.58, z: -0.1, inclina: 86 }, tronco: [8], cabeza: [-36], pierna: ang([112, 14, 10], 108, -16), ...manos(DM * 0.8) }, true))
  r.push(k(t + 0.82, { apoyo: 'libre', pelvis: { x: x + DM, y: 0.45, z: -0.18, inclina: 64 }, tronco: [10], cabeza: [-34], ...pies(DM, 26), ...manos(DM * 0.85, 0.03) }))
  return r
})

// ------------------------------------------------------------------ toca los pies

const ST = 0.5
const pie = (o: Partial<Postura>, z = 0, x = 0): Postura => ({
  piernaI: pisa(0.11 + x, 0.05 + z, { giro: 6, talon: 18, alza: 0.05 }), piernaD: pisa(-0.11 + x, 0.03 + z, { giro: 6, talon: 18, alza: 0.05 }), flexion: 26, pelvis: { inclina: 10 }, tronco: [6], cabeza: [8], ...o,
})
const agarraA = (arriba: boolean, d = 0): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([0.16, 1.02 + (arriba ? 0.022 : -0.022), ST + d], [0, arriba ? -1 : 1, 0], [0, 0, 1], [0.8, -1, -0.2], 'mundo', 'agarre'))
const toca = (l: 'I' | 'D', d = 0): Postura => ({ ...pie({}, d), ...(l === 'I' ? { piernaI: pisa(0.1, 0.34, { giro: 2, talon: -10, alza: 0.08 }), apoyoEn: 'D' as const } : { piernaD: pisa(-0.1, 0.34, { giro: 2, talon: -10, alza: 0.08 }), apoyoEn: 'I' as const }) })
const huye = (l: 'I' | 'D'): Postura => (l === 'I' ? { ...pie({}), piernaI: pisa(0.13, -0.24, { giro: 6, talon: 40, alza: 0.1 }), apoyoEn: 'D' } : { ...pie({}), piernaD: pisa(-0.13, -0.24, { giro: 6, talon: 40, alza: 0.1 }), apoyoEn: 'I' })
const juegoT: [number, Postura, Postura][] = [
  [0, pie({}), pie({})], [0.25, pie({ flexion: 14 }, 0, 0.03), pie({ flexion: 14 }, 0, 0.03)], [0.48, toca('I'), huye('D')], [0.8, pie({}), pie({})], [1.05, pie({ flexion: 14 }, 0, -0.03), pie({ flexion: 14 }, 0, -0.03)], [1.3, huye('I'), toca('D')], [1.6, pie({}), pie({ flexion: 16 })], [1.85, toca('D'), huye('I')], [2.15, pie({ flexion: 16 }), pie({})],
]

// ------------------------------------------------------------------ saltos

const CR = 0.34, tc = 0.42
const cruzB: Bote[] = ([[0, 0], [0, CR], [0, 0], [CR, 0], [0, 0], [0, -CR], [0, 0], [-CR, 0]] as const).map(([x, z], i) => ({ t: i * tc, dura: 0.18, x, z, pies: '2', abre: 0.07 }))
const cruz = aSaltos(cruzB, { dur: 8 * tc, recoge: 6, inclina: 7 })

const TG = 1.5
const carga = (r: number, fl: number, inc: number, b: number, talon = 0): Postura => ({ sitio: { rumbo: r }, pierna: pisa(0.12, 0.04, { giro: 6, talon }), flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.25], cabeza: [-inc * 0.8], brazo: { hombro: [b, 16, 0], codo: 26, prono: 80, mano: 'relajada' } })
const aire = (r: number, y: number, tr: number): Postura => ({ apoyo: 'libre', sitio: { rumbo: r }, pelvis: { x: 0, y, z: 0 }, pierna: ang([12, 2, 0], 20, -30), tronco: [2, 0, tr], cabeza: [-2, 0, tr], brazo: { hombro: [60, 10, 0], codo: 84, prono: 80, mano: 'relajada' } })
const medio = (r: number, d: number, s: number): Cuadro[] => [
  k(d, carga(r, 8, 3, 6)), k(d + 0.36, carga(r, 64, 36, -40)), k(d + 0.56, { ...carga(r, 5, 6, 60, 46), tronco: [0, 0, 14 * s] }, true), k(d + 0.68, aire(r + 62 * s, 1.02, 14 * s), true), k(d + 0.8, aire(r + 128 * s, 1.03, 10 * s), true),
  k(d + 0.95, carga(r + 180 * s, 22, 12, 34, 18)), k(d + 1.14, carga(r + 180 * s, 56, 32, 20)),
]
const giro180 = [...medio(0, 0, 1), ...medio(180, TG, 1)]

// ------------------------------------------------------------------ suelo

const cruzP: Pick<Postura, 'piernaI' | 'piernaD'> = { piernaI: pisa(-0.12, 0.1, { giro: 32, rodilla: [0.9, 0.25, 0.5] }), piernaD: pisa(0.12, 0.02, { giro: 32, rodilla: [-0.9, 0.25, 0.5] }) }
const sm = (y: number, z: number, inc: number, tr: number, b: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z, inclina: inc }, tronco: [tr], cabeza: [-inc * 0.6], ...cruzP, brazo: { hombro: [y > 0.7 ? b : 80 + inc + tr, 8, 0], codo: 10, prono: 90, mano: 'plana' } })
const sinM: Cuadro[] = [k(0, sm(0.118, -0.25, -4, 6, 62)), k(0.4, sm(0.118, -0.25, -4, 6, 62)), k(0.85, sm(0.215, -0.2, 44, 20, 76)), k(1.25, sm(0.45, -0.12, 44, 12, 60)), k(1.8, sm(0.79, 0.02, 2, 2, 10)), k(2.3, sm(0.79, 0.02, 2, 2, 10)), k(2.9, sm(0.45, -0.12, 44, 12, 60)), k(3.5, sm(0.215, -0.2, 40, 18, 74)), k(3.85, sm(0.118, -0.25, -4, 6, 62))]

const RC = 0.135, NC = 12
const cro: Cuadro[] = Array.from({ length: NC * 2 + 1 }, (_, i) => {
  const u = i <= NC ? i / NC : 2 - i / NC, s = u * u * (3 - 2 * u), r = 360 * s, rr = r > 180 ? r - 360 : r
  return k(i * 0.17, { apoyo: 'cuerpo', pelvis: tendido(rr), sitio: { x: -0.42 + RC * r * RAD }, pierna: ang([0, 1, 0], 2, -34), cabeza: [rr > 100 || rr < -100 ? -6 : 6], brazo: { hombro: [172, 3, 0], codo: 5, prono: 80, mano: 'plana' } })
})

// ------------------------------------------------------------------ vallas por encima y por debajo

const V1 = -0.62, V2 = 0.52
const sb: Cuadro[] = ((): Cuadro[] => {
  const I = (x: number, z: number, o = {}) => pisa(x, z, { giro: 4, ...o })
  const de = (y: number, z: number, i: number, o: Partial<Postura>): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z, inclina: i }, tronco: [i * 0.12], cabeza: [-i * 0.5], brazo: { hombro: [14 + i * 0.5, 24, 0], codo: 50, prono: 84, mano: 'relajada' }, ...o })
  const oso = (y: number, z: number, zi: number, zd: number, mi: number, md: number, a: { i?: number; d?: number; mi?: number; md?: number } = {}): Postura => ({
    apoyo: 'libre', pelvis: { x: 0, y, z, inclina: 86 }, tronco: [6], cabeza: [-20], piernaI: I(0.12, zi, { talon: 64, y: a.i ?? 0 }), piernaD: I(-0.12, zd, { talon: 64, y: a.d ?? 0 }), brazoI: manoSuelo(0.16, mi, { y: a.mi ?? 0, codo: [0.7, 0, -0.7] }), brazoD: bD(manoSuelo(0.16, md, { y: a.md ?? 0, codo: [0.7, 0, -0.7] })),
  })
  return [
    k(0, de(0.822, -1.08, 2, { piernaI: I(0.09, -1.0), piernaD: I(-0.09, -1.0) })), k(0.38, de(0.83, -0.9, 4, { piernaI: ang([92, 3, 0], 96, 4), piernaD: I(-0.09, -0.92, { talon: 12 }) })),
    k(0.72, de(0.78, -0.56, 8, { piernaI: I(0.09, -0.28), piernaD: I(-0.09, -0.92, { talon: 50 }) })), k(1.0, de(0.83, -0.32, 6, { piernaI: I(0.09, -0.28), piernaD: ang([66, 16, 0], 108, 6) })),
    k(1.32, de(0.74, -0.2, 26, { piernaI: I(0.09, -0.28), piernaD: I(-0.12, -0.12) })), k(1.72, oso(0.41, -0.24, -0.42, -0.36, 0.16, 0.16)),
    k(2.0, oso(0.4, -0.02, -0.42, -0.1, 0.42, 0.16, { mi: 0 })), k(2.28, oso(0.4, 0.22, 0.08, -0.1, 0.42, 0.68)), k(2.56, oso(0.4, 0.46, 0.08, 0.4, 0.94, 0.68)), k(2.84, oso(0.4, 0.7, 0.58, 0.4, 0.94, 1.18)), k(3.12, oso(0.41, 0.92, 0.72, 0.76, 1.32, 1.24)),
    k(3.6, de(0.72, 0.92, 24, { piernaI: I(0.09, 0.98), piernaD: I(-0.09, 0.98) })), k(4.0, de(0.822, 0.93, 2, { piernaI: I(0.09, 1.0), piernaD: I(-0.09, 1.0) })),
  ]
})()

const oso: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.46, z: -0.02, inclina: 91 }, tronco: [2], cabeza: [-16], pierna: pisa(0.13, -0.3, { giro: 4, talon: 66 }), brazo: undefined, brazoI: manoSuelo(0.17, 0.38), brazoD: bD(manoSuelo(0.17, 0.38)) }
/** Pecho hacia la derecha de la pista, con la mano izquierda clavada en el suelo. */
const canto = (x: number, y: number, z: number): Postura['pelvis'] => ({ x, y, z, gira: -90, inclina: 14, ladea: 66 })
const mitad: Postura = {
  apoyo: 'libre', pelvis: canto(0.2, 0.36, -0.04), tronco: [4], cabeza: [0, -6, 0], piernaI: pisa(0.3, -0.36, { giro: -96, talon: 6, mundo: true, rodilla: [-1, 0.7, 0.2] }), piernaD: pisa(0.04, -0.28, { giro: 84, talon: 10, mundo: true, rodilla: [-1, 0.7, 0.2] }),
  brazoI: manoSuelo(0.2, 0.38, { gira: -40, codo: [0.4, 0, -1] }), brazoD: { hombro: [30, 84, 0], codo: 12, prono: 88, mano: 'plana' },
}
const cang: Postura = { apoyo: 'libre', sitio: { x: 0.4, z: 0.02, rumbo: 180 }, pelvis: { x: 0, y: 0.28, z: 0, inclina: -58 }, tronco: [4], cabeza: [20], pierna: pisa(0.13, 0.42, { giro: 6 }), brazo: undefined, brazoI: manoSuelo(0.2, -0.36, { gira: 62, codo: [0.35, 0, -1] }), brazoD: bD(manoSuelo(0.2, -0.36, { gira: 62, codo: [0.35, 0, -1] })) }
const vuelta: Cuadro[] = [k(0, oso), k(0.35, oso), k(0.8, mitad), k(1.25, cang), k(1.75, cang), k(2.2, mitad), k(2.65, oso)].map((c) => ({ ...c, p: { ...c.p, sitio: { ...c.p.sitio, x: (c.p.sitio?.x ?? 0) - 0.2 } } }))

const patada: Postura = {
  apoyo: 'libre', pelvis: { x: 0.0, y: 0.35, z: -0.04, gira: -84, inclina: -6, ladea: 58 }, tronco: [10], cabeza: [0, -8, 0], piernaD: pisa(-0.12, -0.32, { giro: 78, talon: 8, rodilla: [-1, 0.9, 0] }), piernaI: ang([90, 6, 0], 6, 4),
  brazoI: manoSuelo(0.17, 0.38, { gira: -30, codo: [0.4, 0, -1] }), brazoD: { hombro: [30, 46, 0], codo: 104, prono: 84, mano: 'puno' },
}
const recoge: Postura = { ...patada, pelvis: { x: 0, y: 0.41, z: -0.03, gira: -50, inclina: 40, ladea: 36 }, piernaI: ang([104, 4, 0], 92, 0), brazoD: { hombro: [60, 40, 0], codo: 70, prono: 90, mano: 'plana' } }
const pat: Cuadro[] = [k(0, oso), k(0.25, oso), k(0.62, patada), k(0.85, patada), k(1.05, recoge), k(1.25, oso), k(1.5, oso), k(1.87, espejo(patada)), k(2.1, espejo(patada)), k(2.3, espejo(recoge))]

export const AGILIDAD_ORIGINAL: Clip[] = [
  solo('conejo-banco', 'yaiza', TJ * 2, conejo, [fase(0, 'Manos firmes en el banco y flexiona', 'excentrica'), fase(0.35, 'Salta con los pies juntos al otro lado', 'concentrica'), fase(0.85, 'Cae suave y encadena', 'excentrica'), fase(TJ + 0.35, 'Vuelve saltando', 'concentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, 0.1], giro: 90, largo: 1.6 }], camara: { azimut: 46, elevacion: 12 }, poses: [0.2, 0.64] }),
  pareja('cambia-pica', 3.8, { cuadros: camP(1) }, { cuadros: camP(-1) }, [fase(0, 'Picas de pie, sujetas con una mano', 'isometrica'), fase(0.45, 'A la señal, suelten y cambien de sitio', 'concentrica'), fase(1.25, 'Atrapa la pica de la otra persona antes de que caiga', 'excentrica'), fase(2.55, 'Vuelvan al sitio de inicio', 'concentrica'), fase(3.35, 'Atrapen y frenen', 'excentrica')], {
    corte: true, utileria: [{ tipo: 'pica', de: [XP, 0, ZP], a: [XP, 1.2, ZP], color: 'rojo', mueve: picaX(XP, 1) }, { tipo: 'pica', de: [-XP, 0, ZP], a: [-XP, 1.2, ZP], color: 'amarillo', mueve: picaX(-XP, -1) }], camara: { azimut: 20, elevacion: 11 }, poses: [0.2, 0.9, 1.5],
  }),
  solo('mono-lateral', 'airam', NM * TM, mono, [fase(0, 'Manos primero, a un lado', 'excentrica'), fase(0.45, 'Carga el peso en los brazos y salta con los pies', 'concentrica'), fase(0.8, 'Cae en cuclillas y repite', 'excentrica')], { corte: true, camara: { azimut: 24, elevacion: 10 }, poses: [0.3, 0.64] }),
  pareja('toca-pies', 2.4, { cuadros: enTodos(juegoT.map(([t, a]) => k(t, { ...a, ...agarraA(true) })), -ST) }, { cuadros: enTodos(juegoT.map(([t, , b]) => k(t, { ...b, ...agarraA(false) })), ST, 180) }, [fase(0, 'Rebota suave con las manos cogidas', 'ciclica'), fase(0.35, 'Busca tocar la punta de su pie, sin pisar', 'concentrica'), fase(0.8, 'Retira el tuyo a tiempo', 'transicion')], { camara: { azimut: 72, elevacion: 8 }, poses: [0.48, 1.3] }),
  solo('saltos-cruz', 'yaiza', 8 * tc, cruz, [fase(0, 'Centro y delante', 'ciclica'), fase(2 * tc, 'Centro y a un lado', 'ciclica'), fase(4 * tc, 'Centro y detrás', 'ciclica'), fase(6 * tc, 'Centro y al otro lado', 'ciclica')], { utileria: [{ tipo: 'linea', de: [-0.62, 0, 0.04], a: [0.62, 0, 0.04], color: 'blanco' }, { tipo: 'linea', de: [0, 0, -0.58], a: [0, 0, 0.66], color: 'blanco' }], camara: { azimut: 30, elevacion: 15 }, poses: [0.5, 1.35] }),
  solo('levanta-sin-manos', 'airam', 4.3, sinM, [fase(0, 'Piernas cruzadas y brazos al frente', 'transicion'), fase(0.45, 'Lleva el pecho hacia delante', 'transicion'), fase(0.9, 'Empuja el suelo y sube', 'concentrica'), fase(2.35, 'Baja frenando hasta sentarte', 'excentrica')], { utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.15], largo: 1.5, ancho: 1.1 }], camara: { azimut: 40, elevacion: 11 }, poses: [0.2, 1.2, 2] }),
  solo('croqueta', 'yaiza', NC * 2 * 0.17 + 0.17, cro, [fase(0, 'Cuerpo largo y apretado: rueda en línea recta', 'ciclica'), fase(NC * 0.17, 'Vuelve rodando hacia el otro lado', 'ciclica')], { utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.08], largo: 2.1, ancho: 1.9, giro: 0 }], camara: { azimut: 30, elevacion: 26 }, poses: [0, 0.9, 1.4] }),
  solo('sobre-bajo', 'airam', 4.1, sb, [fase(0, 'Pasa por encima sin tocar', 'concentrica'), fase(1.2, 'Agáchate con la espalda larga', 'excentrica'), fase(1.7, 'Pasa por debajo a cuatro apoyos', 'isometrica'), fase(3.1, 'Ponte de pie', 'concentrica')], { corte: true, utileria: [{ tipo: 'valla', en: [0, 0, V1], alto: 0.3, color: 'amarillo' }, { tipo: 'valla', en: [0, 0, V2], alto: 0.74, ancho: 0.95, color: 'rojo' }], camara: { azimut: 58, elevacion: 10 }, poses: [0.4, 2.3] }),
  solo('oso-cangrejo', 'yaiza', 3, vuelta, [fase(0, 'Oso: rodillas a un palmo del suelo', 'isometrica'), fase(0.35, 'Suelta una mano y gira sobre la otra', 'transicion'), fase(1.2, 'Cangrejo: cadera arriba', 'isometrica'), fase(1.75, 'Vuelve por el mismo camino', 'transicion')], { camara: { azimut: 322, elevacion: 13 }, poses: [0.1, 0.8, 1.5] }),
  solo('salto-medio-giro', 'airam', TG * 2, giro180, [fase(0, 'Flexiona y mira hacia dónde vas a girar', 'excentrica'), fase(0.45, 'Salta y gira media vuelta', 'concentrica'), fase(0.9, 'Cae y quédate quieto', 'excentrica'), fase(TG + 0.45, 'Otra media vuelta', 'concentrica')], { corte: true, camara: { azimut: 36, elevacion: 8 }, poses: [0.36, 0.72, 1.1] }),
  solo('patada-pasante', 'yaiza', 2.5, pat, [fase(0, 'Oso: rodillas a un palmo del suelo', 'isometrica'), fase(0.25, 'Pasa la pierna por debajo y estírala', 'concentrica'), fase(0.85, 'Vuelve al oso y cambia', 'transicion')], { camara: { azimut: 326, elevacion: 13 }, poses: [0.1, 0.7, 1.95] }),
]
