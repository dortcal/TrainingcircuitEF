/**
 * Una animación (clip) es una lista de posturas clave con su tiempo. `hornear` la convierte en
 * movimiento continuo: interpola, clava los apoyos, aplica la física del vuelo, evita que el cuerpo
 * atraviese el suelo y añade respiración y movimiento del pelo.
 */
import {
  type Q4, type V3, acotar, arco, escalar, giroX, giroY, giroZ, largo, mezclar, punto, qconj, qexp, qlog, qmul, qnorm, qrot,
  qslerp, restar, sumar, unidad,
} from './mat'
import { DEDOS, LADOS, type Lado } from './esqueleto'
import { type Postura, type Referencia, esAntebrazo, esApoyoMano, esApoyoPie } from './postura'
import { type Cuerpo, type Solucion, esTronco, sitiar } from './solver'
import type { Utileria } from './utileria'

export type Contraccion = 'concentrica' | 'excentrica' | 'isometrica' | 'ciclica' | 'transicion'

export interface Cuadro {
  t: number
  p: Postura
  /** El cuerpo queda en el aire desde este cuadro hasta el siguiente. */
  vuela?: boolean
}
export interface Fase {
  t: number
  nombre: string
  tipo: Contraccion
}
export type Demostrador = 'yaiza' | 'airam'
export interface PistaActor {
  quien: Demostrador
  cuadros: Cuadro[]
  /** El cuerpo descansa en el suelo (tumbado, sentado): se ajusta la altura en cada instante. */
  suelo?: boolean
  /** Sin arrastre de antebrazos y manos. */
  rigido?: boolean
  respira?: number
}
export interface Camara {
  /** Grados alrededor de la figura: 0 = de frente, 90 = se ve su costado izquierdo. */
  azimut?: number
  elevacion?: number
  /** Ampliación sobre el encuadre automático (1 = ajustado). */
  zoom?: number
  mira?: V3
  /** Acompaña al demostrador en los desplazamientos largos. */
  sigue?: boolean
}
export interface Clip {
  id: string
  dur: number
  actores: PistaActor[]
  fases: Fase[]
  utileria?: Utileria[]
  /** Velocidad del suelo (m/s) en desplazamientos representados sin avanzar. */
  cinta?: [number, number]
  camara?: Camara
  /** El final no enlaza con el principio: el visor funde al repetir. */
  corte?: boolean
  /** Instantes más representativos (miniatura, secuencia del PDF). */
  poses?: number[]
}

/** Fotogramas por segundo: el doble en los gestos rápidos y cíclicos. */
const cadencia = (dur: number) => (dur < 1.6 ? 60 : 30)
const G = 9.81

/** Animación lista para reproducir: raíz y rotaciones locales por fotograma. */
export interface Horneado {
  n: number
  dur: number
  raiz: Float32Array
  rot: Float32Array
  huesos: number
}

interface MetaPie {
  bola: V3
  giro: number
  talon: number
  punta: number | null
  pared: boolean
  alza: number
}
interface MetaMano {
  tipo: 'mano' | 'antebrazo'
  rel: Referencia
  p: V3
  q: Q4
  alza: number
  /** Antebrazo: dirección. */
  d?: V3
}
interface Clave {
  t: number
  s: Solucion
  pie: Record<Lado, MetaPie | null>
  mano: Record<Lado, MetaMano | null>
  vuela: boolean
}

/** Pendiente monótona (PCHIP): cero en los extremos, continua al pasar. */
function pendiente(d0: number, d1: number, h0: number, h1: number) {
  if (d0 * d1 <= 0) return 0
  const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0
  return (w0 + w1) / (w0 / d0 + w1 / d1)
}
function hermite(d: number, m0: number, m1: number, h: number, s: number) {
  const s2 = s * s, s3 = s2 * s
  return (s3 - 2 * s2 + s) * h * m0 + (3 * s2 - 2 * s3) * d + (s3 - s2) * h * m1
}

/** Retardo (s) con que cada hueso sigue a su padre: da peso y continuidad a brazos y manos. */
function retardo(hueso: string) {
  if (hueso.startsWith('antebrazo')) return 0.022
  if (hueso.startsWith('mano')) return 0.045
  if (DEDOS.some((d) => hueso.startsWith(d))) return 0.06
  return 0
}

export function hornear(clip: Clip, actor: number, c: Cuerpo, previo?: Horneado): Horneado {
  const pista = clip.actores[actor]
  const { dur } = clip
  const nb = c.e.n
  const n = Math.max(2, Math.round(dur * cadencia(dur)))
  const dt = dur / n

  const enSocio = (t: number) => {
    if (!previo) return null
    const d = cuerpoEn(previo, t, c)
    return (h: string) => d[c.e.indice[h]]
  }

  // 1. Posturas clave
  const K: Clave[] = pista.cuadros.map((k) => {
    c.socio = enSocio(k.t)
    const s = c.resolver(k.p)
    const st = k.p.sitio ?? {}
    const sit = { q: giroY(st.rumbo ?? 0), p: [st.x ?? 0, st.y ?? 0, st.z ?? 0] as V3 }
    const pie = {} as Clave['pie'], mano = {} as Clave['mano']
    for (const l of LADOS) {
      const pr = (l === 'I' ? k.p.piernaI : k.p.piernaD) ?? k.p.pierna
      if (esApoyoPie(pr)) {
        const propio = l === 'D' && !k.p.piernaD && k.p.pierna && !pr.mundo ? { ...pr, pie: [-pr.pie[0], pr.pie[1]] as [number, number] } : pr
        const a = sitiar(propio, l, sit)
        pie[l] = { bola: [a.pie[0], a.y ?? 0, a.pie[1]], giro: a.giro ?? 0, talon: a.talon ?? 0, punta: a.punta ?? null, pared: !!a.pared, alza: a.alza ?? 0 }
      } else pie[l] = null
      const br = (l === 'I' ? k.p.brazoI : k.p.brazoD) ?? k.p.brazo
      if (esApoyoMano(br)) {
        const rel = br.rel ?? 'mundo'
        const M = c.marcoRel(rel)
        const iq = qconj(M.q)
        mano[l] = { tipo: 'mano', rel, p: qrot(iq, restar(c.pm(`mano${l}`), M.p)), q: qmul(iq, c.qm(`mano${l}`)), alza: br.alza ?? 0 }
      } else if (esAntebrazo(br)) {
        const d = unidad(restar(c.pm(`mano${l}`), c.pm(`antebrazo${l}`)))
        mano[l] = { tipo: 'antebrazo', rel: 'mundo', p: c.pm(`antebrazo${l}`), q: c.qm(`mano${l}`), alza: 0, d }
      } else mano[l] = null
    }
    return { t: k.t, s, pie, mano, vuela: !!k.vuela }
  })
  const m = K.length
  const ciclo = !clip.corte
  if (ciclo) K.push({ ...K[0], t: dur })
  const nk = K.length

  // 2. Pendientes por hueso y para la raíz
  const h = Array.from({ length: nk - 1 }, (_, i) => Math.max(1e-4, K[i + 1].t - K[i].t))
  const D: V3[][] = [], DR: V3[] = []
  for (let i = 0; i < nk - 1; i++) {
    D.push(K[i].s.q.map((q, b) => qlog(qmul(qconj(q), K[i + 1].s.q[b]))))
    DR.push(restar(K[i + 1].s.p, K[i].s.p))
  }
  const tang = (ds: V3[], i: number): V3 => {
    // pendiente en la clave i a partir de los tramos vecinos
    const a = i > 0 ? i - 1 : ciclo ? nk - 2 : -1
    const b = i < nk - 1 ? i : ciclo ? 0 : -1
    if (a < 0 || b < 0) return [0, 0, 0]
    return [0, 1, 2].map((e) => pendiente(ds[a][e] / h[a], ds[b][e] / h[b], h[a], h[b])) as V3
  }
  const TR = K.map((_, i) => tang(DR, i))
  const TB = K.map((_, i) => Array.from({ length: nb }, (_, b) => tang(D.map((x) => x[b]), i)))

  const tramo = (t: number): [number, number] => {
    let i = 0
    while (i < nk - 2 && t >= K[i + 1].t) i++
    return [i, acotar((t - K[i].t) / h[i], 0, 1)]
  }
  const local = (b: number, t: number): Q4 => {
    const [i, s] = tramo(t)
    const d = D[i][b]
    const v = [0, 1, 2].map((e) => hermite(d[e], TB[i][b][e], TB[i + 1][b][e], h[i], s)) as V3
    return qnorm(qmul(K[i].s.q[b], qexp(v)))
  }
  const lag = c.e.huesos.map((x) => (pista.rigido ? 0 : retardo(x.nombre)))

  // 3. Interpolación de apoyos
  const escalarPie = (l: Lado, i: number, s: number, f: (x: MetaPie) => number) => {
    const v = (j: number) => {
      const a = K[j]?.pie[l]
      return a ? f(a) : null
    }
    return interpolar(v, i, s)
  }
  function interpolar(v: (j: number) => number | null, i: number, s: number) {
    const a = v(i)!, b = v(i + 1)!
    const d = b - a
    const ant = i > 0 ? i - 1 : ciclo ? nk - 2 : -1
    const sig = i + 2 < nk ? i + 2 : ciclo ? i + 2 - (nk - 1) : -1
    const va = ant >= 0 ? v(ant) : null, vb = sig >= 0 ? v(sig) : null
    const hs = sig >= 0 ? h[i + 1 < nk - 1 ? i + 1 : 0] : 1
    const m0 = va === null ? d / h[i] : pendiente((a - va) / h[ant], d / h[i], h[ant], h[i])
    const m1 = vb === null ? d / h[i] : pendiente(d / h[i], (vb - b) / hs, h[i], hs)
    return a + hermite(d, m0, m1, h[i], s)
  }

  const raiz = new Float32Array(n * 3), rot = new Float32Array(n * nb * 4)
  const ciclosAire = Math.max(1, Math.round(dur / 3.4))
  const aire = pista.respira ?? 1
  // centro de masas al despegar y al aterrizar
  const vuelos = K.map((k, i) => {
    if (!k.vuela || i >= nk - 1) return null
    const cm = (s: Solucion) => (c.cargar(s), c.mundo(), c.centroMasas())
    return { a: cm(k.s), b: cm(K[i + 1].s) }
  })

  for (let f = 0; f < n; f++) {
    const t = f * dt
    const [i, s] = tramo(t)
    c.socio = enSocio(t)
    const A = K[i], B = K[i + 1]
    c.p = [0, 1, 2].map((e) => A.s.p[e] + hermite(DR[i][e], TR[i][e], TR[i + 1][e], h[i], s)) as V3
    for (let b = 0; b < nb; b++) {
      let tb = t - lag[b]
      if (tb < 0) tb = ciclo ? tb + dur : 0
      c.q[b] = local(b, tb)
    }
    if (aire) {
      const w = Math.sin((2 * Math.PI * ciclosAire * t) / dur) * aire
      const pon = (x: string, g: Q4) => c.pone(x, qmul(c.q[c.e.indice[x]], g))
      pon('toraxBajo', giroX(-0.5 * w)), pon('toraxAlto', giroX(-0.9 * w)), pon('cuello', giroX(1.1 * w))
      pon('claviculaI', giroZ(1.3 * w)), pon('claviculaD', giroZ(-1.3 * w))
    }
    c.mundo()
    const v = vuelos[i]
    if (v) {
      // el centro de masas sigue una parábola; el cuerpo se recoloca a su alrededor
      const T = h[i], x = s * T
      const vy = (v.b[1] - v.a[1]) / T + (G * T) / 2
      const obj: V3 = [v.a[0] + (v.b[0] - v.a[0]) * s, v.a[1] + vy * x - (G * x * x) / 2, v.a[2] + (v.b[2] - v.a[2]) * s]
      c.p = sumar(c.p, restar(obj, c.centroMasas()))
      c.mundo()
    }
    if (pista.suelo && c.sondas) {
      const pies = (A.pie.I && B.pie.I) || (A.pie.D && B.pie.D)
      c.p = [c.p[0], c.p[1] - c.sondas.minimo(c, pies ? esTronco : undefined), c.p[2]]
      c.mundo()
    }
    const polos = {} as Record<Lado, { rodilla: V3; codo: V3 }>
    for (const l of LADOS) polos[l] = { rodilla: qrot(c.qm(`musloGiro${l}`), [0, 0, 1]), codo: qrot(c.qm(`brazoGiro${l}`), [0, 0, -1]) }
    for (const l of LADOS) {
      const a = A.pie[l], b = B.pie[l]
      if (a && b) {
        const e = (g: (x: MetaPie) => number) => escalarPie(l, i, s, g)
        const mueve = largo(restar(b.bola, a.bola)) > 1e-3
        const arcoY = mueve ? b.alza * 4 * s * (1 - s) : 0
        const talon = e((x) => x.talon)
        const { t: tt, q } = c.tobillo(l, {
          pie: [e((x) => x.bola[0]), e((x) => x.bola[2])], y: e((x) => x.bola[1]) + arcoY, giro: e((x) => x.giro), talon, pared: a.pared && b.pared,
        })
        const libre = arcoY > 0.012
        const punta = a.punta !== null || b.punta !== null ? (a.punta ?? 0) * (1 - s) + (b.punta ?? 0) * s : Math.max(0, talon) * (libre ? 0.5 : 1)
        c.piernaIK(l, tt, q, polos[l].rodilla, punta)
      } else {
        // en el aire: solo se corrige si la zapatilla atraviesa el suelo
        const q = c.qm(`pie${l}`), p = c.pm(`pie${l}`)
        const bola = c.pm(`puntera${l}`)
        const tal = sumar(p, qrot(q, [0, -c.alturaTobillo, -0.05]))
        const pun = sumar(bola, qrot(c.qm(`puntera${l}`), [0, -c.alturaBola, 0.045]))
        const bajo = Math.min(tal[1], pun[1], bola[1] - c.alturaBola * 0.8)
        if (bajo < 0 && !pista.suelo) c.piernaIK(l, [p[0], p[1] - bajo, p[2]], q, polos[l].rodilla, puntaDe(c, l))
      }
    }
    c.mundo()
    for (const l of LADOS) {
      const a = A.mano[l], b = B.mano[l]
      if (!a || !b || a.rel !== b.rel || a.tipo !== b.tipo) continue
      const v = (e: number) => (j: number) => {
        const x = K[j]?.mano[l]
        return x && x.rel === a.rel && x.tipo === a.tipo ? x.p[e] : null
      }
      const p = [0, 1, 2].map((e) => interpolar(v(e), i, s)) as V3
      const paso = s * s * (3 - 2 * s)
      const q = qslerp(a.q, b.q, paso)
      const M = c.marcoRel(a.rel)
      const mun = sumar(M.p, qrot(M.q, p))
      if (b.alza && largo(restar(a.p, b.p)) > 1e-3) mun[1] += b.alza * 4 * s * (1 - s)
      if (a.tipo === 'antebrazo') {
        const dir = unidad(mezclar(a.d!, b.d!, paso))
        c.antebrazoEn(l, mun, dir, qrot(q, [0, 0, 1]))
      } else c.manoIK(l, mun, qmul(M.q, q), polos[l].codo)
    }
    c.mundo()
    raiz.set(c.p, f * 3)
    for (let b = 0; b < nb; b++) rot.set(c.q[b], (f * nb + b) * 4)
  }
  c.socio = null
  const H: Horneado = { n, dur, raiz, rot, huesos: nb }
  if (m) coleta(H, c, ciclo)
  return H
}

const puntaDe = (c: Cuerpo, l: Lado) => {
  const q = c.q[c.e.indice[`puntera${l}`]]
  return (-2 * Math.atan2(q[0], q[3]) * 180) / Math.PI
}

/** Pose interpolada en el instante t: escribe en `p` y `q` (local). */
export function leer(H: Horneado, t: number, ciclo = true): Solucion {
  const x = (ciclo ? ((t % H.dur) + H.dur) % H.dur : acotar(t, 0, H.dur * (1 - 1 / H.n))) / (H.dur / H.n)
  const i = Math.floor(x) % H.n, j = ciclo ? (i + 1) % H.n : Math.min(H.n - 1, i + 1), s = x - Math.floor(x)
  const p = [0, 1, 2].map((e) => H.raiz[i * 3 + e] * (1 - s) + H.raiz[j * 3 + e] * s) as V3
  const q: Q4[] = []
  for (let b = 0; b < H.huesos; b++) {
    const a = (i * H.huesos + b) * 4, d = (j * H.huesos + b) * 4
    let k = 0
    for (let e = 0; e < 4; e++) k += H.rot[a + e] * H.rot[d + e]
    const sg = k < 0 ? -1 : 1
    q.push(qnorm([0, 1, 2, 3].map((e) => H.rot[a + e] * (1 - s) + sg * H.rot[d + e] * s) as Q4))
  }
  return { p, q }
}

/** Marcos en el mundo de un horneado, sin alterar el cuerpo de trabajo. */
function cuerpoEn(H: Horneado, t: number, c: Cuerpo): { q: Q4; p: V3 }[] {
  const s = leer(H, t)
  const r: { q: Q4; p: V3 }[] = []
  c.e.huesos.forEach((h, i) => {
    if (h.padre < 0) r.push({ q: s.q[i], p: s.p })
    else {
      const P = r[h.padre]
      r.push({ q: qmul(P.q, s.q[i]), p: sumar(P.p, qrot(P.q, h.rel)) })
    }
  })
  return r
}

/** Péndulo de tres tramos para la coleta, con choque contra la cabeza y la espalda. */
function coleta(H: Horneado, c: Cuerpo, ciclo: boolean) {
  const ix = c.e.indice
  if (ix.coleta1 === undefined) return
  const ids = [ix.coleta1, ix.coleta2, ix.coleta3]
  const l1 = largo(c.e.huesos[ids[1]].rel), l2 = largo(c.e.huesos[ids[2]].rel)
  const lon = [l1, l2, l2 * 1.1]
  const sub = 4, dt = H.dur / H.n / sub
  const P: V3[] = [], V: V3[] = []
  const vueltas = ciclo ? 2 : 1
  const marcos: { q: Q4; p: V3 }[][] = []
  for (let f = 0; f < H.n; f++) marcos.push(cuerpoEn(H, (f * H.dur) / H.n, c))
  const base = (f: number, s: number) => {
    const a = marcos[f][ix.cabeza], b = marcos[ciclo ? (f + 1) % H.n : Math.min(H.n - 1, f + 1)][ix.cabeza]
    const q = qslerp(a.q, b.q, s), p = mezclar(a.p, b.p, s)
    return { q, p, o: sumar(p, qrot(q, c.e.huesos[ids[0]].rel)) }
  }
  for (let v = 0; v < vueltas; v++) {
    for (let f = 0; f < H.n; f++) {
      const T = marcos[f]
      for (let k = 0; k < sub; k++) {
        const B = base(f, k / sub)
        if (!P.length) {
          let o = B.o
          const cae = unidad(sumar(qrot(B.q, [0, -0.7, -0.5]), [0, -0.5, 0]))
          for (const L of lon) (o = sumar(o, escalar(cae, L))), P.push(o), V.push([0, 0, 0])
        }
        const antes = P.map((x) => x)
        // la goma marca la salida hacia atrás; después manda la gravedad
        const sale = qrot(B.q, [0, -0.35, -0.94])
        for (let j = 0; j < 3; j++) {
          const fz = sumar([0, -G, 0], escalar(sale, [26, 5, 0][j]))
          V[j] = sumar(escalar(V[j], Math.exp(-5.5 * dt)), escalar(fz, dt))
          P[j] = sumar(P[j], escalar(V[j], dt))
        }
        const cab = sumar(B.p, qrot(B.q, [0, 0.075, 0.025]))
        const cue = T[ix.cuello].p, tor = T[ix.toraxBajo].p
        for (let it = 0; it < 4; it++) {
          let o = B.o
          for (let j = 0; j < 3; j++) {
            P[j] = fuera(P[j], cab, 0.108)
            P[j] = fueraSegmento(P[j], cue, tor, 0.1)
            if (P[j][1] < 0.02) P[j] = [P[j][0], 0.02, P[j][2]]
            P[j] = sumar(o, escalar(unidad(restar(P[j], o)), lon[j]))
            o = P[j]
          }
        }
        for (let j = 0; j < 3; j++) V[j] = escalar(restar(P[j], antes[j]), 1 / dt)
      }
      if (v === vueltas - 1) {
        const f2 = (f + 1) % H.n
        if (!ciclo && f2 === 0) continue
        let q = marcos[f2][ix.cabeza].q
        let o = sumar(marcos[f2][ix.cabeza].p, qrot(q, c.e.huesos[ids[0]].rel))
        for (let j = 0; j < 3; j++) {
          const d = qrot(qconj(q), unidad(restar(P[j], o)))
          const r = arco([0, -1, 0], d)
          H.rot.set(r, (f2 * H.huesos + ids[j]) * 4)
          q = qmul(q, r)
          o = P[j]
        }
      }
    }
  }
}
function fuera(p: V3, c: V3, r: number): V3 {
  const d = restar(p, c), l = largo(d)
  return l < r ? sumar(c, escalar(d, r / (l || 1))) : p
}
function fueraSegmento(p: V3, a: V3, b: V3, r: number): V3 {
  const ab = restar(b, a)
  const t = acotar(punto(restar(p, a), ab) / punto(ab, ab), 0, 1)
  return fuera(p, sumar(a, escalar(ab, t)), r)
}
