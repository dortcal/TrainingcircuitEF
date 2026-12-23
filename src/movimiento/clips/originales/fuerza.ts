import type { Clip, Cuadro } from '../../clip'
import type { Brazo, Postura } from '../../postura'
import {
  BOCA_ARRIBA, BRAZOS, DE_PIE, RM, alterno, ang, ciclo, con, conBalon, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo, tabla, zHombro,
} from '../base'
import { ESTILOS, type Estilo, enCinta } from '../marcha'
import { bD, colcha, dos, en, enTodos, mano, mezcla, pata, rodillas, talones } from './comun'

const MED = (vida: Extract<NonNullable<Clip['utileria']>[number], { tipo: 'balon' }>['vida']) => ({ tipo: 'balon' as const, radio: RM, medicinal: true, vida })

// ------------------------------------------------------------------ pared

const ZW = 0.5
const muroE = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.7 - 0.012 * t, z: -0.13 + 0.025 * t, inclina: 26 + 3 * t }, tronco: [2], cabeza: [-16],
  piernaI: pisa(0.1, 0.14, { giro: 4 }), piernaD: pisa(-0.1, -0.56, { giro: 2, talon: 34 + 4 * t }),
  ...dos(mano([0.19, 1.1, ZW - 0.02], [0, 0, 1], [0.05, 1, 0], [0.7, -1, -0.2])),
})
const tib = (t: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: 0.775, z: 0, inclina: 0 }, pierna: pisa(0.09, 0.29, { giro: 4, talon: -30 * t }), brazo: { hombro: [-4, 14, 0], codo: 10, prono: 110, mano: 'plana' }, cabeza: [2] })

// ------------------------------------------------------------------ banco

const silla = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: -0.045 * (1 - t * 0.4), y: mezcla(0.822, 0.4, t), z: mezcla(-0.02, -0.33, t), inclina: 30 * Math.sin(Math.PI * Math.min(1, t * 1.25) * 0.62) }, tronco: [4 * t], cabeza: [-14 * t],
  piernaD: pisa(-0.08, 0.05, { giro: 6 }), piernaI: ang([mezcla(24, 110, t), 2, 0], mezcla(22, 16, t), 6), brazo: { hombro: [mezcla(30, 96, t), 6, 0], codo: 8, prono: 92, mano: 'plana' },
})

// ------------------------------------------------------------------ tumbado

const mesa = (f: number, r: number): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, cabeza: [6], pierna: ang([f, 7, 0], r, 6), brazo: { hombro: [-6, 26, 0], codo: 6, prono: 150, mano: 'plana' } })

const cam = (zI: number, zD: number, aI = 0, aD = 0): Postura => {
  const m = (zI + zD) / 2
  return con(BOCA_ARRIBA, {
    brazo: { hombro: [-6, 28, 0], codo: 6, prono: 150, mano: 'plana' }, pelvis: { x: 0, z: -0.04, inclina: mezcla(-113, -104, (m - 0.5) / 0.3) }, columna: [-3, -2, 0], cabeza: [40],
    pierna: undefined, piernaI: { pie: [0.09, zI], giro: 3, y: aI, talon: -12 * (m > 0.6 ? 1 : 0.3) }, piernaD: { pie: [-0.09, zD], giro: 3, y: aD, talon: -12 * (m > 0.6 ? 1 : 0.3) },
  })
}
const Z0 = 0.5, Z1 = 0.62, Z2 = 0.74
const puenteC: Cuadro[] = [
  k(0, cam(Z0, Z0)), k(0.3, cam((Z0 + Z1) / 2, Z0, 0.05)), k(0.6, cam(Z1, Z0)), k(0.9, cam(Z1, (Z0 + Z2) / 2, 0, 0.05)), k(1.2, cam(Z1, Z2)), k(1.5, cam((Z1 + Z2) / 2, Z2, 0.05)), k(1.8, cam(Z2, Z2)), k(2.6, cam(Z2, Z2)),
  k(2.9, cam(Z2, (Z1 + Z2) / 2, 0, 0.05)), k(3.2, cam(Z2, Z1)), k(3.5, cam((Z2 + Z0) / 2, Z1, 0.05)), k(3.8, cam(Z0, Z1)), k(4.1, cam(Z0, (Z0 + Z1) / 2, 0, 0.05)), k(4.4, cam(Z0, Z0)),
]

const letra = (sube: number, b: Brazo): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: 90 }, pierna: ang([0, 5, 0], 2, -50), columna: [-1 * sube, -6 * sube, -8 * sube], cabeza: [-4], brazo: b })
const LY: Brazo = { hombro: [176, 34, 0], codo: 6, prono: 40, mano: 'plana' }, LT: Brazo = { hombro: [-12, 92, 0], codo: 5, prono: 30, mano: 'plana' }, LW: Brazo = { hombro: [-24, 62, -84], codo: 92, prono: 82, mano: 'plana' }

const alme = (a: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, ladea: 90, gira: 0 }, tronco: [2, 0, 0], cabeza: [0, 14, 0],
  piernaI: ang([48, 0, 0], 88, 0), piernaD: ang([48, 34 * a, 42 * a], 88, 0),
  brazoI: { hombro: [160, 0, 0], codo: 100, prono: 60, mano: 'plana' }, brazoD: { en: [-0.15, 0.075, 0.03], rel: 'pelvis', palma: [1, -0.15, -0.1], dedos: [0.35, -0.45, 0.9], codoHacia: [-1, 0.1, -0.35], mano: 'plana' },
})

const TPE = 1.6
const pedal = ciclo(TPE, 12, (x) => {
  const l = (f: number) => {
    const w = 2 * Math.PI * (x + f)
    return ang([72 + 30 * Math.cos(w), 1, 0], 62 - 42 * Math.sin(w) + 6 * Math.cos(w), 4)
  }
  return { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, columna: [4, 4, 2], cabeza: [8], piernaI: l(0), piernaD: l(0.5), brazo: { hombro: [-6, 26, 0], codo: 6, prono: 150, mano: 'plana' } } as Postura
})

// ------------------------------------------------------------------ apoyos de manos

const zc = zHombro(0.488)
const pl: Postura = { ...tabla(0.488, { abre: 0.2 }), brazo: manoSuelo(0.2, zc, { gira: 6, codo: [0.6, 0, -1] }), cabeza: [-8] }
const ZBA = zc - 0.17
const arr = (x: number, y = 0.16): Postura => ({ ...pl, brazo: undefined, brazoI: pl.brazo, pelvis: { ...pl.pelvis, x: 0.05 }, brazoD: mano([x + 0.075, y, ZBA], [-0.77, -0.64, 0], [0.4, -0.5, 0.75], [-0.8, 0.3, -0.5], 'mundo', 'balon') })
const plAlza: Postura = { ...arr(0, 0.3), brazoD: mano([0.02, 0.26, ZBA + 0.06], [-0.5, -0.8, 0], [0.5, -0.4, 0.7], [-0.8, 0.3, -0.5]) }
const arrastra: Cuadro[] = [k(0, pl), k(0.45, plAlza), k(0.75, arr(0.15)), k(0.95, arr(0.15)), k(1.7, arr(-0.15)), k(2.0, { ...arr(-0.15), brazoD: mano([-0.16, 0.24, ZBA + 0.1], [0, -1, 0], [0, -0.3, 1], [-0.8, 0.3, -0.5]) }), k(2.35, pl)]

const inv = (t: number): Postura => {
  const y = mezcla(0.125, 0.455, t), i = mezcla(-26, -86, t), zs = -0.4
  return {
    apoyo: 'libre', pelvis: { x: 0, y, z: zs + 0.41 * Math.sin(-i * Math.PI / 180) + mezcla(0.06, 0, t), inclina: i }, tronco: [4 * (1 - t)], cabeza: [mezcla(10, 26, t)],
    pierna: pisa(0.11, 0.42, { giro: 5 }), brazo: manoSuelo(0.2, zs, { gira: 62, codo: [0.35, 0, -1] }),
  }
}
const cang: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.27, z: 0, inclina: -56 }, tronco: [4], cabeza: [22], pierna: pisa(0.12, 0.46, { giro: 6 }), brazo: manoSuelo(0.22, -0.34, { gira: 62, codo: [0.35, 0, -1] }) }
const cangT: Postura = {
  ...cang, pierna: undefined, brazo: undefined, pelvis: { x: 0.03, y: 0.33, z: 0.02, inclina: -46, gira: 6 }, tronco: [14, 0, 14], cabeza: [16],
  piernaD: pisa(-0.12, 0.46, { giro: 6 }), piernaI: ang([118, -8, 0], 38, 4), brazoI: manoSuelo(0.24, -0.34, { gira: 62, codo: [0.35, 0, -1] }), brazoD: { hombro: [92, -14, 0], codo: 4, prono: 100, mano: 'plana' },
}

const barco = (t: number): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -34 - 4 * t }, tronco: [8], cabeza: [6], pierna: ang([mezcla(82, 76, t), 2, 0], mezcla(84, 22, t), 2), brazo: { hombro: [mezcla(56, 58, t), 6, 0], codo: 8, prono: 82, mano: 'plana' } })

const vflex = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.76, 0.7, t), z: mezcla(-0.23, -0.14, t), inclina: mezcla(140, 148, t) }, tronco: [mezcla(6, 2, t)], cabeza: [mezcla(0, 6, t)],
  pierna: pisa(0.12, -0.52, { giro: 3, talon: mezcla(28, 40, t) }), brazo: manoSuelo(0.22, 0.13 + 0.06, { gira: 0, codo: [0.8, 0, -0.8] }),
})

// ------------------------------------------------------------------ desplazamientos

const TF = 1.3, VF = 0.3
const foca = ciclo(TF, 12, (x) => {
  const v = VF * TF * 0.62, I = pata(x, 0, v), D = pata(x, 0.5, v), w = 2 * Math.PI * x
  return {
    apoyo: 'libre', pelvis: { x: 0.02 * Math.sin(w), y: 0.125, z: 0, inclina: 80, gira: 5 * Math.cos(w) }, columna: [-14, -12, -9], cabeza: [-12], pierna: ang([-6, 3, 0], 2, -54),
    brazoI: manoSuelo(0.21, 0.36 + I.d, { y: 0.05 * I.y, gira: 14, codo: [0.35, 0.4, -1] }), brazoD: bD(manoSuelo(0.21, 0.36 + D.d, { y: 0.05 * D.y, gira: 14, codo: [0.35, 0.4, -1] })),
  } as Postura
})
const TG = 1.1, VG = 0.12
const gluteos = ciclo(TG, 10, (x) => {
  const w = 2 * Math.PI * x, c = Math.cos(w), s = Math.sin(w)
  const b = (q: number): Brazo => ({ hombro: [q * 38, 12, 0], codo: 84, prono: 78, mano: 'corre' })
  return { apoyo: 'cuerpo', pelvis: { x: 0.02 * s, z: 0, inclina: 0, gira: 14 * c, ladea: 6 * s }, tronco: [4, -5 * s, -18 * c], cabeza: [-2, 0, 5 * c], piernaI: ang([91, 6 - 12 * c, 4], 5, 4), piernaD: ang([91, 6 + 12 * c, 4], 5, 4), brazoI: b(c), brazoD: b(-c) } as Postura
})

const DRA = 0.62
const ran0 = (z: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.27, z: z - 0.13, inclina: 40 }, tronco: [16], cabeza: [-24], pierna: pisa(0.18, z + 0.05, { giro: 26, talon: 26, rodilla: [0.75, 0, 1] }), brazo: manoSuelo(0.08, z + 0.24, { gira: 0, codo: [0.5, 0.2, -1] }),
})
const rana: Cuadro[] = [
  k(0, ran0(0)), k(0.35, ran0(0)), k(0.62, { apoyo: 'libre', pelvis: { x: 0, y: 0.82, z: 0.2, inclina: 14 }, pierna: pisa(0.16, 0.05, { giro: 18, talon: 60 }), cabeza: [-12], brazo: { hombro: [130, 14, 0], codo: 20, prono: 88, mano: 'plana' } }, true),
  k(0.84, { apoyo: 'libre', pelvis: { x: 0, y: 0.92, z: DRA * 0.62, inclina: 12 }, pierna: ang([64, 20, 24], 84, -10), tronco: [6], cabeza: [-10], brazo: { hombro: [110, 14, 0], codo: 20, prono: 88, mano: 'plana' } }, true),
  k(1.05, { apoyo: 'libre', pelvis: { x: 0, y: 0.66, z: DRA - 0.12, inclina: 22 }, pierna: pisa(0.18, DRA + 0.05, { giro: 24, talon: 14 }), tronco: [8], cabeza: [-16], brazo: { hombro: [70, 12, 0], codo: 22, prono: 90, mano: 'plana' } }),
  k(1.45, ran0(DRA)), k(2.0, ran0(DRA)),
]

// ------------------------------------------------------------------ balón medicinal

const slam: Cuadro[] = [
  k(0, { ...DE_PIE, pierna: pisa(0.17, 0.03, { giro: 10 }), flexion: 10, ...conBalon(-0.1, 0.22) }),
  k(0.7, { ...DE_PIE, pierna: pisa(0.17, 0.03, { giro: 10, talon: 20 }), flexion: 4, tronco: [-6], cabeza: [-8], ...conBalon(0.47, 0.06, 0, RM, [1, -0.1, 0.3]) }),
  k(0.98, { pierna: pisa(0.17, 0.03, { giro: 10 }), flexion: 44, pelvis: { inclina: 38 }, tronco: [22], cabeza: [-14], ...conBalon(0.0, 0.42) }),
  k(1.1, { pierna: pisa(0.17, 0.03, { giro: 10 }), flexion: 56, pelvis: { inclina: 44 }, tronco: [24], cabeza: [-18], brazo: { hombro: [40, 12, 0], codo: 10, prono: 130, mano: 'plana' } }),
  k(1.75, { apoyo: 'libre', pierna: pisa(0.2, 0.03, { giro: 16 }), pelvis: { x: 0, y: 0.39, z: -0.22, inclina: 44 }, tronco: [12], cabeza: [-26], ...dos(mano([RM, 0.12, 0.4], [-1, 0, 0], [0, -0.7, 0.7], [0.6, 0, -1], 'mundo', 'balon')) }),
  k(2.0, { apoyo: 'libre', pierna: pisa(0.2, 0.03, { giro: 16 }), pelvis: { x: 0, y: 0.39, z: -0.22, inclina: 44 }, tronco: [12], cabeza: [-26], ...dos(mano([RM, 0.12, 0.4], [-1, 0, 0], [0, -0.7, 0.7], [0.6, 0, -1], 'mundo', 'balon')) }),
]

const lena = (t: number): Postura => ({
  piernaI: pisa(0.17, 0.03, { giro: 10, talon: mezcla(0, 24, t) }), piernaD: pisa(-0.17, 0.03, { giro: 10, talon: mezcla(24, 0, t) }), flexion: mezcla(8, 58, t), pelvis: { inclina: mezcla(0, 24, t), gira: mezcla(16, -14, t) },
  tronco: [mezcla(-2, 14, t), 0, mezcla(30, -30, t)], cabeza: [mezcla(-10, -8, t), 0, mezcla(-4, 4, t)], ...conBalon(mezcla(0.36, -0.26, t), mezcla(0.26, 0.32, t), 0, RM, [0.9, -0.6, 0]),
})
const TH = 3.2
const halo = ciclo(TH, 12, (x) => {
  const w = 2 * Math.PI * x, X = 0.2 * Math.sin(w), Z = 0.24 * Math.cos(w)
  const m = (s: number): Brazo => ({ en: [X + s * RM, 0.29 - 0.05 * Math.cos(w), Z], rel: 'torax', palma: [-s, 0, 0], dedos: [0, Math.cos(w) > 0 ? 0.8 : 0.5, Math.cos(w) > 0 ? 0.5 : -0.5 + 0.8 * Math.abs(Math.sin(w))], codoHacia: [s, 0.1, 0.6], mano: 'balon' })
  return { ...DE_PIE, pierna: pisa(0.15, 0.05, { giro: 9 }), flexion: 10, tronco: [2], cabeza: [-2], brazoI: m(1), brazoD: m(-1), brazo: undefined } as Postura
})

const gira = (g: number, z = 0.33): Postura => ({
  piernaI: pisa(0.17, 0.03, { giro: 8, talon: g < 0 ? 26 : 0 }), piernaD: pisa(-0.17, 0.03, { giro: 8, talon: g > 0 ? 26 : 0 }), flexion: 26,
  pelvis: { inclina: 8, gira: g * 0.4 }, tronco: [4, 0, g * 0.6], cabeza: [0, 0, 12], ...conBalon(-0.08, z),
})
const abre = (g: number): Postura => ({ ...gira(g), brazoI: { hombro: [62, 16, 0], codo: 16, prono: 60, mano: 'plana' }, brazoD: { hombro: [62, 16, 0], codo: 16, prono: 60, mano: 'plana' } })
const SL = 0.95

// ------------------------------------------------------------------ espaldera

const ZE = 0.455
const tr = (hI: number, hD: number, fI: number, fD: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0.02 * Math.sign(fD - fI), y: (fI + fD) * 0.07 + 0.72, z: 0.1, inclina: 6 }, tronco: [2], cabeza: [-14],
  piernaI: { pie: [0.13, 0.42], y: fI * 0.14 + 0.02, giro: 10, talon: 4 }, piernaD: { pie: [-0.13, 0.42], y: fD * 0.14 + 0.02, giro: 10, talon: 4 },
  brazoI: mano([0.21, hI * 0.14, ZE - 0.034], [0, -0.2, 1], [0, 1, 0.2], [0.8, -1, -0.3], 'mundo', 'agarre'), brazoD: mano([-0.21, hD * 0.14, ZE - 0.034], [0, -0.2, 1], [0, 1, 0.2], [-0.8, -1, -0.3], 'mundo', 'agarre'),
})
const SUBE: [number, number, number, number][] = [[9, 9, 1, 1], [10, 9, 1, 2], [10, 11, 3, 2], [12, 11, 3, 4], [12, 12, 4, 4]]
const escala: Cuadro[] = [...SUBE.map((h, i) => k(i * 0.7, tr(...h))), ...SUBE.slice(1, 4).reverse().map((h, i) => k(3.4 + i * 0.7, tr(...h)))]
const colg = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 1.265 + 0.01 * t, z: -0.07, inclina: -8 * t }, tronco: [8 * t], hombros: [2], cabeza: [4 * t], pierna: ang([mezcla(4, 88, t), 3, 0], mezcla(10, 92, t), mezcla(-26, 0, t)),
  brazo: mano([0.24, 2.24, -0.214], [0, 0, 1], [0, 1, 0.1], [1, 0, 0.3], 'mundo', 'agarre'),
})

// ------------------------------------------------------------------ parejas

const nor = (c: number): Postura => ({ ...rodillas(c), brazo: { hombro: [40 + c * 0.7, 10, 0], codo: 92 - c, prono: 100, mano: 'plana' } })
const sujeta: Postura = { ...talones(0.75, 64), tronco: [10], cabeza: [-34], ...dos(mano([0.085, 0.135, 0.37], [0, -1, 0], [0.1, -0.2, 1], [0.8, 0.4, -0.4], 'mundo', 'agarre')) }

const lento: Estilo = { ...ESTILOS.marcha, paso: 0.55, delante: 0.12, detras: -0.13, alto: 0.8, talon0: -8, talon1: 26 }
const TW = lento.paso * 2, VW = 0.25 / (lento.apoyo * TW)
const lleva = enCinta(lento, { extra: () => ({ tronco: [6], cabeza: [-8], brazoI: mano([0.11, 0.58, 0.36], [-0.25, 1, 0], [-0.4, 0.1, 1], [0.6, -0.8, -0.8], 'mundo', 'agarre'), brazoD: mano([-0.11, 0.58, 0.36], [0.25, 1, 0], [0.4, 0.1, 1], [-0.6, -0.8, -0.8], 'mundo', 'agarre') }) })
const carre = ciclo(TW, 12, (x) => {
  const v = VW * TW * 0.62, I = pata(x, 0.5, v), D = pata(x, 0, v), w = 2 * Math.PI * x
  return {
    apoyo: 'libre', pelvis: { x: -0.015 * Math.sin(w), y: 0.55, z: -0.41, inclina: 95, ladea: 0 }, tronco: [-2], cabeza: [-20], pierna: ang([-2, 6, 0], 4, -34),
    brazoI: manoSuelo(0.17, 0.0 + I.d, { y: 0.05 * I.y, gira: 8, codo: [0.6, 0, -1] }), brazoD: bD(manoSuelo(0.17, 0.0 + D.d, { y: 0.05 * D.y, gira: 8, codo: [0.6, 0, -1] })),
  } as Postura
})

const SR = 0.56
/** Sentados frente a frente, planta con planta; `d` lleva la pica hacia el pecho propio (-1) o hacia el otro (1). */
const rema = (d: number, x: number): Postura => ({
  apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: 15 * d + 2 }, tronco: [6 + 5 * d], cabeza: [-6 - 8 * d], pierna: pisa(0.1, SR - 0.07, { giro: 4 }),
  ...dos(mano([x, 0.44, SR + 0.17 * d], [0, -1, 0.2], [0, 0.2, 1], [0.35, -0.5, -1], 'mundo', 'agarre')),
})
const remT = [0, 1.0, 1.4, 2.4, 2.8], remD = [0, 1, 1, -1, -1]

const esp = (y: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z: 0, inclina: 0 }, pierna: pisa(0.115, mezcla(0.47, 0.3, (y - 0.5) / 0.26), { giro: 5 }), ...dos(BRAZOS.pecho), cabeza: [-2] })
const espC: Cuadro[] = [k(0, esp(0.72)), k(1.5, esp(0.5)), k(2.3, esp(0.5)), k(3.6, esp(0.72))]

export const FUERZA_ORIGINAL: Clip[] = [
  solo('mover-pared', 'airam', 5, [k(0, muroE(0)), k(1, muroE(1)), k(3.6, muroE(1)), k(4.6, muroE(0))], [fase(0, 'Coloca las manos y aumenta la presión poco a poco', 'isometrica'), fase(1, 'Empuja fuerte y sigue respirando', 'isometrica'), fase(3.6, 'Afloja despacio', 'transicion')], { respira: 1.6, utileria: [{ tipo: 'pared', en: [0, 0, ZW], giro: 180 }], camara: { azimut: 112, elevacion: 7 }, poses: [0, 2.4] }),
  solo('puntas-pared', 'yaiza', 2.6, [k(0, tib(0)), k(0.8, tib(1)), k(1.3, tib(1)), k(2.3, tib(0))], [fase(0, 'Sube las puntas; los talones no se mueven', 'concentrica'), fase(0.8, 'Aguanta un instante', 'isometrica'), fase(1.3, 'Baja frenando, sin golpear', 'excentrica')], { utileria: [{ tipo: 'pared', en: [0, 0, -0.118] }], camara: { azimut: 58, elevacion: 8 }, poses: [0, 1] }),
  solo('banco-una-pierna', 'airam', 4.2, [k(0, silla(0)), k(1.7, silla(1)), k(2.1, silla(1)), k(3.6, silla(0))], [fase(0, 'Baja contando hasta tres', 'excentrica'), fase(1.7, 'Roza el banco sin desplomarte', 'isometrica'), fase(2.1, 'Sube empujando con todo el pie', 'concentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.6 }], camara: { azimut: 62, elevacion: 8 }, poses: [0, 1.9] }),
  solo('balon-rodillas', 'yaiza', 3.6, [k(0, mesa(88, 88)), k(1.4, mesa(37, 82)), k(1.6, mesa(37, 82)), k(2.9, mesa(88, 88))], [fase(0, 'Aprieta el balón y baja los talones', 'excentrica'), fase(1.4, 'Toca el suelo sin soltar la presión', 'isometrica'), fase(1.6, 'Sube las rodillas', 'concentrica')], { suelo: true, utileria: [colcha(-0.1), { tipo: 'balon', radio: 0.09, vida: [{ t: 0, en: 'rodillas' }] }], camara: { azimut: 60, elevacion: 15 }, poses: [0, 1.5] }),
  pareja('caida-rodillas', 5, { cuadros: enTodos([k(0, sujeta), k(2.5, { ...sujeta, tronco: [12] })], -0.74) }, { cuadros: [k(0, nor(0)), k(2.4, nor(30)), k(2.9, nor(30)), k(4.3, nor(0))] }, [fase(0, 'Inclínate en bloque, muy despacio', 'excentrica'), fase(2.4, 'Para antes de perder el control', 'isometrica'), fase(2.9, 'Vuelve sin doblar la cadera', 'concentrica')], { utileria: [colcha(-0.35, 2.2)], camara: { azimut: 76, elevacion: 10 }, poses: [0, 2.6] }),
  solo('puente-caminante', 'airam', 4.7, puenteC, [fase(0, 'Aleja los talones con pasos cortos', 'excentrica'), fase(1.8, 'Aguanta con la cadera alta', 'isometrica'), fase(2.6, 'Vuelve paso a paso', 'concentrica')], { suelo: true, utileria: [colcha(-0.05, 2)], camara: { azimut: 72, elevacion: 13 }, poses: [0, 2.2] }),
  solo('grua-balon', 'yaiza', 4.8, alterno(arrastra, 2.4), fasesAlternas([fase(0, 'Cruza la mano por debajo del cuerpo', 'isometrica'), fase(0.9, 'Arrastra el balón sin girar la cadera', 'concentrica'), fase(1.75, 'Vuelve a apoyar', 'isometrica')], 2.4), { utileria: [MED([{ t: 0, en: 'suelo', p: [0.15, RM, ZBA] }, { t: 0.95, en: 'suelo', p: [0.15, RM, ZBA] }, { t: 1.7, en: 'suelo', p: [-0.15, RM, ZBA] }, { t: 3.35, en: 'suelo', p: [-0.15, RM, ZBA] }, { t: 4.1, en: 'suelo', p: [0.15, RM, ZBA] }])], camara: { azimut: 40, elevacion: 14 }, poses: [0.9, 1.5] }),
  solo('mesa-invertida', 'airam', 4, [k(0, inv(0)), k(1, inv(1)), k(2.4, inv(1)), k(3.5, inv(0))], [fase(0, 'Empuja el suelo y sube la cadera', 'concentrica'), fase(1, 'Tronco y muslos planos como una mesa', 'isometrica'), fase(2.4, 'Siéntate despacio', 'excentrica')], { camara: { azimut: 68, elevacion: 10 }, poses: [0, 1.6] }),
  solo('cangrejo-toque', 'yaiza', 2.8, alterno([k(0, cang), k(0.6, cangT), k(0.8, cangT), k(1.3, cang)], 1.4), fasesAlternas([fase(0, 'Sube una pierna y toca el pie con la mano contraria', 'concentrica'), fase(0.8, 'Apoya y cambia', 'excentrica')], 1.4), { camara: { azimut: 58, elevacion: 11 }, poses: [0, 0.7] }),
  solo('barco', 'airam', 5, [k(0, barco(0)), k(1.3, barco(1)), k(3, barco(1)), k(4.3, barco(0))], [fase(0, 'Alarga las piernas sin redondear la espalda', 'excentrica'), fase(1.3, 'Mantén el barco a flote y respira', 'isometrica'), fase(3, 'Recoge las rodillas', 'concentrica')], { suelo: true, respira: 1.4, utileria: [colcha(0.1)], camara: { azimut: 68, elevacion: 9 }, poses: [0, 2] }),
  pareja('carretilla', TW, { cuadros: carre }, { cuadros: enTodos(lleva.cuadros, -1.46) }, [fase(0, 'Pasos cortos de manos; quien sujeta sigue el ritmo', 'ciclica')], { cinta: [0, -VW], camara: { azimut: 68, elevacion: 9 }, poses: [0, 0.5] }),
  pareja('remo-pica', 4, { cuadros: remT.map((t, i) => k(t, en(rema(remD[i], 0.32), -SR))) , suelo: true }, { cuadros: remT.map((t, i) => k(t, en(rema(-remD[i], 0.16), SR, 180))), suelo: true }, [fase(0, 'Una persona tira de la pica; la otra la frena', 'concentrica'), fase(1.4, 'Cambien de papel sin tirones', 'excentrica')], { utileria: [{ tipo: 'pica-manos', largo: 1.0, color: 'rojo' }], camara: { azimut: 72, elevacion: 12 }, poses: [1.2, 2.6] }),
  pareja('espalda-con-espalda', 4.2, { cuadros: enTodos(espC, 0.115) }, { cuadros: enTodos(espC, -0.115, 180) }, [fase(0, 'Bajen a la vez, empujándose con la espalda', 'excentrica'), fase(1.5, 'Aguanten: si alguien afloja, se nota', 'isometrica'), fase(2.3, 'Suban contando juntos', 'concentrica')], { camara: { azimut: 80, elevacion: 8 }, poses: [0, 1.9] }),
  solo('foca', 'yaiza', TF, foca, [fase(0, 'Camina con las manos y arrastra las piernas', 'ciclica')], { cinta: [0, -VF], camara: { azimut: 58, elevacion: 13 }, poses: [0, 0.65] }),
  solo('rana', 'airam', 2.2, rana, [fase(0, 'Cuclillas con las manos en el suelo', 'excentrica'), fase(0.35, 'Salta hacia delante y arriba', 'concentrica'), fase(1.05, 'Cae suave y vuelve a cuclillas', 'excentrica')], { corte: true, camara: { azimut: 62, elevacion: 9 }, poses: [0.1, 0.84] }),
  solo('paseo-gluteos', 'yaiza', TG, gluteos, [fase(0, 'Avanza un glúteo y después el otro, sin usar las manos', 'ciclica')], { suelo: true, cinta: [0, -VG], camara: { azimut: 52, elevacion: 14 }, poses: [0, 0.55] }),
  pareja('pase-giro', 3, {
    cuadros: enTodos([k(0, gira(-40)), k(0.4, gira(30, 0.42)), k(0.5, abre(48)), k(0.95, abre(40)), k(1.95, abre(36)), k(2.4, gira(-10))], SL, 90),
  }, {
    cuadros: enTodos([k(0, abre(-36)), k(0.5, abre(-38)), k(0.95, gira(-6)), k(1.5, gira(40)), k(1.9, gira(-30, 0.42)), k(2.0, abre(-48)), k(2.5, abre(-38))], -SL, 90),
  }, [fase(0, 'Carga girando la cadera y lanza', 'concentrica'), fase(0.8, 'Recibe acompañando el giro', 'excentrica'), fase(1.5, 'Devuelve el pase', 'concentrica')], { utileria: [MED([{ t: 0, en: 'manos' }, { t: 0.45, en: 'libre', p: [0.3, 1.08, SL - 0.42] }, { t: 0.85, en: 'manos2' }, { t: 1.95, en: 'libre', p: [0.3, 1.08, -SL + 0.42] }, { t: 2.35, en: 'manos' }])], camara: { azimut: 90, elevacion: 9 }, poses: [0, 0.6, 1.5] }),
  solo('trueno', 'airam', 2.8, slam, [fase(0, 'Sube el balón y crece', 'concentrica'), fase(0.7, 'Lánzalo contra el suelo con todo el cuerpo', 'concentrica'), fase(1.15, 'Recógelo bajando con la espalda recta', 'excentrica')], { utileria: [MED([{ t: 0, en: 'manos' }, { t: 1.0, en: 'libre', p: [0, 0.62, 0.5] }, { t: 1.16, en: 'libre', p: [0, RM, 0.46] }, { t: 1.42, en: 'suelo', p: [0, RM, 0.42] }, { t: 1.75, en: 'manos' }])], camara: { azimut: 62, elevacion: 8 }, poses: [0.7, 1.05, 1.9] }),
  solo('escalar-espaldera', 'yaiza', 5.6, escala, [fase(0, 'Mano y pie contrarios: sube barra a barra', 'concentrica'), fase(3, 'Baja mirando dónde pisas', 'excentrica')], { utileria: [{ tipo: 'espaldera', en: [0, 0, 0.42], giro: 180 }, { tipo: 'colchoneta', en: [0, 0.03, -0.35], largo: 1.4 }], camara: { azimut: 148, elevacion: 6 }, poses: [0.7, 2.8] }),
  solo('rodillas-espaldera', 'airam', 3.6, [k(0, colg(0)), k(1.2, colg(1)), k(1.6, colg(1)), k(3, colg(0))], [fase(0, 'Sube las rodillas sin balancearte', 'concentrica'), fase(1.2, 'Aguanta un instante', 'isometrica'), fase(1.6, 'Baja frenando', 'excentrica')], { utileria: [{ tipo: 'espaldera', en: [0, 0, -0.2] }, { tipo: 'colchoneta', en: [0, 0.03, 0.35], largo: 1.4 }], camara: { azimut: 44, elevacion: 5 }, poses: [0, 1.4] }),
  solo('flexion-montana', 'yaiza', 3, [k(0, vflex(0)), k(1.2, vflex(1)), k(1.4, vflex(1)), k(2.5, vflex(0))], [fase(0, 'Baja la cabeza hacia el suelo, entre las manos', 'excentrica'), fase(1.4, 'Empuja y vuelve a la montaña', 'concentrica')], { camara: { azimut: 74, elevacion: 9 }, poses: [0, 1.3] }),
  solo('letras-espalda', 'airam', 6, [k(0, letra(0, { hombro: [160, 30, 0], codo: 10, prono: 40, mano: 'plana' })), k(0.7, letra(1, LY)), k(1.6, letra(1, LY)), k(2.3, letra(1, LT)), k(3.2, letra(1, LT)), k(3.9, letra(1, LW)), k(4.8, letra(1, LW)), k(5.6, letra(0.1, { hombro: [150, 34, 0], codo: 20, prono: 40, mano: 'plana' }))], [fase(0, 'Y: brazos arriba en diagonal, pulgares al techo', 'isometrica'), fase(1.7, 'T: brazos en cruz', 'isometrica'), fase(3.3, 'W: codos doblados, junta los omóplatos', 'isometrica'), fase(4.9, 'Descansa', 'excentrica')], { suelo: true, utileria: [colcha(0.05, 2)], camara: { azimut: 32, elevacion: 30 }, poses: [1.2, 2.8, 4.4] }),
  solo('almeja', 'yaiza', 3, [k(0, alme(0)), k(1, alme(1)), k(1.4, alme(1)), k(2.6, alme(0))], [fase(0, 'Abre la rodilla con los pies juntos', 'concentrica'), fase(1, 'Mantén sin girar la cadera', 'isometrica'), fase(1.4, 'Cierra despacio', 'excentrica')], { suelo: true, utileria: [colcha(0, 1.9, 0.1, 90)], camara: { azimut: 20, elevacion: 18 }, poses: [0, 1.2] }),
  solo('lenador', 'airam', 6, alterno([k(0, lena(0)), k(1, lena(1)), k(1.3, lena(1)), k(2.5, lena(0))], 3), fasesAlternas([fase(0, 'Baja el balón en diagonal hacia la rodilla contraria', 'concentrica'), fase(1.3, 'Sube por el mismo camino', 'concentrica')], 3), { utileria: [MED([{ t: 0, en: 'manos' }])], camara: { azimut: 22, elevacion: 8 }, poses: [0, 1.1] }),
  solo('orbita-balon', 'yaiza', TH, halo, [fase(0, 'El balón gira alrededor de la cabeza; el tronco no se mueve', 'ciclica')], { utileria: [MED([{ t: 0, en: 'manos' }])], camara: { azimut: 38, elevacion: 8 }, poses: [0, 0.8, 1.6] }),
  solo('bicicleta-aire', 'airam', TPE, pedal, [fase(0, 'Pedalea en círculos grandes con la espalda apoyada', 'ciclica')], { suelo: true, utileria: [colcha(-0.1)], camara: { azimut: 68, elevacion: 14 }, poses: [0, 0.8] }),
]
