/** Animaciones de pliometría: caer, frenar y volver a empujar. */
import type { Clip, Cuadro } from '../clip'
import type { V3 } from '../mat'
import type { Brazo, Pierna, Postura } from '../postura'
import type { Utileria } from '../utileria'
import { COLGANDO, alterno, ang, fase, fasesAlternas, k, manoComba, manoSuelo, pareja, pisa, solo, tabla, zHombro } from './base'
import { type Bote, aSaltos } from './marcha'
import { dos, enBanco, enTodos, mano, mezcla } from './originales/comun'

// ------------------------------------------------------------------ piezas comunes

const brazos = (h: number, abre: number, codo: number): Pick<Postura, 'brazo'> => ({ brazo: { hombro: [h, abre, 0], codo, prono: 86, mano: 'relajada' } })
/** Brazos que se echan atrás al frenar y suben al saltar. `v` va de -1 (abajo) a 1 (punto más alto). */
const impulso = (arriba = 100, atras = 48) => (v: number) => brazos(v > 0 ? 24 + (arriba - 24) * v : 24 + (atras + 24) * v, 14, v > 0 ? 40 - 16 * v : 40)

/** Parte del vuelo (0 a 1) en el instante t e índice del apoyo del que se despega; -1 si toca el suelo. */
function vuelo(B: Bote[], t: number): { i: number; v: number } {
  for (let i = 0; i < B.length - 1; i++) {
    const a = B[i].t + B[i].dura, b = B[i + 1].t
    if (t > a + 1e-3 && t < b - 1e-3) return { i, v: (t - a) / (b - a) }
  }
  return { i: -1, v: 0 }
}
const enSitio = (b: Bote, flexion: number, inclina: number, h: number): Postura => ({
  sitio: { x: b.x, z: b.z, rumbo: b.rumbo ?? 0 }, pierna: pisa(b.abre ?? 0.075, 0.04, { giro: 6, y: b.y ?? 0 }), flexion, pelvis: { inclina }, tronco: [inclina * 0.25 + 1], cabeza: [-inclina * 0.8], ...brazos(h, 14, 22),
})
/**
 * Serie de saltos que empieza y termina de pie. El primer apoyo recoge la flexión previa y el último se convierte en
 * una caída frenada de verdad: baja, se queda quieto y se levanta.
 */
function serie(B: Bote[], o: Omit<Parameters<typeof aSaltos>[1], 'dur' | 'abierto'> & { antes?: Cuadro[]; desde?: number; frente?: number; hondo?: number; quieto?: number; sube?: number } = {}): { cuadros: Cuadro[]; dur: number } {
  const { antes, desde = 0.3, frente = 62, hondo = 62, quieto = 0.25, sube = 0.7, ...resto } = o
  const a = B[0], u = B[B.length - 1]
  const medio = aSaltos(B, { brazos: impulso(), ...resto, dur: u.t + u.dura, abierto: true }).filter((c) => c.t >= a.t + desde * a.dura - 1e-3 && c.t <= u.t + 1e-3)
  const t0 = u.t + 0.26, t1 = t0 + quieto, dur = t1 + sube + 0.5
  return {
    dur,
    cuadros: [
      ...(antes ?? [k(0, enSitio(a, 5, 1, 4))]), ...medio,
      k(t0, enSitio(u, hondo, hondo * 0.5, frente)), k(t1, enSitio(u, hondo - 6, hondo * 0.46, frente + 2)), k(t1 + sube, enSitio(u, 5, 1, 6)), k(dur, enSitio(u, 5, 1, 4)),
    ],
  }
}
const linea = (z: number, ancho = 0.45): Utileria => ({ tipo: 'linea', de: [-ancho, 0, z], a: [ancho, 0, z], color: 'blanco' })

// ------------------------------------------------------------------ en el sitio

const pogos = aSaltos([{ t: 0, dura: 0.16, x: 0, z: 0, pies: '2' }], {
  dur: 0.48, alto: 0.878, recoge: 0, inclina: 3, brazos: (v) => brazos(12 + 14 * v, 16, 66),
  extra: (t, p) => { const v = (t - 0.16) / 0.32; return v > 0.01 && v < 0.99 ? { ...p, pierna: undefined, piernaI: ang([8, 2, 4], 12, -30 + 42 * Math.sin(Math.PI * v)), piernaD: ang([8, 2, 4], 12, -30 + 42 * Math.sin(Math.PI * v)) } : p },
})

const termo = serie([
  { t: 0.3, dura: 0.34, x: 0, z: 0, pies: '2' }, { t: 0.9, dura: 0.26, x: 0, z: 0, pies: '2' }, { t: 1.54, dura: 0.32, x: 0, z: 0, pies: '2' }, { t: 2.42, dura: 0.4, x: 0, z: 0, pies: '2' },
], { recoge: 0, brazos: (v) => impulso(v > 0 ? 150 : 100)(v) })
// los brazos suben más cuanto mayor es el salto
const ALTURAS = [[0.9, 34], [1.54, 84], [9, 158]]
termo.cuadros = termo.cuadros.map((c) => {
  const w = vuelo([{ t: 0.3, dura: 0.34 }, { t: 0.9, dura: 0.26 }, { t: 1.54, dura: 0.32 }, { t: 2.42, dura: 0.4 }] as Bote[], c.t)
  return w.i < 0 ? c : { ...c, p: { ...c.p, ...brazos(mezcla(20, ALTURAS[w.i][1], Math.sin(Math.PI * w.v)), 14, 26) } }
})

const bE: Bote[] = [{ t: 0.35, dura: 0.42, x: 0, z: 0, pies: '2', abre: 0.09 }, { t: 1.29, dura: 0.4, x: 0, z: 0, pies: '2', abre: 0.1 }]
const estrella = serie(bE, {
  extra: (t, p) => {
    const { i, v } = vuelo(bE, t)
    if (i < 0) return p
    const a = Math.sin(Math.PI * v) ** 1.3
    const l = ang([mezcla(6, 14, v) - 4 * a, 5 + 33 * a, 4 + 10 * a], mezcla(10, 20, v) * (1 - 0.8 * a), mezcla(-34, -20, v))
    return { ...p, pierna: undefined, piernaI: l, piernaD: l, brazo: { hombro: [24 * (1 - a), 20 + 108 * a, 0], codo: 26 - 18 * a, prono: 90, mano: 'plana' } }
  },
})

const bR: Bote[] = [{ t: 0.35, dura: 0.44, x: 0, z: 0, pies: '2', abre: 0.09 }, { t: 1.33, dura: 0.4, x: 0, z: 0, pies: '2', abre: 0.1 }]
const rodillasP = serie(bR, {
  brazos: impulso(84),
  extra: (t, p) => {
    const { i, v } = vuelo(bR, t)
    if (i < 0) return p
    const a = Math.sin(Math.PI * v) ** 1.2
    const l = ang([mezcla(4, 16, v) + 96 * a, 5, 3], mezcla(12, 20, v) + 92 * a, mezcla(-34, -20, v) + 26 * a)
    return { ...p, pierna: undefined, piernaI: l, piernaD: l, tronco: [6 + 8 * a] }
  },
})

// zancada con cambio en el aire: el paso queda centrado bajo la cadera
const zv = (y: number, tal: number, dz = 0): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y, z: -0.02 + dz, inclina: 6 }, tronco: [2], cabeza: [-6],
  piernaI: pisa(0.1, 0.36, { giro: 3, talon: tal * 0.35 }), piernaD: pisa(-0.1, -0.42, { giro: 0, talon: 56 + tal * 0.3 }),
})
const cruz = (h: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-h, 12, 0], codo: 78, prono: 80, mano: 'corre' }, brazoD: { hombro: [h, 12, 0], codo: 78, prono: 80, mano: 'corre' } })
const TZ = 1.25, VZ = 0.4
const YZ = 0.7 + (9.81 * VZ * VZ) / 8
const tijeraV = alterno([
  k(0, { ...zv(0.7, 8), ...cruz(34) }), k(0.22, { ...zv(0.5, 0, 0.01), ...cruz(40) }), k(0.5, { ...zv(0.5, 0, 0.01), ...cruz(40) }), k(TZ - VZ, { ...zv(0.7, 60), ...cruz(20) }, true),
  k(TZ - VZ / 2, { apoyo: 'libre', pelvis: { x: 0, y: YZ, z: -0.02, inclina: 4 }, tronco: [2], cabeza: [-4], piernaI: ang([10, 2, 2], 22, -24), piernaD: ang([10, 2, 2], 34, -24), ...cruz(-4) }, true),
], TZ)

// comba doble: la cuerda pasa dos veces, a la misma distancia del punto más alto
const TCD = 0.72, SCD = 0.2, PCD = SCD + (TCD - SCD) / 2 - TCD / 4
const combaD = aSaltos([{ t: 0, dura: SCD, x: 0, z: 0, pies: '2', abre: 0.055 }], {
  dur: TCD, alto: 0.872, recoge: 2, inclina: 3, brazos: (_v, t) => manoComba((((2 * (t - PCD)) / TCD) % 1 + 1) % 1),
})

// ------------------------------------------------------------------ pared

const RD = Math.PI / 180, ZP = -0.42, WP = 0.42
/** Cuerpo recto que se inclina `g` grados desde los pies. */
const cae = (g: number, talon: number, b: Partial<Postura>): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.1 + 0.795 * Math.cos(g * RD), z: ZP - 0.075 + 0.795 * Math.sin(g * RD), inclina: g }, pierna: pisa(0.1, ZP, { giro: 4, talon }), tronco: [0], cabeza: [-g * 0.5], ...b,
})
const listas = dos({ en: [0.17, 0.02, 0.34], rel: 'torax', palma: [0, -0.2, 1], dedos: [0.05, 1, 0.1], codoHacia: [0.7, -1, 0], mano: 'plana' })
const enPared = dos(mano([0.2, 1.24, WP - 0.02], [0, 0, 1], [0.06, 1, 0], [0.8, -1, -0.1]))
const reboteP: Cuadro[] = [
  k(0, cae(3, 0, listas)), k(0.3, cae(4, 0, listas)), k(0.78, cae(19, 12, enPared)), k(1.0, cae(28, 24, enPared)), k(1.22, cae(19, 12, enPared)), k(1.62, cae(5, 0, listas)), k(1.95, cae(3, 0, listas)),
]

const XM = 0.46
const bM: Bote[] = [{ t: 0.35, dura: 0.42, x: 0, z: 0, pies: '2', abre: 0.09 }, { t: 1.27, dura: 0.4, x: 0, z: 0, pies: '2', abre: 0.1 }]
const marca = serie(bM, {
  brazos: impulso(46),
  extra: (t, p) => {
    const { i, v } = vuelo(bM, t)
    if (i < 0) return p
    const a = Math.sin(Math.PI * v)
    const b = p.brazo!
    return { ...p, brazo: undefined, brazoD: b, brazoI: a > 0.6 ? mano([XM - 0.02, 2.0 + 0.16 * a, 0.06], [1, 0, 0], [0, 1, 0.1], [0.2, 0, -1]) : { hombro: [mezcla(60, 150, a), 14, 0], codo: 24, prono: 60, mano: 'plana' }, tronco: [2, -6 * a] }
  },
})

const bCh: Bote[] = [{ t: 0.4, dura: 0.42, x: 0, z: 0, pies: '2', abre: 0.09 }, { t: 1.28, dura: 0.4, x: 0, z: 0, pies: '2', abre: 0.1 }]
const SC = 0.5
const choque = serie(bCh, {
  frente: 12,
  extra: (t, p) => {
    const { i, v } = vuelo(bCh, t)
    if (i < 0) return p
    const a = Math.sin(Math.PI * v)
    return { ...p, brazo: undefined, ...(a > 0.95 ? dos(mano([0.17, 1.92, SC - 0.012], [0, 0, 1], [0, 1, 0], [0.8, -0.6, 0])) : dos({ hombro: [mezcla(24, 142, a), 14, 0], codo: mezcla(128, 36, a ** 2), prono: 88, mano: 'plana' })) }
  },
})

// los apoyos pasan a contarse desde cada persona para poder colocarlas frente a frente
const suyo = (l?: Pierna): Pierna | undefined => (l && 'pie' in l ? { ...l, mundo: false } : l)
choque.cuadros = choque.cuadros.map((c) => (c.p.pierna ? c : { ...c, p: { ...c.p, piernaI: suyo(c.p.piernaI), piernaD: suyo(c.p.piernaD) } }))

// ------------------------------------------------------------------ hacia delante y a los lados

const bC: Bote[] = [
  { t: 0.35, dura: 0.42, x: 0, z: -1.2, pies: '2' }, { t: 1.09, dura: 0.27, x: 0, z: -0.72, pies: '2' }, { t: 1.75, dura: 0.29, x: 0, z: 0.06, pies: '2' }, { t: 2.5, dura: 0.4, x: 0, z: 1.18, pies: '2', abre: 0.09 },
]
const charcos = serie(bC, { recoge: 26, inclina: 12, brazos: impulso(112), hondo: 74, quieto: 0.5 })
const CHARCOS: [number, number][] = [[-1.06, -0.86], [-0.58, -0.08], [0.2, 1.04]]

const bZ: Bote[] = Array.from({ length: 8 }, (_, i): Bote => ({ t: i ? 0.8 + (i - 1) * 0.46 : 0.3, dura: i ? 0.18 : 0.26, x: i % 2 ? -0.17 : 0.17, z: -1.35 + i * 0.38, pies: '2', abre: 0.05 }))
const zigzag = serie(bZ, { alto: 0.86, recoge: 12, inclina: 7, hondo: 40, brazos: (v) => brazos(18 + 12 * v, 24, 62) })

const valla = aSaltos([{ t: 0, dura: 0.28, x: 0.3, z: 0, pies: '2', abre: 0.06 }, { t: 0.74, dura: 0.28, x: -0.3, z: 0, pies: '2', abre: 0.06 }], {
  dur: 1.48, recoge: 44, inclina: 9, brazos: (v) => brazos(20 + 34 * v, 24, 62),
})

const bP: Bote[] = [
  { t: 0.3, dura: 0.36, x: 0, z: -1.15, pies: 'D' }, ...[0, 1, 2, 3].map((i): Bote => ({ t: 1.0 + i * 0.62, dura: 0.27, x: 0, z: -0.6 + i * 0.5, pies: 'D' })), { t: 3.5, dura: 0.4, x: 0, z: 1.45, pies: '2', abre: 0.09 },
]
const libreI = (p: Postura, t: number, B: Bote[]): Postura => {
  const { i, v } = vuelo(B, t)
  if (i < 0 || B[i].pies === '2' || B[i + 1].pies === '2') return p
  return { ...p, [B[i].pies === 'D' ? 'piernaI' : 'piernaD']: ang([26 + 30 * Math.sin(Math.PI * v), 2, 3], 78, -8) as Pierna }
}
const cojaIni: Postura = { ...enSitio(bP[0], 6, 2, 6), pierna: undefined, piernaD: pisa(0, 0.04, { giro: 5 }), piernaI: ang([26, 2, 3], 78, -8), ...brazos(10, 30, 30) }
const coja = serie(bP, { antes: [k(0, cojaIni)], recoge: 14, brazos: (v) => brazos(22 + 26 * v, 32, 50), extra: (t, p) => libreI(p, t, bP) })

/** Piernas de una zancada de carrera en el aire: rodilla delantera alta y pierna de impulso detrás. */
const zancadaAire = (v: number, amplia: number): { del: Pierna; det: Pierna } => {
  const a = Math.sin(Math.PI * v)
  return { del: ang([mezcla(30, 24, v) + 40 * amplia * a, 1, 2], mezcla(80, 24, v) + 6 * a, 2), det: ang([mezcla(-10, 26, v) - 16 * amplia * a, 1, 2], mezcla(12, 80, v), -30 + 20 * v) }
}
const alternos = (sg: number, h: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [sg * h, 12, 0], codo: 84, prono: 78, mano: 'corre' }, brazoD: { hombro: [-sg * h, 12, 0], codo: 84, prono: 78, mano: 'corre' } })
/** Apoyos alternos corriendo o saltando de un pie al otro. */
const corre = (B: Bote[], amplia: number) => (t: number, p: Postura): Postura => {
  const { i, v } = vuelo(B, t)
  if (i >= 0) {
    const a = B[i].pies, b = B[i + 1].pies
    if (a === '2' || b === '2' || a === b) return libreI(p, t, B)
    const { del, det } = zancadaAire(v, amplia), sg = a === 'I' ? 1 : -1
    return { ...p, brazo: undefined, piernaI: a === 'I' ? det : del, piernaD: a === 'I' ? del : det, ...alternos(sg, 42) }
  }
  const j = B.findIndex((b) => t >= b.t - 1e-3 && t <= b.t + b.dura + 1e-3)
  if (j < 0 || B[j].pies === '2') return p
  const sg = B[j].pies === 'I' ? 1 : -1, s = (t - B[j].t) / B[j].dura
  return { ...p, brazo: undefined, ...alternos(sg, -42 + 84 * s) }
}

const bV: Bote[] = [
  { t: 0.12, dura: 0.24, x: 0.05, z: -2.35, pies: 'I' }, { t: 0.48, dura: 0.2, x: -0.05, z: -1.72, pies: 'D' }, { t: 0.82, dura: 0.18, x: 0.05, z: -1.0, pies: 'I' }, { t: 1.12, dura: 0.17, x: -0.04, z: -0.42, pies: 'D' },
  { t: 1.77, dura: 0.4, x: 0, z: 0.72, pies: '2', abre: 0.1 },
]
const bati = corre(bV, 0.5)
const batida = serie(bV, {
  antes: [k(0, { ...enSitio(bV[0], 6, 8, 0), pierna: undefined, piernaI: pisa(0, 0.04, { giro: 4 }), piernaD: pisa(-0.13, -0.3, { giro: 6, talon: 40 }), brazo: undefined, ...alternos(1, -34) })], desde: 0.6, recoge: 6, inclina: 9, hondo: 70, quieto: 0.4,
  extra: (t, p) => {
    const { i, v } = vuelo(bV, t)
    if (i !== 3) return bati(t, p)
    // sube la rodilla libre y junta las piernas antes de caer
    const a = Math.sin(Math.PI * v), jun = Math.min(1, v * 1.7)
    return { ...p, piernaI: ang([mezcla(40, 24, v) + 54 * a, 3, 3], mezcla(84, 22, v) + 14 * a, 0 - 16 * v), piernaD: ang([mezcla(-6, 24, v) + 54 * a * jun, 3, 3], mezcla(10, 22, v) + 74 * a * jun, -34 + 18 * v), ...brazos(40 + 74 * a, 20, 40) }
  },
})

const bT: Bote[] = [
  { t: 0.35, dura: 0.42, x: 0, z: -1.9, pies: '2' }, { t: 1.17, dura: 0.27, x: 0, z: -0.95, pies: 'D' }, { t: 1.84, dura: 0.27, x: 0, z: 0.0, pies: 'D' }, { t: 2.51, dura: 0.28, x: 0, z: 0.98, pies: 'I' }, { t: 3.23, dura: 0.4, x: 0, z: 2.0, pies: '2', abre: 0.1 },
]
const triple = serie(bT, { recoge: 20, inclina: 11, hondo: 74, quieto: 0.5, brazos: impulso(96), extra: corre(bT, 1) })

// ------------------------------------------------------------------ con banco

const HB = 0.3, ZB = 0.42
const banco = (z: number): Utileria => ({ tipo: 'banco', en: [0, 0, z], largo: 1.7 })
const G = 9.81
/** Altura de la cadera a los `s` segundos de un vuelo de `T` segundos entre las alturas `a` y `b`. */
const arcoY = (a: number, b: number, T: number, s: number) => a + ((b - a) * s) / T + (G * s * (T - s)) / 2

const eb = (y: number, z: number, inc: number, tI: number, tD: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y, z, inclina: inc }, tronco: [inc * 0.3], cabeza: [-inc * 0.9], piernaI: pisa(0.1, ZB - 0.02, { y: HB, giro: 4, talon: tI }), piernaD: pisa(-0.1, 0.0, { giro: 5, talon: tD }),
})
const VE = 0.46, TE = 1.2
const enAireB = (s: number, z: number, I: Pierna, D: Pierna, h: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: arcoY(1.08, 0.84, VE, s), z, inclina: 6 }, tronco: [2], cabeza: [-6], piernaI: I, piernaD: D, ...cruz(h) })
const empujeB = alterno([
  k(0, { ...eb(0.84, 0.1, 8, 0, 24), ...cruz(26) }), k(0.2, { ...eb(0.72, 0.09, 18, 0, 14), ...cruz(38) }), k(0.36, { ...eb(0.74, 0.11, 18, 0, 20), ...cruz(36) }),
  k(TE - VE, { apoyo: 'libre', pelvis: { x: 0, y: 1.08, z: 0.26, inclina: 6 }, tronco: [2], cabeza: [-6], piernaI: pisa(0.1, ZB - 0.02, { y: HB, giro: 4, talon: 46 }), piernaD: ang([16, 1, 3], 34, -26), ...cruz(8) }, true),
  k(TE - VE + 0.16, enAireB(0.16, 0.22, ang([18, 2, 3], 34, -26), ang([34, 2, 3], 50, -12), -6), true),
  k(TE - 0.12, enAireB(VE - 0.12, 0.14, ang([4, 2, 3], 20, -18), ang([66, 2, 3], 76, -4), -20), true),
], TE)

const lb = (x: number, y: number, inc: number, tI: number, tD: number): Postura => ({
  apoyo: 'libre', pelvis: { x, y, z: -0.06 - inc * 0.006, inclina: inc }, tronco: [inc * 0.3], cabeza: [-inc * 0.9], piernaI: pisa(-0.02, 0.05, { y: HB, giro: 6, talon: tI }), piernaD: pisa(-0.34, 0.05, { giro: 8, talon: tD }),
})
const VL = 0.48, TL = 1.25
const enAireL = (s: number, I: Pierna, D: Pierna): Postura => ({ apoyo: 'libre', pelvis: { x: mezcla(-0.07, 0.19, s / VL), y: arcoY(1.1, 0.84, VL, s), z: -0.05, inclina: 6 }, tronco: [2], cabeza: [-6], piernaI: I, piernaD: D, ...brazos(40, 44, 40) })
const lateralB = alterno([
  k(0, { ...lb(-0.19, 0.85, 8, 0, 20), ...brazos(20, 26, 46) }), k(0.22, { ...lb(-0.17, 0.75, 22, 0, 6), ...brazos(-10, 22, 46) }), k(0.42, { ...lb(-0.16, 0.76, 22, 0, 10), ...brazos(-12, 22, 46) }),
  k(TL - VL, { apoyo: 'libre', pelvis: { x: -0.07, y: 1.1, z: -0.05, inclina: 6 }, tronco: [2], cabeza: [-6], piernaI: pisa(-0.02, 0.05, { y: HB, giro: 6, talon: 46 }), piernaD: ang([22, 6, 3], 40, -26), ...brazos(34, 34, 40) }, true),
  k(TL - VL + 0.16, enAireL(0.16, ang([24, 10, 3], 40, -26), ang([40, 4, 3], 62, -14)), true),
  k(TL - 0.12, enAireL(VL - 0.12, ang([6, 12, 3], 18, -18), ang([52, 14, 3], 78, -4)), true),
], TL)

const bS: Bote[] = [{ t: 0.35, dura: 0.44, x: 0, z: -0.42, pies: '2', abre: 0.09 }, { t: 1.29, dura: 0.4, x: 0, z: 0.16, pies: '2', abre: 0.1, y: HB }]
const subeB = serie(bS, { recoge: 52, inclina: 12, brazos: impulso(104), hondo: 56, quieto: 0.45 })

const bSe: Bote[] = [{ t: 0.62, dura: 0.5, x: 0, z: 0.06, pies: '2', abre: 0.12 }, { t: 1.56, dura: 0.4, x: 0, z: 0.16, pies: '2', abre: 0.12 }]
const sent = (inc: number, h: number): Postura => ({ ...enBanco(inc), tronco: [inc * 0.2], cabeza: [-inc * 0.8], ...brazos(h, 12, 24) })
const sentado = serie(bSe, {
  desde: 0.95, recoge: 4, brazos: impulso(150),
  antes: [k(0, sent(14, 10)), k(0.35, sent(30, -28)), k(0.72, sent(32, -34)), k(0.92, { apoyo: 'libre', pelvis: { x: 0, y: 0.62, z: -0.15, inclina: 36 }, pierna: pisa(0.12, 0.1, { giro: 6, talon: 6 }), tronco: [8], cabeza: [-28], ...brazos(20, 12, 24) })],
})

const YA = 1.1, YC = 0.866
/** Bajada del banco: un paso al vacío, sin impulso, hasta el primer apoyo en `t1`. */
const pasoAlVacio = (t0: number): { cuadros: Cuadro[]; t1: number } => {
  const T = Math.sqrt((2 * (YA - YC)) / G)
  const arriba: Postura = { pierna: undefined, piernaI: pisa(0.08, -0.4, { y: HB, giro: 6 }), piernaD: pisa(-0.08, -0.4, { y: HB, giro: 6 }), flexion: 6, cabeza: [6], ...brazos(6, 14, 20) }
  return {
    t1: t0 + T,
    cuadros: [
      k(0, arriba), k(t0 - 0.4, arriba),
      k(t0, { apoyo: 'libre', pelvis: { x: -0.02, y: YA, z: -0.24, inclina: 6 }, piernaD: pisa(-0.08, -0.4, { y: HB, giro: 6, talon: 30 }), piernaI: ang([34, 3, 2], 26, -14), cabeza: [4], ...brazos(24, 18, 24) }, true),
      k(t0 + T / 2, { apoyo: 'libre', pelvis: { x: 0, y: YA - (G * T * T) / 8, z: -0.06, inclina: 7 }, piernaI: ang([24, 4, 2], 24, -16), piernaD: ang([14, 4, 2], 26, -20), cabeza: [2], ...brazos(34, 20, 26) }, true),
    ],
  }
}
const pv = pasoAlVacio(0.85)
const profundo = serie([{ t: pv.t1, dura: 0.27, x: 0, z: 0.12, pies: '2', abre: 0.1 }, { t: pv.t1 + 0.27 + 0.52, dura: 0.4, x: 0, z: 0.16, pies: '2', abre: 0.1 }], { antes: pv.cuadros, desde: 0, recoge: 2, brazos: impulso(156), quieto: 0.4 })
const largoB = serie([{ t: pv.t1, dura: 0.29, x: 0, z: 0.12, pies: '2', abre: 0.1 }, { t: pv.t1 + 0.29 + 0.44, dura: 0.4, x: 0, z: 1.22, pies: '2', abre: 0.1 }], { antes: pv.cuadros, desde: 0, recoge: 34, inclina: 13, brazos: impulso(116), hondo: 78, quieto: 0.6 })

// ------------------------------------------------------------------ apoyo de manos

const zi = zHombro(0.788)
const manosB = (alto: number): Brazo => manoSuelo(0.215, zi, { y: HB + alto, gira: 0, codo: [0.75, 0, -1] })
const despegue: Cuadro[] = [
  k(0, { ...tabla(0.775), brazo: manosB(0) }), k(0.85, { ...tabla(0.52), brazo: manosB(0) }), k(1.0, { ...tabla(0.52), brazo: manosB(0) }), k(1.24, { ...tabla(0.785), brazo: manosB(0) }),
  k(1.38, { ...tabla(0.85), brazo: manosB(0.05) }), k(1.52, { ...tabla(0.785), brazo: manosB(0) }), k(1.78, { ...tabla(0.66), brazo: manosB(0) }), k(2.4, { ...tabla(0.775), brazo: manosB(0) }),
]

const zP = zHombro(0.488)
const apoyadas: Brazo = manoSuelo(0.2, zP, { gira: 6, codo: [0.75, 0, -1] })
const pl = (abre: number, talon = 76): Postura => ({ ...tabla(0.488, { talon, abre }), brazo: apoyadas })
const plS: Postura = { ...tabla(0.488, { talon: 82, abre: 0.23, pliegue: 2 }), pierna: pisa(0.23, -1.0, { y: 0.035, talon: 80, giro: 0 }), brazo: apoyadas }
const saltarina: Cuadro[] = [k(0, pl(0.07)), k(0.24, pl(0.07)), k(0.37, plS), k(0.5, pl(0.36)), k(0.74, pl(0.36)), k(0.87, plS)]

const ZF = -0.3
const cucl: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.33, z: -0.43, inclina: 72 }, pierna: pisa(0.13, ZF, { giro: 10, talon: 44 }), tronco: [26], cabeza: [-34], brazo: apoyadas }
const recogido = (c: number, r: number, y: number, z: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z, inclina: 84 }, pierna: ang([c, 3, 0], r, -8), tronco: [10], cabeza: [-24], brazo: apoyadas })
const bB: Bote[] = [{ t: 2.4, dura: 0.42, x: 0, z: ZF - 0.04, pies: '2', abre: 0.12 }, { t: 3.3, dura: 0.4, x: 0, z: ZF - 0.04, pies: '2', abre: 0.12 }]
const burpee = serie(bB, {
  desde: 0.95, recoge: 2, brazos: impulso(166), quieto: 0.08, sube: 0.5, hondo: 48,
  antes: [
    k(0, { ...enSitio(bB[0], 5, 1, 4), brazo: COLGANDO }), k(0.55, cucl), k(0.68, cucl), k(0.86, recogido(66, 84, 0.52, -0.34)), k(1.06, { ...pl(0.1), tronco: [0] }), k(1.5, pl(0.1)),
    k(1.68, recogido(66, 84, 0.52, -0.34)), k(1.9, cucl), k(2.02, cucl), k(2.42, { ...enSitio(bB[0], 78, 42, -20), tronco: [12] }),
  ],
})

// ------------------------------------------------------------------ catálogo

export const PLIOMETRIA: Clip[] = [
  solo('pogos', 'yaiza', 0.48, pogos, [fase(0, 'Toca y rebota con los tobillos', 'ciclica')], { camara: { azimut: 58, elevacion: 5 }, poses: [0.08, 0.32] }),
  solo('termometro-saltos', 'airam', termo.dur, termo.cuadros, [fase(0, 'Pequeño: solo tobillos', 'concentrica'), fase(0.9, 'Mediano: ayuda la rodilla', 'concentrica'), fase(1.54, 'Grande: todo el cuerpo', 'concentrica'), fase(2.42, 'Frena la caída más alta', 'excentrica')], { camara: { azimut: 46, elevacion: 6 }, poses: [0.77, 1.35, 2.14] }),
  solo('rebote-pared', 'yaiza', 1.95, reboteP.slice(0, -1), [fase(0, 'Déjate caer con el cuerpo recto', 'transicion'), fase(0.78, 'Frena doblando los codos', 'excentrica'), fase(1.0, 'Empuja y vuelve a la vertical', 'concentrica')], { utileria: [{ tipo: 'pared', en: [0, 0, WP], giro: 180 }], camara: { azimut: 100, elevacion: 6 }, poses: [0.2, 1.0] }),
  solo('salto-estrella', 'yaiza', estrella.dur, estrella.cuadros, [fase(0, 'Flexiona y recoge los brazos', 'excentrica'), fase(0.6, 'Salta y abre la estrella', 'concentrica'), fase(1.29, 'Cierra, cae y amortigua', 'excentrica')], { camara: { azimut: 14, elevacion: 5 }, poses: [0.58, 1.03, 1.55] }),
  pareja('choque-palmas', choque.dur, { cuadros: enTodos(choque.cuadros, -SC) }, { cuadros: enTodos(choque.cuadros, SC, 180) }, [fase(0, 'A la señal, flexionen a la vez', 'excentrica'), fase(0.68, 'Salten hacia arriba y choquen suave', 'concentrica'), fase(1.28, 'Caigan en el mismo sitio y amortigüen', 'excentrica')], { camara: { azimut: 72, elevacion: 6 }, poses: [0.6, 1.05] }),
  solo('toca-marca', 'airam', marca.dur, marca.cuadros, [fase(0, 'Baja rápido y lleva los brazos atrás', 'excentrica'), fase(0.62, 'Salta y marca lo más alto que puedas', 'concentrica'), fase(1.27, 'Cae en el mismo sitio', 'excentrica')], { utileria: [{ tipo: 'pared', en: [XM, 0, 0], giro: -90, alto: 2.6 }], camara: { azimut: -34, elevacion: 5 }, poses: [0.58, 1.02] }),
  solo('salto-sentado', 'airam', sentado.dur, sentado.cuadros, [fase(0, 'Quieto un segundo, con los pies firmes', 'isometrica'), fase(0.72, 'Empuja el suelo y salta', 'concentrica'), fase(1.56, 'Cae y amortigua', 'excentrica')], { corte: true, utileria: [banco(-0.42)], camara: { azimut: 58, elevacion: 7 }, poses: [0.5, 1.34] }),
  solo('salto-rodillas', 'airam', rodillasP.dur, rodillasP.cuadros, [fase(0, 'Flexiona y lleva los brazos atrás', 'excentrica'), fase(0.62, 'Salta y sube las rodillas', 'concentrica'), fase(1.15, 'Estira las piernas y amortigua', 'excentrica')], { camara: { azimut: 62, elevacion: 5 }, poses: [0.58, 1.06, 1.6] }),
  solo('zancada-salto', 'yaiza', TZ * 2, tijeraV, fasesAlternas([fase(0, 'Cae en zancada y frena', 'excentrica'), fase(0.55, 'Salta y cambia de pierna en el aire', 'concentrica')], TZ), { camara: { azimut: 66, elevacion: 6 }, poses: [0.4, TZ - VZ / 2] }),
  solo('charcos', 'yaiza', charcos.dur, charcos.cuadros, [fase(0, 'Flexiona y lleva los brazos atrás', 'excentrica'), fase(0.7, 'Enlaza los charcos, cada vez más fuerte', 'ciclica'), fase(2.5, 'Clava la última caída', 'excentrica')], { corte: true, utileria: CHARCOS.flatMap(([a, b]) => [linea(a), linea(b)]), camara: { azimut: 66, elevacion: 11, sigue: true }, poses: [0.6, 1.56, 2.27] }),
  solo('zigzag-cuerda', 'airam', zigzag.dur, zigzag.cuadros, [fase(0, 'Prepárate a un lado de la cuerda', 'transicion'), fase(0.5, 'Cruza en diagonal con rebotes cortos', 'ciclica'), fase(bZ[7].t, 'Frena al final', 'excentrica')], { corte: true, utileria: [{ tipo: 'cuerda', puntos: [[0, 0.012, -1.55], [0, 0.012, 1.5]], radio: 0.026 }], camara: { azimut: 32, elevacion: 13, sigue: true }, poses: [0.66, 1.12] }),
  solo('valla-lateral', 'yaiza', 1.48, valla, [fase(0, 'Frena y prepara el cambio', 'excentrica'), fase(0.16, 'Salta de lado con los pies juntos', 'concentrica'), fase(0.74, 'Frena al otro lado', 'excentrica'), fase(0.9, 'Y vuelve', 'concentrica')], { utileria: [{ tipo: 'valla', en: [0, 0, 0.04], giro: 90, alto: 0.15, color: 'amarillo' }], camara: { azimut: 16, elevacion: 8 }, poses: [0.14, 0.51] }),
  solo('pata-coja-aros', 'yaiza', coja.dur, coja.cuadros, [fase(0, 'Flexiona la pierna de apoyo', 'excentrica'), fase(0.6, 'Salta y cae con el mismo pie', 'ciclica'), fase(3.5, 'Frena con los dos pies', 'excentrica')], { corte: true, utileria: [0, 1, 2, 3].map((i): Utileria => ({ tipo: 'aro', en: [0, 0, -0.56 + i * 0.5] as V3, diametro: 0.46, color: (['amarillo', 'rojo', 'verde', 'azul'] as const)[i] })), camara: { azimut: 56, elevacion: 11, sigue: true }, poses: [0.83, 1.45] }),
  solo('batida-valla', 'airam', batida.dur, batida.cuadros, [fase(0, 'Acelera con pasos cada vez más vivos', 'ciclica'), fase(1.12, 'Bate con un pie y sube la rodilla', 'concentrica'), fase(1.77, 'Cae con los dos y frena', 'excentrica')], { corte: true, utileria: [{ tipo: 'valla', en: [0, 0, 0.2], alto: 0.2, color: 'rojo' }], camara: { azimut: 68, elevacion: 8, sigue: true }, poses: [1.2, 1.5, 2.0] }),
  solo('triple-salto', 'yaiza', triple.dur, triple.cuadros, [fase(0, 'Sal con los dos pies', 'concentrica'), fase(1.17, 'Mismo pie', 'concentrica'), fase(1.84, 'Otro pie', 'concentrica'), fase(2.51, 'Juntos: cae y frena', 'excentrica')], { corte: true, utileria: [linea(-1.78)], camara: { azimut: 70, elevacion: 8, sigue: true }, poses: [1.64, 2.31, 3.0] }),
  solo('empuje-banco', 'airam', TE * 2, empujeB, fasesAlternas([fase(0, 'Frena y carga la pierna del banco', 'excentrica'), fase(0.4, 'Empuja y cambia de pie en el aire', 'concentrica')], TE), { utileria: [banco(ZB)], camara: { azimut: 62, elevacion: 7 }, poses: [0.3, 0.92] }),
  solo('lateral-banco', 'yaiza', TL * 2, lateralB, fasesAlternas([fase(0, 'Frena y carga la pierna del banco', 'excentrica'), fase(0.45, 'Sube y cruza por encima', 'concentrica')], TL), { utileria: [{ tipo: 'banco', en: [0, 0, 0], giro: 90, largo: 1.7 }], camara: { azimut: 14, elevacion: 9 }, poses: [0.3, 0.95] }),
  solo('salto-banco', 'yaiza', subeB.dur, subeB.cuadros, [fase(0, 'Flexiona y lleva los brazos atrás', 'excentrica'), fase(0.64, 'Salta y recoge las piernas', 'concentrica'), fase(1.29, 'Cae suave, con los pies enteros', 'excentrica'), fase(2.0, 'Estírate; después baja caminando', 'concentrica')], { corte: true, utileria: [banco(0.17)], camara: { azimut: 62, elevacion: 7 }, poses: [0.6, 1.04, 1.6] }),
  solo('salto-profundidad', 'airam', profundo.dur, profundo.cuadros, [fase(0, 'Da un paso al vacío, sin saltar', 'transicion'), fase(pv.t1, 'Toca el suelo y sal enseguida', 'excentrica'), fase(pv.t1 + 0.16, 'Salta lo más alto que puedas', 'concentrica'), fase(pv.t1 + 0.79, 'Amortigua la segunda caída', 'excentrica')], { corte: true, utileria: [banco(-0.44)], camara: { azimut: 60, elevacion: 7 }, poses: [0.9, pv.t1 + 0.13, pv.t1 + 0.53] }),
  solo('caida-largo', 'yaiza', largoB.dur, largoB.cuadros, [fase(0, 'Da un paso al vacío, sin saltar', 'transicion'), fase(pv.t1, 'Toca y lleva los brazos atrás', 'excentrica'), fase(pv.t1 + 0.18, 'Salta hacia delante', 'concentrica'), fase(pv.t1 + 0.73, 'Clava la caída: ni un paso más', 'excentrica')], { corte: true, utileria: [banco(-0.44)], camara: { azimut: 68, elevacion: 8 }, poses: [0.9, pv.t1 + 0.51, pv.t1 + 1.1] }),
  solo('flexion-despegue', 'airam', 2.8, despegue, [fase(0, 'Baja con control', 'excentrica'), fase(1.0, 'Empuja hasta despegar las manos', 'concentrica'), fase(1.52, 'Recibe doblando los codos', 'excentrica'), fase(1.8, 'Vuelve a la plancha', 'concentrica')], { utileria: [banco(zi - 0.02)], camara: { azimut: 64, elevacion: 9 }, poses: [0.9, 1.38] }),
  solo('burpee-salto', 'airam', burpee.dur, burpee.cuadros, [fase(0, 'Agáchate y apoya las manos', 'excentrica'), fase(0.68, 'Lleva los pies atrás de un salto', 'transicion'), fase(1.06, 'Plancha: cuerpo en línea', 'isometrica'), fase(1.5, 'Recoge los pies de otro salto', 'transicion'), fase(2.02, 'Levántate y salta', 'concentrica'), fase(3.3, 'Cae suave', 'excentrica')], { camara: { azimut: 64, elevacion: 8 }, poses: [0.6, 1.3, 3.06] }),
  solo('plancha-saltarina', 'yaiza', 1.0, saltarina, [fase(0, 'Abre los pies de un salto', 'ciclica'), fase(0.5, 'Ciérralos sin mover la cadera', 'ciclica')], { camara: { azimut: 138, elevacion: 16 }, poses: [0.1, 0.62] }),
  solo('comba-doble', 'yaiza', TCD, combaD, [fase(0, 'Rebota con los metatarsos', 'excentrica'), fase(0.12, 'Salta alto y recto: dos vueltas de cuerda', 'concentrica')], { utileria: [{ tipo: 'comba', vueltas: 2, fase: 1 - (((2 * PCD) / TCD) % 1) }], camara: { azimut: 34, elevacion: 5 }, poses: [0.1, SCD + (TCD - SCD) / 2] }),
]
