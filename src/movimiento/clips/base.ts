/** Piezas comunes para escribir animaciones. */
import type { V3 } from '../mat'
import { type Brazo, type BrazoAngulos, type PiernaAngulos, type PiernaApoyo, type Postura, con, espejo } from '../postura'
import type { Clip, Contraccion, Cuadro, Demostrador, Fase, PistaActor } from '../clip'

export { con, espejo }

// ---------------------------------------------------------------- posturas

export const COLGANDO: BrazoAngulos = { hombro: [3, 9, 0], codo: 13, prono: 76 }
/** De pie, relajado y con los pies a la anchura de las caderas. */
export const DE_PIE: Postura = { pierna: { pie: [0.1, 0.06], giro: 7 }, flexion: 4, brazo: COLGANDO }

/** Brazos habituales, descritos para el lado izquierdo. */
export const BRAZOS = {
  colgando: COLGANDO,
  frente: { hombro: [88, 4, 0], codo: 6, prono: 92, mano: 'plana' } as BrazoAngulos,
  cruz: { hombro: [0, 88, 0], codo: 6, prono: 92, mano: 'plana' } as BrazoAngulos,
  arriba: { hombro: [172, 8, 0], codo: 8, prono: 80, mano: 'plana' } as BrazoAngulos,
  caderas: { en: [0.15, 0.075, 0.03], rel: 'pelvis', palma: [-1, -0.15, -0.1], dedos: [-0.35, -0.45, 0.9], codoHacia: [1, 0.1, -0.35], mano: 'plana' } as Brazo,
  pecho: { en: [0.075, -0.05, 0.135], rel: 'torax', palma: [0.05, 0, -1], dedos: [-0.8, 0.55, 0], codoHacia: [0.8, -0.8, 0.1], mano: 'plana' } as Brazo,
  /** Codos a 90°, como al correr. */
  carrera: { hombro: [0, 10, 0], codo: 88, prono: 78, mano: 'corre' } as BrazoAngulos,
}

/** Mano apoyada en el suelo. */
export const manoSuelo = (x: number, z: number, o: { gira?: number; codo?: V3; y?: number } = {}): Brazo => {
  const g = ((o.gira ?? 8) * Math.PI) / 180
  return { en: [x, 0.021 + (o.y ?? 0), z], palma: [0, -1, 0], dedos: [Math.sin(g), 0, Math.cos(g)], codoHacia: o.codo ?? [0.7, 0, -0.7], mano: 'plana' }
}

/**
 * Cuerpo recto apoyado en las puntas de los pies (planchas y flexiones). La cabeza mira hacia +Z.
 * `alto` es la altura de los hombros sobre el suelo.
 */
export function tabla(alto: number, o: { zPie?: number; abre?: number; pliegue?: number; talon?: number; yPie?: number } = {}): Postura {
  const zp = o.zPie ?? -1.0, y0 = 0.166 + (o.yPie ?? 0)
  const s = Math.min(0.99, Math.max(-0.4, (alto - y0) / 1.165))
  const a = Math.asin(s), c = Math.cos(a)
  const L = 0.7535
  return {
    apoyo: 'libre',
    pelvis: { x: 0, y: y0 + L * s, z: zp + 0.0164 + L * c, inclina: 90 - (a * 180) / Math.PI + (o.pliegue ?? 0) },
    pierna: { pie: [o.abre ?? 0.08, zp], talon: o.talon ?? 80, y: o.yPie ?? 0, giro: 0 },
    tronco: [0],
    cabeza: [-14],
  }
}
/** z del hombro en una `tabla`: sirve para colocar las manos debajo. */
export const zHombro = (alto: number, zPie = -1.0, yPie = 0) => zPie + 0.0164 + 1.163 * Math.cos(Math.asin((alto - 0.166 - yPie) / 1.165))

/** A cuatro apoyos: rodillas bajo las caderas y manos bajo los hombros. */
export const CUATRO: Postura = {
  apoyo: 'libre',
  pelvis: { x: 0, y: 0.418, z: 0, inclina: 80 },
  pierna: { cadera: [80, 0, 0], rodilla: 90, tobillo: -52, punta: 0 },
  brazo: manoSuelo(0.155, 0.41, { codo: [0.5, 0, -1] }),
  cabeza: [-12],
}

/** Tumbado boca arriba, con los pies apoyados. */
export const BOCA_ARRIBA: Postura = {
  apoyo: 'cuerpo',
  pelvis: { x: 0, z: 0, inclina: -90 },
  pierna: { pie: [0.1, 0.52], giro: 4 },
  brazo: { hombro: [-6, 24, 0], codo: 6, prono: 150, mano: 'plana' },
  cabeza: [6],
}

/** Radio (m) de un balón medicinal pequeño y de uno convencional. */
export const RM = 0.097
export const RB = 0.112

/** Balón sujeto con las dos manos; posición del centro respecto al pecho. */
export const conBalon = (y: number, z: number, x = 0, r = RM, codo: V3 = [0.7, -1, -0.1]): Pick<Postura, 'brazoI' | 'brazoD'> => {
  // los dedos siguen la dirección hombro-balón con la muñeca algo extendida
  const a = Math.atan2(y - 0.09, z) + 0.62
  const dedos: V3 = [0, Math.sin(a), Math.cos(a)]
  return {
    brazoI: { en: [x + r, y, z], rel: 'torax', palma: [-1, 0, 0.05], dedos, codoHacia: codo, mano: 'balon' },
    brazoD: { en: [x - r, y, z], rel: 'torax', palma: [1, 0, 0.05], dedos, codoHacia: [-codo[0], codo[1], codo[2]], mano: 'balon' },
  }
}
/** Posición de pase, con un pie adelantado. */
export const paseA = (inclina: number, z: number, y = -0.04, fl = 16, r = RM): Postura => ({
  piernaI: pisa(0.1, 0.17, { giro: 4 }), piernaD: pisa(-0.11, -0.13, { giro: 10, talon: 10 }), flexion: fl, apoyoEn: 'I',
  pelvis: { inclina: inclina * 0.4 }, tronco: [inclina * 0.6], cabeza: [-4], ...conBalon(y, z, 0, r),
})
/** Manos abiertas tras soltar el balón. */
export const suelta = (p: Postura, z = 0.42): Postura => ({
  ...p,
  brazoI: { en: [0.16, 0.0, z], rel: 'torax', palma: [-0.35, -0.55, 0.75], dedos: [0, 0.5, 0.85], codoHacia: [0.8, -1, 0], mano: 'plana' },
  brazoD: { en: [-0.16, 0.0, z], rel: 'torax', palma: [0.35, -0.55, 0.75], dedos: [0, 0.5, 0.85], codoHacia: [-0.8, -1, 0], mano: 'plana' },
})
/** Manos preparadas para recibir. */
export const espera = (p: Postura, z = 0.37): Postura => ({
  ...p,
  brazoI: { en: [0.13, -0.02, z], rel: 'torax', palma: [-0.8, 0, 0.6], dedos: [0.1, 0.75, 0.65], codoHacia: [0.8, -1, 0], mano: 'balon' },
  brazoD: { en: [-0.13, -0.02, z], rel: 'torax', palma: [0.8, 0, 0.6], dedos: [-0.1, 0.75, 0.65], codoHacia: [-0.8, -1, 0], mano: 'balon' },
})

/** Empuñaduras de la comba a la altura de la cadera. `x` es la fase de giro de la cuerda (0 = bajo los pies). */
export const manoComba = (x: number): Pick<Postura, 'brazoI' | 'brazoD'> => {
  const w = 2 * Math.PI * x, dy = 0.022 * Math.cos(w), dz = 0.022 * Math.sin(w)
  const m = (s: number): Brazo => ({ en: [s * 0.29, 0.1 - dy, 0.13 - dz], rel: 'pelvis', palma: [-s * 0.55, -0.1, 0.8], dedos: [s * 0.8, 0.05, 0.55], codoHacia: [s * 0.35, -0.3, -1], mano: 'agarre' })
  return { brazoI: m(1), brazoD: m(-1) }
}

export const ang = (cadera: PiernaAngulos['cadera'], rodilla: number, tobillo = 0, punta = 0): PiernaAngulos => ({ cadera, rodilla, tobillo, punta })
export const pisa = (x: number, z: number, o: Partial<PiernaApoyo> = {}): PiernaApoyo => ({ pie: [x, z], giro: 5, ...o })

// ---------------------------------------------------------------- clips

export const fase = (t: number, nombre: string, tipo: Contraccion): Fase => ({ t, nombre, tipo })
export const k = (t: number, p: Postura, vuela = false): Cuadro => (vuela ? { t, p, vuela } : { t, p })

type Resto = Omit<Clip, 'id' | 'dur' | 'actores' | 'fases'> & Omit<PistaActor, 'cuadros' | 'quien'>
/** Animación de un solo demostrador. */
export function solo(id: string, quien: Demostrador, dur: number, cuadros: Cuadro[], fases: Fase[], resto: Partial<Resto> = {}): Clip {
  const { suelo, rigido, respira, ...clip } = resto
  return { id, dur, actores: [{ quien, cuadros, suelo, rigido, respira }], fases, ...clip }
}
/** Dos demostradores. */
export function pareja(id: string, dur: number, a: Omit<PistaActor, 'quien'>, b: Omit<PistaActor, 'quien'>, fases: Fase[], resto: Partial<Omit<Clip, 'id' | 'dur' | 'actores' | 'fases'>> = {}): Clip {
  return { id, dur, actores: [{ quien: 'yaiza', ...a }, { quien: 'airam', ...b }], fases, ...resto }
}
/** Repite un gesto hacia el otro lado: los cuadros se reflejan y se colocan a continuación. */
export const alterno = (cuadros: Cuadro[], medio: number): Cuadro[] => [...cuadros, ...cuadros.map((c) => ({ ...c, t: c.t + medio, p: espejo(c.p) }))]
export const fasesAlternas = (f: Fase[], medio: number): Fase[] => [...f, ...f.map((x) => ({ ...x, t: x.t + medio }))]

/** Movimiento cíclico descrito por una función de la fase (0-1). */
export const ciclo = (dur: number, n: number, f: (x: number) => Postura): Cuadro[] => Array.from({ length: n }, (_, i) => ({ t: (i / n) * dur, p: f(i / n) }))

// ---------------------------------------------------------------- curvas

/** Curva periódica suave que pasa por los puntos [fase, valor]. */
export function curva(P: [number, number][]) {
  const n = P.length
  return (x: number) => {
    x -= Math.floor(x)
    let i = n - 1
    for (let j = 0; j < n; j++) if (x >= P[j][0]) i = j
    if (x < P[0][0]) i = n - 1
    const g = (j: number) => {
      const m = ((j % n) + n) % n
      return [P[m][0] + Math.floor(j / n), P[m][1]] as const
    }
    let xx = x
    if (x < P[0][0]) xx += 1
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2)
    const h = c[0] - b[0], s = (xx - b[0]) / h
    const mb = (c[1] - a[1]) / (c[0] - a[0]), mc = (d[1] - b[1]) / (d[0] - b[0])
    const s2 = s * s, s3 = s2 * s
    return (2 * s3 - 3 * s2 + 1) * b[1] + (s3 - 2 * s2 + s) * h * mb + (-2 * s3 + 3 * s2) * c[1] + (s3 - s2) * h * mc
  }
}
