/**
 * Generadores de locomoción. La fase 0 es el contacto del pie izquierdo; el derecho va medio ciclo después.
 * Durante el apoyo el pie está fijo al suelo (o a la cinta) y en el aire sigue curvas de cadera, rodilla y tobillo.
 */
import { type V3, acotar } from '../mat'
import type { Pierna, PiernaApoyo, Postura } from '../postura'
import type { Cuadro } from '../clip'
import { curva } from './base'

export interface Estilo {
  /** Duración de un paso (s) y fracción del ciclo completo con el pie apoyado. */
  paso: number
  apoyo: number
  /** Pie respecto a la cadera al contactar y al despegar (m). */
  delante: number
  detras: number
  ancho: number
  /** Altura media de la pelvis y oscilación. */
  alto: number
  bote: number
  /** Talón al contactar (negativo = entra de talón) y al despegar. */
  talon0: number
  talon1: number
  /** Vuelo: curvas [fase del vuelo 0-1, grados]. */
  cadera: [number, number][]
  rodilla: [number, number][]
  tobillo: [number, number][]
  inclina: number
  /** Braceo: amplitud del hombro y flexión de codo. */
  braceo: number
  codo: number
  giroTronco: number
}

const base: Estilo = {
  paso: 0.36, apoyo: 0.34, delante: 0.2, detras: -0.3, ancho: 0.055, alto: 0.795, bote: 0.022, talon0: -4, talon1: 48,
  cadera: [[0, -6], [0.12, -8], [0.35, 14], [0.66, 42], [0.86, 36], [1, 30]],
  rodilla: [[0, 26], [0.2, 62], [0.42, 92], [0.68, 66], [0.9, 24], [1, 24]],
  tobillo: [[0, -10], [0.1, -24], [0.35, -8], [0.65, 3], [1, 6]],
  inclina: 7, braceo: 34, codo: 92, giroTronco: 8,
}
export const ESTILOS = {
  suave: base,
  viva: { ...base, paso: 0.3, apoyo: 0.29, delante: 0.22, detras: -0.33, cadera: [[0, -8], [0.12, -10], [0.34, 18], [0.64, 60], [0.86, 48], [1, 34]], rodilla: [[0, 24], [0.2, 78], [0.42, 112], [0.68, 82], [0.9, 28], [1, 24]], inclina: 9, braceo: 46, codo: 90, giroTronco: 10, talon0: 6 } as Estilo,
  sprint: { ...base, paso: 0.245, apoyo: 0.25, delante: 0.2, detras: -0.35, alto: 0.8, bote: 0.018, talon0: 14, talon1: 52, cadera: [[0, -8], [0.1, -10], [0.3, 24], [0.6, 82], [0.82, 66], [1, 38]], rodilla: [[0, 24], [0.2, 90], [0.42, 126], [0.66, 98], [0.88, 38], [1, 26]], tobillo: [[0, -12], [0.1, -28], [0.35, -4], [0.6, 8], [1, 0]], inclina: 10, braceo: 60, codo: 88, giroTronco: 10 } as Estilo,
  marcha: { ...base, paso: 0.46, apoyo: 0.6, delante: 0.26, detras: -0.24, ancho: 0.06, alto: 0.815, bote: 0.012, talon0: -20, talon1: 42, cadera: [[0, 0], [0.35, 24], [0.75, 32], [1, 28]], rodilla: [[0, 36], [0.3, 64], [0.6, 46], [0.88, 10], [1, 10]], tobillo: [[0, -14], [0.3, 0], [0.65, 6], [1, 8]], inclina: 3, braceo: 26, codo: 62, giroTronco: 7 } as Estilo,
  skipping: { ...base, paso: 0.3, apoyo: 0.36, delante: 0.06, detras: 0.0, ancho: 0.075, alto: 0.822, bote: 0.022, talon0: 26, talon1: 34, cadera: [[0, 8], [0.25, 44], [0.55, 92], [0.8, 60], [1, 20]], rodilla: [[0, 16], [0.25, 74], [0.55, 100], [0.8, 66], [1, 22]], tobillo: [[0, -18], [0.4, 6], [0.7, 6], [1, -10]], inclina: 2, braceo: 48, codo: 90, giroTronco: 5 } as Estilo,
  talones: { ...base, paso: 0.31, apoyo: 0.38, delante: 0.05, detras: -0.01, ancho: 0.075, alto: 0.822, bote: 0.02, talon0: 24, talon1: 34, cadera: [[0, 4], [0.3, -4], [0.55, 0], [0.8, 8], [1, 10]], rodilla: [[0, 20], [0.28, 92], [0.52, 132], [0.78, 74], [1, 20]], tobillo: [[0, -18], [0.4, -8], [0.7, -4], [1, -12]], inclina: 3, braceo: 26, codo: 92, giroTronco: 5 } as Estilo,
  /** Posición baja y ancha para desplazarse de lado. */
  defensa: { ...base, paso: 0.22, apoyo: 0.5, delante: 0.05, detras: 0.02, ancho: 0.2, alto: 0.715, bote: 0.012, talon0: 14, talon1: 24, inclina: 22, braceo: 10, codo: 76, giroTronco: 2 } as Estilo,
  /** Carrera en el sitio saltando a la comba. */
  comba: { ...base, paso: 0.4, apoyo: 0.36, delante: 0.05, detras: 0.02, ancho: 0.06, alto: 0.825, bote: 0.02, talon0: 26, talon1: 32, cadera: [[0, 14], [0.3, 30], [0.55, 44], [0.8, 34], [1, 18]], rodilla: [[0, 24], [0.3, 62], [0.55, 74], [0.8, 50], [1, 26]], tobillo: [[0, -16], [0.4, -6], [0.7, -6], [1, -14]], inclina: 2, braceo: 0, codo: 90, giroTronco: 0 } as Estilo,
  tapping: { ...base, paso: 0.135, apoyo: 0.52, delante: 0.085, detras: 0.06, ancho: 0.15, alto: 0.7, bote: 0.004, talon0: 24, talon1: 30, cadera: [[0, 54], [0.5, 70], [1, 54]], rodilla: [[0, 80], [0.5, 104], [1, 80]], tobillo: [[0, 8], [0.5, 6], [1, 8]], inclina: 16, braceo: 12, codo: 96, giroTronco: 1 } as Estilo,
}

const mapa = (P: [number, number][]) => (x: number) => {
  let i = 0
  while (i < P.length - 2 && x > P[i + 1][0]) i++
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]
  const h = c[0] - b[0], s = acotar((x - b[0]) / h, 0, 1)
  const mb = i === 0 ? (c[1] - b[1]) / h : (c[1] - a[1]) / (c[0] - a[0]), mc = i + 2 >= P.length ? (c[1] - b[1]) / h : (d[1] - b[1]) / (d[0] - b[0])
  const s2 = s * s, s3 = s2 * s
  return (2 * s3 - 3 * s2 + 1) * b[1] + (s3 - 2 * s2 + s) * h * mb + (-2 * s3 + 3 * s2) * c[1] + (s3 - s2) * h * mc
}

const suaviza = (x: number) => ((x = acotar(x, 0, 1)), x * x * (3 - 2 * x))
const RAD = Math.PI / 180

/** Ángulos [cadera, rodilla, tobillo] que tiene la pierna de apoyo, en el plano sagital. */
function angulosApoyo(e: Estilo, x: number, z: number, talon: number): [number, number, number] {
  const L1 = 0.37, L2 = 0.386, h = Math.max(0, talon) * RAD
  const y = altura(e, x)
  const ty = 0.038 + 0.044 * Math.cos(h) + 0.119 * Math.sin(h), tz = z + 0.05 + 0.044 * Math.sin(h) - 0.119 * Math.cos(h)
  const d = Math.min(L1 + L2 - 1e-3, Math.hypot(tz, y - ty))
  const rod = 180 - Math.acos(acotar((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)) / RAD
  const muslo = Math.atan2(tz, y - ty) / RAD + Math.acos(acotar((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) / RAD
  return [muslo + e.inclina * 0.6, rod, rod - muslo - talon]
}
/** Altura de la pelvis: el punto más bajo cae a mitad del apoyo; el más alto, en el vuelo. */
const altura = (e: Estilo, x: number) => e.alto - e.bote * Math.cos(4 * Math.PI * (x - e.apoyo * 0.45))

/** Pierna en una fase del ciclo (0 = contacto). El apoyo se da respecto a la cadera. */
function pierna(e: Estilo, x: number): { apoyo: { z: number; talon: number } | null; aire: Pierna | null } {
  x -= Math.floor(x)
  if (x <= e.apoyo + 1e-6) {
    const s = x / e.apoyo
    const talon = s < 0.3 ? e.talon0 * (1 - s / 0.3) + (e.talon0 > 0 ? 2 : 0) * (s / 0.3) : s < 0.5 ? (e.talon0 > 0 ? 2 : 0) : e.talon1 * Math.pow((s - 0.5) / 0.5, 1.6)
    return { apoyo: { z: e.delante + (e.detras - e.delante) * s, talon }, aire: null }
  }
  const v = (x - e.apoyo) / (1 - e.apoyo)
  // las curvas del vuelo empiezan y acaban en los ángulos reales del apoyo
  const A = angulosApoyo(e, e.apoyo, e.detras, e.talon1), B = angulosApoyo(e, 0, e.delante, e.talon0)
  const g = (P: [number, number][], i: number) => mapa(P)(v) + (A[i] - P[0][1]) * (1 - suaviza(v / 0.3)) + (B[i] - P[P.length - 1][1]) * suaviza((v - 0.72) / 0.28)
  return { apoyo: null, aire: { cadera: [g(e.cadera, 0), 1.5, 3], rodilla: Math.max(2, g(e.rodilla, 1)), tobillo: g(e.tobillo, 2), punta: v < 0.2 ? 14 * (1 - v / 0.2) : 0 } }
}

/** Fases de los cuadros clave: contactos, despegues e intermedios de las dos piernas. */
export function fasesCiclo(e: Estilo, n = 14) {
  const f = new Set<number>()
  for (const d of [0, 0.5]) for (const x of [0, e.apoyo * 0.3, e.apoyo * 0.6, e.apoyo]) f.add(+((x + d) % 1).toFixed(4))
  for (let i = 0; i < n; i++) {
    const x = i / n
    if ([...f].every((y) => Math.min(Math.abs(x - y), 1 - Math.abs(x - y)) > 0.035)) f.add(+x.toFixed(4))
  }
  return [...f].sort((a, b) => a - b)
}

export interface Cuerpo2 {
  x?: number
  brazo?: (x: number, lado: 'I' | 'D') => Postura['brazo']
  extra?: (x: number) => Postura
}

/** Postura de carrera en la fase x, sobre el sitio. */
export function zancada(e: Estilo, x: number, o: Cuerpo2 = {}): Postura {
  const w = 2 * Math.PI * x
  const lado = (l: 'I' | 'D') => {
    const q = pierna(e, l === 'I' ? x : x + 0.5)
    const s = l === 'I' ? 1 : -1
    if (q.aire) return q.aire
    const a: PiernaApoyo = { pie: [s * e.ancho, q.apoyo!.z + 0.05], talon: q.apoyo!.talon, giro: 4 }
    return a
  }
  const medio = e.apoyo * 0.45
  const y = altura(e, x)
  const br = (l: 'I' | 'D') => {
    if (o.brazo) return o.brazo(x, l)
    // cada brazo acompaña a la pierna contraria
    const f = Math.cos(w - 2 * Math.PI * 0.06) * (l === 'I' ? -1 : 1)
    return { hombro: [f * e.braceo - (e.braceo > 40 ? 4 : 8), 9, f > 0 ? -14 * f : 0], codo: e.codo + f * 12, prono: 78, mano: 'corre' } as Postura['brazo']
  }
  return {
    apoyo: 'libre',
    pelvis: { x: Math.sin(w - 2 * Math.PI * medio + Math.PI / 2) * 0.012, y, z: 0, inclina: e.inclina * 0.6, gira: -Math.cos(w) * 5, ladea: Math.sin(w - 0.5) * 2 },
    tronco: [e.inclina * 0.4, 0, Math.cos(w) * (5 + e.giroTronco)],
    cabeza: [-e.inclina * 0.7, 0, -Math.cos(w) * e.giroTronco * 0.9],
    piernaI: lado('I'), piernaD: lado('D'), brazoI: br('I'), brazoD: br('D'),
    ...(o.extra?.(x) ?? {}),
  }
}

/** Carrera sin avanzar: el suelo se mueve bajo los pies. Devuelve cuadros, duración y velocidad. */
export function enCinta(e: Estilo, o: Cuerpo2 & { ciclos?: number } = {}) {
  const T = e.paso * 2, c = o.ciclos ?? 1
  const F = fasesCiclo(e)
  const cuadros: Cuadro[] = []
  for (let i = 0; i < c; i++) for (const f of F) cuadros.push({ t: (i + f) * T, p: zancada(e, f, o) })
  return { cuadros, dur: T * c, cinta: [0, (e.detras - e.delante) / (e.apoyo * T)] as [number, number] }
}

// ---------------------------------------------------------------- recorridos

export interface Trazado {
  /** Posición y rumbo (grados) en el instante t; la velocidad se obtiene por diferencias. */
  en: (t: number) => { x: number; z: number; rumbo: number }
  dur: number
  /** Instantes de contacto y lado, en orden. */
  pasos: { t: number; lado: 'I' | 'D'; dura: number; x?: number; z?: number; giro?: number; talon0?: number; talon1?: number; medio?: number; bajo?: number }[]
}

/**
 * Carrera por un recorrido con apoyos fijos en la pista. El cuerpo se inclina hacia el interior en las curvas
 * y hacia delante o atrás al acelerar o frenar.
 */
export function porRecorrido(e: Estilo, tr: Trazado, o: { alto?: number; mira?: (t: number) => V3 | undefined; n?: number; abierto?: boolean; huellas?: number; suelo?: number; extra?: (t: number, p: Postura) => Postura } = {}): Cuadro[] {
  const { dur, en, pasos } = tr
  const piso = o.suelo ?? 0
  const N = o.n ?? Math.round(dur * 16)
  const dt = 1e-2
  // en un recorrido abierto (con corte) los extremos no enlazan entre sí
  const pos = (t: number) => en(o.abierto ? acotar(t, 0, dur) : ((t % dur) + dur) % dur)
  const vueltas = o.abierto ? [0] : [0, dur, -dur]
  const acel = (t: number) => {
    const a = pos(t - 0.12), b = pos(t), c = pos(t + 0.12)
    const ax = (a.x - 2 * b.x + c.x) / 0.0144, az = (a.z - 2 * b.z + c.z) / 0.0144
    const r = (b.rumbo * Math.PI) / 180
    return { lat: ax * Math.cos(r) - az * Math.sin(r), lon: ax * Math.sin(r) + az * Math.cos(r) }
  }
  const vel = (t: number) => {
    const a = pos(t - dt), b = pos(t + dt)
    const r = (pos(t).rumbo * Math.PI) / 180
    const vx = (b.x - a.x) / (2 * dt), vz = (b.z - a.z) / (2 * dt)
    return { frente: vx * Math.sin(r) + vz * Math.cos(r), lat: vx * Math.cos(r) - vz * Math.sin(r) }
  }
  const T = new Set<number>()
  for (const p of pasos) for (const x of [p.t, p.t + p.dura * 0.5, p.t + p.dura]) {
    if (!o.abierto) T.add(+(((x % dur) + dur) % dur).toFixed(4))
    else if (x >= 0 && x <= dur) T.add(+x.toFixed(4))
  }
  for (let i = 0; i < N; i++) {
    const x = (i / N) * dur
    if ([...T].every((y) => Math.abs(x - y) > 0.028 && (o.abierto || dur - Math.abs(x - y) > 0.028))) T.add(+x.toFixed(4))
  }
  const por = (l: 'I' | 'D') => pasos.filter((p) => p.lado === l)
  const estado = (l: 'I' | 'D', t: number) => {
    const P = por(l)
    for (const p of P) for (const d of vueltas) {
      const s = (t + d - p.t) / p.dura
      if (s >= -1e-4 && s <= 1 + 1e-4) return { p, s: acotar(s, 0, 1), aire: null }
    }
    // vuelo entre el despegue anterior y el siguiente contacto
    let a = -Infinity, b = Infinity
    for (const p of P) for (const d of vueltas) {
      const f = p.t + p.dura + d
      if (f <= t && f > a) a = f
      if (p.t + d >= t && p.t + d < b) b = p.t + d
    }
    if (!Number.isFinite(a)) a = Number.isFinite(b) ? Math.min(t, b - 0.3) : t - 0.15
    if (!Number.isFinite(b)) b = a + 0.4
    return { p: null, s: 0, aire: acotar((t - a) / (b - a), 0, 1) }
  }
  const huella = (p: Trazado['pasos'][number]) => {
    if (p.x !== undefined && p.z !== undefined) return { x: p.x, z: p.z, giro: p.giro ?? 0 }
    const m = pos(p.t + p.dura * 0.5), r = (m.rumbo * Math.PI) / 180, s = p.lado === 'I' ? 1 : -1
    return { x: m.x + s * e.ancho * Math.cos(r) + 0.03 * Math.sin(r), z: m.z - s * e.ancho * Math.sin(r) + 0.03 * Math.cos(r), giro: m.rumbo * s + 4 }
  }
  const entreHuellas = (l: 'I' | 'D', t: number) => {
    const P = por(l)
    let a = -Infinity, b = Infinity, pa = P[0], pb = P[P.length - 1]
    for (const p of P) for (const d of vueltas) {
      const f = p.t + p.dura + d
      if (f <= t + 1e-6 && f > a) (a = f), (pa = p)
      if (p.t + d >= t - 1e-6 && p.t + d < b) (b = p.t + d), (pb = p)
    }
    if (!Number.isFinite(a)) (a = b - 0.3), (pa = pb)
    if (!Number.isFinite(b)) (b = a + 0.3), (pb = pa)
    const f = (p: typeof pa) => ({ ...huella(p), t0: p.talon0, t1: p.talon1, bajo: p.bajo })
    return { de: f(pa), a: f(pb), s: acotar((t - a) / Math.max(1e-3, b - a), 0, 1) }
  }
  return [...T].sort((a, b) => a - b).map((t) => {
    const c = pos(t), v = vel(t), a = acel(t)
    const f = acotar(Math.abs(v.frente) / 2.2, 0.25, 1)
    const piernas = (['I', 'D'] as const).map((l) => {
      const q = estado(l, t)
      if (q.p) {
        const h = huella(q.p), s = q.s
        const t0 = q.p.talon0 ?? e.talon0, t1 = q.p.talon1 ?? e.talon1
        const tm = q.p.medio ?? 0
        const talon = s < 0.35 ? t0 + (tm - t0) * (s / 0.35) : s < 0.5 ? tm : tm + (t1 - tm) * Math.pow((s - 0.5) / 0.5, 1.5)
        return { pie: [h.x, h.z], giro: h.giro, talon, mundo: true, y: piso } as PiernaApoyo
      }
      const tramo = o.huellas || q.aire !== undefined ? entreHuellas(l, t) : null
      // `bajo` en un paso pide vuelo rasante solo hasta la huella siguiente (giros y arranques)
      const alza = tramo?.de.bajo ?? o.huellas
      if (tramo && alza) {
        // pasos cortos: el pie va de una huella a la siguiente describiendo un arco
        const { de, a: ha, s } = tramo
        const m = suaviza(s), mez = (u: number, w: number) => u + (w - u) * m
        return {
          pie: [mez(de.x, ha.x), mez(de.z, ha.z)], giro: mez(de.giro, ha.giro), mundo: true, y: piso + alza * Math.sin(Math.PI * s),
          // cuanto más sube el pie, más cuelga la punta en la primera mitad del vuelo
          talon: (de.t1 ?? e.talon1) * (1 - s) ** 2 + Math.max(0, ha.t0 ?? e.talon0) * s * s + Math.min(1, alza / 0.3) * 58 * Math.sin(Math.PI * Math.pow(s, 0.7)) * (1 - s),
        } as PiernaApoyo
      }
      const x = q.aire!
      const sg = v.frente < -0.2 ? -0.5 : f
      return { cadera: [mapa(e.cadera)(x) * sg + 8 * (1 - f), 2 + acotar(v.lat * (l === 'I' ? 1 : -1), -1.5, 1.5) * 9 * Math.sin(Math.PI * x), 3], rodilla: Math.max(4, mapa(e.rodilla)(x) * (0.55 + 0.45 * f)), tobillo: mapa(e.tobillo)(x) } as Pierna
    })
    // ritmo de brazos según la pierna que apoya
    const I = estado('I', t), D = estado('D', t)
    const fr = (I.p ? 1 - 2 * I.s : -Math.cos(Math.PI * (I.aire ?? 0))) * 0.5 - (D.p ? 1 - 2 * D.s : -Math.cos(Math.PI * (D.aire ?? 0))) * 0.5
    const br = (l: 'I' | 'D') => {
      const q = fr * (l === 'I' ? -1 : 1)
      return { hombro: [q * e.braceo * f - 5, 12, q > 0 ? -12 * q : 0], codo: e.codo + q * 10, prono: 78, mano: 'corre' } as Postura['brazo']
    }
    const G = 9.81
    const g = (Math.PI / 180) * c.rumbo
    // inclinación necesaria para acelerar: el tronco cae hacia donde se empuja
    const lon = acotar((Math.atan2(a.lon, G) * 180) / Math.PI, -16, 20) * 0.62, lat = acotar((Math.atan2(a.lat, G) * 180) / Math.PI, -20, 20) * 0.7
    const h = o.alto ?? e.alto
    const des = Math.sin((lat * Math.PI) / 180) * h * 0.55, ade = Math.sin((lon * Math.PI) / 180) * h * 0.4
    const apoyo = I.p ? I : D.p ? D : null
    const y = h - (apoyo ? e.bote * Math.sin(Math.PI * apoyo.s) : -e.bote * 0.8) - Math.abs(lat) * 0.0016 - Math.abs(lon) * 0.0014
    const P: Postura = {
      apoyo: 'libre',
      sitio: { x: c.x + des * Math.cos(g) + ade * Math.sin(g), z: c.z - des * Math.sin(g) + ade * Math.cos(g), rumbo: c.rumbo },
      pelvis: { x: 0, y: y + piso, z: 0, inclina: e.inclina * f * 0.6 + lon * 0.8, ladea: -lat * 0.85, gira: -fr * 5 },
      tronco: [e.inclina * f * 0.4 + 2 + Math.max(0, -lon) * 0.4, -lat * 0.05, fr * (4 + e.giroTronco) * f],
      cabeza: [-e.inclina * 0.6 - lon * 0.5, lat * 0.35, -fr * e.giroTronco * f],
      piernaI: piernas[0], piernaD: piernas[1], brazoI: br('I'), brazoD: br('D'),
    }
    const m = o.mira?.(t)
    if (m) P.mira = m
    return { t, p: o.extra ? o.extra(t, P) : P }
  })
}

/** Curva suave por puntos [t, valor] sin rebasarlos (PCHIP); fuera del intervalo mantiene los extremos. */
export function senda(P: [number, number][]) {
  const n = P.length
  const h = P.slice(1).map((p, i) => p[0] - P[i][0]), d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / h[i])
  const m = P.map((_, i) => {
    if (i === 0 || i === n - 1) return 0
    if (d[i - 1] * d[i] <= 0) return 0
    const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]
    return (a + b) / (a / d[i - 1] + b / d[i])
  })
  return (t: number) => {
    if (t <= P[0][0]) return P[0][1]
    if (t >= P[n - 1][0]) return P[n - 1][1]
    let i = 0
    while (t > P[i + 1][0]) i++
    const s = (t - P[i][0]) / h[i], s2 = s * s, s3 = s2 * s
    return (2 * s3 - 3 * s2 + 1) * P[i][1] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * P[i + 1][1] + (s3 - s2) * h[i] * m[i + 1]
  }
}

// ---------------------------------------------------------------- saltos encadenados

/** Un apoyo de una serie de saltos: uno o dos pies en un punto de la pista. */
export interface Bote {
  t: number
  dura: number
  x: number
  z: number
  pies: 'I' | 'D' | '2'
  /** Separación de cada pie respecto al centro. */
  abre?: number
  rumbo?: number
  y?: number
}
/**
 * Encadena saltos respetando la física: en el vuelo la cadera sigue una parábola y en el suelo
 * baja justo lo necesario para frenar la caída y volver a impulsar.
 */
export function aSaltos(B: Bote[], o: { dur: number; alto?: number; recoge?: number; abierto?: boolean; inclina?: number; brazos?: (vuelo: number, t: number) => Partial<Postura>; extra?: (t: number, p: Postura) => Postura }): Cuadro[] {
  const { dur } = o, y0 = o.alto ?? 0.866, G = 9.81, R = o.recoge ?? 18
  const L = o.abierto ? B : [...B.map((b) => ({ ...b, t: b.t - dur })), ...B, ...B.map((b) => ({ ...b, t: b.t + dur }))]
  const X = senda(L.map((b) => [b.t + b.dura / 2, b.x + (b.pies === '2' ? 0 : b.pies === 'I' ? -0.035 : 0.035)])), Z = senda(L.map((b) => [b.t + b.dura / 2, b.z]))
  const W = senda(L.map((b) => [b.t + b.dura / 2, b.rumbo ?? 0]))
  const T = new Set<number>()
  const mete = (t: number) => t >= -1e-6 && t <= dur + 1e-6 - (o.abierto ? 0 : 1e-3) && T.add(+Math.max(0, t).toFixed(4))
  L.forEach((b, i) => {
    for (const s of [0, 0.3, 0.62, 1]) mete(b.t + s * b.dura)
    const n = L[i + 1]
    if (!n) return
    const a = b.t + b.dura, v = n.t - a
    for (const s of v > 0.3 ? [0.25, 0.5, 0.75] : [0.5]) mete(a + s * v)
  })
  if (o.abierto) mete(0), mete(dur)
  const hueco = (i: number) => (L[i + 1] ? L[i + 1].t - L[i].t - L[i].dura : 0)
  return [...T].sort((a, b) => a - b).map((t) => {
    let i = L.findIndex((b) => t >= b.t - 1e-4 && t <= b.t + b.dura + 1e-4)
    const toca = i >= 0
    if (!toca) i = Math.max(0, L.findIndex((b, j) => t > b.t + b.dura && (!L[j + 1] || t < L[j + 1].t)))
    const b = L[i], n = L[i + 1] ?? b
    let y: number, hondo = 0, vuelo = 0
    if (toca) {
      const s = acotar((t - b.t) / b.dura, 0, 1)
      const ant = i > 0 ? hueco(i - 1) : hueco(i), sig = L[i + 1] ? hueco(i) : ant
      const c = acotar((G * ((ant + sig) / 4) * b.dura) / Math.PI, 0.035, 0.2)
      hondo = Math.sin(Math.PI * s)
      y = y0 + (b.y ?? 0) - c * hondo
      hondo *= c / 0.12
    } else {
      const ta = b.t + b.dura, tb = n.t, s = (t - ta) / (tb - ta)
      vuelo = Math.sin(Math.PI * acotar(s, 0, 1))
      y = y0 + (b.y ?? 0) * (1 - s) + (n.y ?? 0) * s + (G * (t - ta) * (tb - t)) / 2
    }
    const lado = (l: 'I' | 'D'): Pierna => {
      const sg = l === 'I' ? 1 : -1
      if (toca && (b.pies === '2' || b.pies === l)) {
        const s = acotar((t - b.t) / b.dura, 0, 1), g = ((b.rumbo ?? 0) * Math.PI) / 180, sep = sg * (b.abre ?? (b.pies === '2' ? 0.075 : 0))
        const talon = s < 0.35 ? 24 - 18 * (s / 0.35) : s < 0.55 ? 6 : 6 + 38 * Math.pow((s - 0.55) / 0.45, 1.4)
        return { pie: [b.x + sep * Math.cos(g), b.z - sep * Math.sin(g) + 0.04], y: b.y ?? 0, giro: 5 + sg * (b.rumbo ?? 0), talon, mundo: true }
      }
      const usa = (z?: Bote) => !!z && (z.pies === '2' || z.pies === l)
      // la pierna libre espera flexionada; si despega o aterriza con las dos, se encoge en el aire
      const de = usa(b), a = usa(n), libre = { c: 26, r: 78 }
      if (toca) return { cadera: [libre.c - 8 * hondo, 2, 3], rodilla: libre.r, tobillo: -8 }
      const s = acotar((t - b.t - b.dura) / Math.max(1e-3, n.t - b.t - b.dura), 0, 1)
      const A = de ? { c: 4, r: 12, k: -34 } : { c: libre.c, r: libre.r, k: -8 }, C = a ? { c: 17, r: 20, k: -20 } : { c: libre.c, r: libre.r, k: -8 }
      const m = s * s * (3 - 2 * s), e = Math.sin(Math.PI * s) * (de || a ? 1 : 0)
      return { cadera: [A.c + (C.c - A.c) * m + R * e, 2 + (b.abre && n.abre ? 0 : 1), 3], rodilla: A.r + (C.r - A.r) * m + R * 1.7 * e, tobillo: A.k + (C.k - A.k) * m + 14 * e }
    }
    const inc = (o.inclina ?? 8) + 15 * hondo
    const P: Postura = {
      apoyo: 'libre', sitio: { x: X(t), z: Z(t), rumbo: W(t) }, pelvis: { x: 0, y, z: -0.02 * hondo, inclina: inc * 0.65 }, tronco: [inc * 0.35 + 2], cabeza: [-inc * 0.7],
      piernaI: lado('I'), piernaD: lado('D'),
      ...(o.brazos?.(vuelo - 0.6 * hondo, t) ?? { brazo: { hombro: [4 + 46 * vuelo - 26 * hondo, 20 + 8 * vuelo, 0], codo: 62, prono: 80, mano: 'relajada' } }),
    }
    const c: Cuadro = { t, p: o.extra ? o.extra(t, P) : P }
    if (!toca || Math.abs(t - b.t - b.dura) < 1e-3) c.vuela = false
    return c
  })
}

/** Pasos regulares de carrera a lo largo de una duración. */
export function ritmo(dur: number, n: number, contacto = 0.62, inicio: 'I' | 'D' = 'I'): Trazado['pasos'] {
  const T = dur / n
  return Array.from({ length: n }, (_, i) => ({ t: i * T, lado: (i % 2 === 0) === (inicio === 'I') ? 'I' : 'D', dura: T * contacto }))
}
export { curva }
