/** Resuelve una postura: ángulos, cinemática inversa de apoyos, equilibrio y contacto con el suelo. */
import {
  Q0, RAD, type Q4, type V3, acotar, arco, escalar, giroX, giroY, giroZ, largo, marcoYZ, mezclar, punto, qconj, qmul,
  qnorm, qrot, restar, suave, sumar, torsionY, unidad,
} from './mat'
import { DEDOS, type Esqueleto, LADOS, type Lado, signo } from './esqueleto'
import {
  type Brazo, type BrazoAngulos, type FormaMano, type Pierna, type PiernaApoyo, type Postura, type Referencia, esAntebrazo, esApoyoMano,
  esApoyoPie,
} from './postura'
import type { Sondas } from './sondas'

/** Postura resuelta: posición de la pelvis y rotación local de cada hueso. */
export interface Solucion {
  p: V3
  q: Q4[]
}

/** Reparto de la torsión axial entre los dos huesos de cada segmento (igual que en la malla). */
const TORSION = { brazo: 0.35, antebrazo: 0.25, antebrazoGiro: 0.7, muslo: 0.4 }
const REF_MUSLO: V3 = unidad([0, -0.8, 0.6])
const refBrazo = (l: Lado): V3 => unidad([0.8 * signo(l), -0.1, 0.45])

/** Punto de la palma y del canto de la mano en el marco de la mano (metros). */
export const PALMA: V3 = [0, -0.062, 0.021]
/** Talón de la zapatilla en el marco del pie. */
const TALON: V3 = [0, 0, -0.05]

const NATURAL_PIERNA: Pierna = { cadera: [0, 3, 6], rodilla: 3, tobillo: 0 }
const NATURAL_BRAZO: BrazoAngulos = { hombro: [4, 9, 0], codo: 14, prono: 78, mano: 'relajada' }

/** Curvatura de los dedos por forma de mano: [nudillo, media, distal, separación]. */
const MANOS: Record<FormaMano, { dedos: [number, number, number, number][]; pulgar: [V3, number, number] }> = {
  relajada: { dedos: [[22, 30, 16, -3], [27, 34, 18, 0], [31, 37, 19, 2], [34, 38, 19, 4]], pulgar: [[4, 10, 8], 10, 14] },
  corre: { dedos: [[42, 58, 30, -1], [48, 62, 32, 0], [52, 64, 33, 1], [55, 64, 33, 2]], pulgar: [[16, 14, 16], 18, 24] },
  plana: { dedos: [[-4, 2, 2, -7], [-4, 2, 2, -1], [-4, 2, 2, 5], [-4, 3, 2, 12]], pulgar: [[-4, 36, -14], -4, -4] },
  puno: { dedos: [[72, 92, 52, 0], [76, 95, 54, 0], [78, 95, 54, 0], [80, 92, 52, 0]], pulgar: [[26, 18, 22], 34, 42] },
  agarre: { dedos: [[52, 66, 38, -2], [56, 68, 38, 0], [60, 68, 38, 1], [62, 66, 36, 3]], pulgar: [[24, 8, 14], 22, 26] },
  balon: { dedos: [[10, 22, 14, -12], [12, 24, 14, -3], [12, 24, 14, 6], [10, 24, 14, 16]], pulgar: [[2, 0, -14], 4, 8] },
  senala: { dedos: [[2, 4, 3, 0], [70, 86, 48, 0], [74, 88, 50, 0], [76, 86, 50, 0]], pulgar: [[24, 14, 18], 28, 34] },
}

export class Cuerpo {
  readonly e: Esqueleto
  /** Rotaciones locales de trabajo. */
  q: Q4[]
  p: V3 = [0, 0.84, 0]
  /** Marcos en el mundo tras `mundo()`. */
  wq: Q4[]
  wp: V3[]
  sondas: Sondas | null = null
  private ix: Record<string, number>
  /** Altura de la articulación de los dedos sobre la suela con el pie plano. */
  readonly alturaBola: number
  readonly alturaTobillo: number

  constructor(e: Esqueleto) {
    this.e = e
    this.ix = e.indice
    this.q = e.huesos.map(() => Q0)
    this.wq = e.huesos.map(() => Q0)
    this.wp = e.huesos.map(() => [0, 0, 0] as V3)
    const pie = e.huesos[this.ix.pieI].pr, pun = e.huesos[this.ix.punteraI].pr
    this.alturaBola = pun[1] - e.suela
    this.alturaTobillo = pie[1] - e.suela
  }

  pone(h: string, q: Q4) {
    this.q[this.ix[h]] = q
  }
  qm(h: string) {
    return this.wq[this.ix[h]]
  }
  pm(h: string) {
    return this.wp[this.ix[h]]
  }

  /** Propaga las rotaciones locales a todo el esqueleto. */
  mundo(desde = 0) {
    const H = this.e.huesos
    for (let i = desde; i < H.length; i++) {
      const h = H[i]
      if (h.padre < 0) {
        this.wq[i] = this.q[i]
        this.wp[i] = this.p
      } else {
        const qp = this.wq[h.padre]
        this.wq[i] = qmul(qp, this.q[i])
        this.wp[i] = sumar(this.wp[h.padre], qrot(qp, h.rel))
      }
    }
  }

  solucion(): Solucion {
    return { p: [...this.p] as V3, q: this.q.map((x) => [...x] as Q4) }
  }
  cargar(s: Solucion) {
    this.p = [...s.p] as V3
    for (let i = 0; i < s.q.length; i++) this.q[i] = s.q[i]
  }

  // ------------------------------------------------------------ segmentos

  private columna(P: Postura) {
    const [f = 0, l = 0, g = 0] = P.tronco ?? [0]
    const [a, b, c] = P.columna ?? [f * 0.42, f * 0.34, f * 0.24]
    this.pone('lumbar', giros(a, l * 0.36, g * 0.14))
    this.pone('toraxBajo', giros(b, l * 0.36, g * 0.42))
    this.pone('toraxAlto', giros(c, l * 0.28, g * 0.44))
    const [cf = 0, cl = 0, cg = 0] = P.cabeza ?? [0]
    this.pone('cuello', giros(cf * 0.5, cl * 0.5, cg * 0.42))
    this.pone('cabeza', giros(cf * 0.5, cl * 0.5, cg * 0.58))
  }

  /** Orienta la cara hacia un punto, sin pasar de los límites del cuello. */
  private mirar(objetivo: V3) {
    this.mundo()
    const T = this.qm('toraxAlto')
    const d = qrot(qconj(T), unidad(restar(objetivo, sumar(this.pm('cabeza'), [0, 0.06, 0]))))
    const giro = acotar(Math.atan2(d[0], d[2]) / RAD, -72, 72)
    const flex = acotar(-Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, -55, 45)
    this.pone('cuello', giros(flex * 0.45, 0, giro * 0.42))
    this.pone('cabeza', giros(flex * 0.55, 0, giro * 0.58))
  }

  /** Asigna la rotación total del brazo (respecto a su padre) repartiendo la torsión. */
  private repartir(prox: string, dist: string, R: Q4, ref: V3, parte: number) {
    const dir = qrot(R, [0, -1, 0])
    const S = qmul(arco(ref, dir), arco([0, -1, 0], ref))
    const t = torsionY(qmul(qconj(S), R))
    this.pone(prox, qnorm(qmul(S, giroY(t * parte))))
    this.pone(dist, giroY(t * (1 - parte)))
  }

  private muslo(l: Lado, R: Q4) {
    this.repartir(`muslo${l}`, `musloGiro${l}`, R, REF_MUSLO, TORSION.muslo)
  }

  /** Ritmo escapulohumeral: la clavícula acompaña al brazo cuando sube. */
  private hombro(l: Lado, Rt: Q4, extra: [number, number?] = [0, 0]) {
    const s = signo(l)
    const d = qrot(Rt, [0, -1, 0])
    const elev = Math.acos(acotar(-d[1], -1, 1)) / RAD
    const sube = suave(elev, 25, 170) * 27 + extra[0]
    const delante = acotar(d[2], -0.6, 1) * suave(elev, 15, 80) * 13 + (extra[1] ?? 0)
    // elevación: el hombro (en +X·s) sube; adelantamiento: va hacia +Z
    const C = qmul(giroZ(s * sube), giroY(-s * delante))
    this.pone(`clavicula${l}`, C)
    this.repartir(`brazo${l}`, `brazoGiro${l}`, qmul(qconj(C), Rt), refBrazo(l), TORSION.brazo)
  }

  private antebrazo(l: Lado, codo: number, prono: number, muneca: Q4) {
    const p = -prono * signo(l)
    this.pone(`antebrazo${l}`, qmul(giroX(-codo), giroY(p * TORSION.antebrazo)))
    this.pone(`antebrazoGiro${l}`, giroY(p * (TORSION.antebrazoGiro - TORSION.antebrazo)))
    this.pone(`mano${l}`, qmul(giroY(p * (1 - TORSION.antebrazoGiro)), muneca))
  }

  private dedos(l: Lado, forma: FormaMano) {
    const s = signo(l)
    const M = MANOS[forma]
    for (let d = 1; d < 5; d++) {
      const [a, b, c, sep] = M.dedos[d - 1]
      const n = DEDOS[d]
      // en la mano, el índice queda hacia +X en la izquierda con la palma al frente
      this.pone(`${n}1${l}`, qmul(giroZ(-s * sep), giroX(-a)))
      this.pone(`${n}2${l}`, giroX(-b))
      this.pone(`${n}3${l}`, giroX(-c))
    }
    const base = this.e.huesos[this.ix[`pulgar1${l}`]].ql
    const [r, f2, f3] = M.pulgar
    this.pone(`pulgar1${l}`, qmul(qmul(giroX(-r[0]), qmul(giroY(s * r[1]), giroZ(-s * r[2]))), base))
    this.pone(`pulgar2${l}`, qmul(this.e.huesos[this.ix[`pulgar2${l}`]].ql, giroX(-f2)))
    this.pone(`pulgar3${l}`, qmul(this.e.huesos[this.ix[`pulgar3${l}`]].ql, giroX(-f3)))
  }

  // --------------------------------------------------------------- piernas

  piernaAngulos(l: Lado, a: Exclude<Pierna, PiernaApoyo>) {
    const s = signo(l)
    const [f = 0, ab = 0, r = 0] = a.cadera ?? [0, 3, 6]
    this.muslo(l, qmul(giroX(-f), qmul(giroZ(s * ab), giroY(s * r))))
    this.pone(`pierna${l}`, giroX(a.rodilla ?? 3))
    this.pone(`pie${l}`, giroX(-(a.tobillo ?? 0)))
    this.pone(`puntera${l}`, giroX(-(a.punta ?? 0)))
  }

  /** Posición del tobillo y orientación del pie para un apoyo. */
  tobillo(l: Lado, a: PiernaApoyo): { t: V3; q: Q4 } {
    const s = signo(l)
    const rel = this.e.huesos[this.ix[`puntera${l}`]].rel
    const h = a.talon ?? 0
    const y0 = a.y ?? 0
    const giro = giroY(s * (a.giro ?? 0))
    if (a.pared) {
      // planta contra una pared vertical situada en z = pie[1]; pie[0] y `y` sitúan la bola del pie
      const q = qmul(giro, giroX(-90))
      const bola: V3 = [a.pie[0], y0, a.pie[1] - this.alturaBola]
      return { t: restar(bola, qrot(q, rel)), q }
    }
    const q = qmul(giro, giroX(h))
    const bola: V3 = [a.pie[0], y0 + this.alturaBola, a.pie[1]]
    if (h >= 0) return { t: restar(bola, qrot(q, rel)), q }
    // punta levantada: el pie pivota sobre el talón
    const plano = restar(bola, qrot(giro, rel))
    const tal: V3 = [TALON[0], -this.alturaTobillo, TALON[2]]
    const contacto = sumar(plano, qrot(giro, tal))
    return { t: restar(contacto, qrot(q, tal)), q }
  }

  /** Cinemática inversa de la pierna hasta un apoyo. Devuelve la flexión de rodilla. */
  piernaApoyo(l: Lado, a: PiernaApoyo): number {
    const { t, q } = this.tobillo(l, a)
    this.mundo()
    // la rodilla apunta entre la dirección de la pelvis y la del pie
    const pel = qrot(this.qm('pelvis'), [0, 0, 1])
    const polo = a.rodilla ? qrot(this.qm('pelvis'), a.rodilla) : sumar(escalar(pel, 0.9), qrot(q, [0, 0, 1]))
    return this.piernaIK(l, t, q, polo, a.punta ?? Math.max(0, a.talon ?? 0))
  }

  /** Lleva el tobillo a `t` con el pie orientado según `q` y la rodilla hacia `polo` (mundo). */
  piernaIK(l: Lado, t: V3, q: Q4, polo: V3, punta: number): number {
    const cad = this.pm(`muslo${l}`)
    const { muslo: l1, pierna: l2 } = this.e.L
    const d = restar(t, cad)
    const D = acotar(largo(d), Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.9995)
    const u = unidad(d)
    let po = restar(polo, escalar(u, punto(polo, u)))
    if (largo(po) < 1e-3) po = qrot(this.qm('pelvis'), [0, 0, 1])
    po = unidad(restar(po, escalar(u, punto(po, u))))
    const an = Math.acos(acotar((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1))
    const dm = unidad(sumar(escalar(u, Math.cos(an)), escalar(po, Math.sin(an))))
    const dp = unidad(restar(escalar(u, D), escalar(dm, l1)))
    // marco del muslo: -Y hacia la rodilla, Z hacia el lado al que apunta la rodilla
    const Rm = marcoYZ(escalar(dm, -1), po)
    this.muslo(l, qmul(qconj(this.qm('pelvis')), Rm))
    const flex = Math.acos(acotar(punto(dm, dp), -1, 1)) / RAD
    this.pone(`pierna${l}`, giroX(flex))
    this.pone(`pie${l}`, qnorm(qmul(qconj(qmul(Rm, giroX(flex))), q)))
    this.pone(`puntera${l}`, giroX(-punta))
    return flex
  }

  // ---------------------------------------------------------------- brazos

  brazoAngulos(l: Lado, b: BrazoAngulos, extra?: [number, number?]) {
    const s = signo(l)
    const [f = 0, ab = 0, r = 0] = b.hombro ?? NATURAL_BRAZO.hombro!
    this.hombro(l, qmul(giroX(-f), qmul(giroZ(s * ab), giroY(s * r))), extra)
    const m = qmul(giroZ(-s * (b.desvio ?? 0)), giroX(-(b.muneca ?? 0)))
    this.antebrazo(l, b.codo ?? 12, b.prono ?? 78, m)
    this.dedos(l, b.mano ?? 'relajada')
  }

  /** Igual que `manoEn`, con el codo hacia un polo dado en el mundo y sin tocar los dedos. */
  manoIK(l: Lado, muneca: V3, Qm: Q4, polo: V3) {
    this.manoEn(l, muneca, Qm, polo)
  }

  /** Lleva la muñeca a un punto con la mano orientada. */
  manoEn(l: Lado, muneca: V3, Qm: Q4, polo: V3, extra?: [number, number?]) {
    const { brazo: l1, antebrazo: l2 } = this.e.L
    let Rt: Q4 = Q0
    let flex = 0
    let Rb: Q4 = Q0
    for (let k = 0; k < 3; k++) {
      this.mundo()
      const hom = this.pm(`brazo${l}`)
      const d = restar(muneca, hom)
      const D = acotar(largo(d), Math.abs(l1 - l2) + 0.015, (l1 + l2) * 0.9992)
      const u = unidad(d)
      let po = restar(polo, escalar(u, punto(polo, u)))
      if (largo(po) < 1e-3) po = [0, -1, 0.01]
      po = unidad(po)
      const an = Math.acos(acotar((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1))
      const db = unidad(sumar(escalar(u, Math.cos(an)), escalar(po, Math.sin(an))))
      const da = unidad(restar(escalar(u, D), escalar(db, l1)))
      // el codo apunta al polo: el marco del brazo mira al lado contrario
      Rb = marcoYZ(escalar(db, -1), escalar(po, -1))
      flex = Math.acos(acotar(punto(db, da), -1, 1)) / RAD
      Rt = qmul(qconj(this.qm('toraxAlto')), Rb)
      this.hombro(l, Rt, extra)
    }
    const Ra = qmul(Rb, giroX(-flex))
    const R = qmul(qconj(Ra), Qm)
    // la torsión es pronosupinación y el resto, muñeca
    let p = torsionY(R)
    const prono = -p * signo(l)
    if (prono < -95) p -= 360 * signo(l)
    this.antebrazo(l, flex, -p * signo(l), qnorm(qmul(giroY(-p), R)))
  }

  /** Marco del compañero en el instante que se está resolviendo (ejercicios en pareja). */
  socio: ((hueso: string) => { q: Q4; p: V3 }) | null = null

  marcoRel(rel: Referencia): { q: Q4; p: V3 } {
    if (rel === 'mundo') return { q: Q0, p: [0, 0, 0] }
    if (rel.startsWith('socio:')) {
      if (!this.socio) throw new Error('La postura se apoya en un compañero que no existe')
      return this.socio(rel.slice(6))
    }
    const h = rel === 'torax' ? 'toraxAlto' : rel
    return { q: this.qm(h), p: this.pm(h) }
  }

  brazo(l: Lado, b: Brazo, sitio: { q: Q4; p: V3 }, extra?: [number, number?]) {
    const s = signo(l)
    if (esApoyoMano(b)) {
      this.mundo()
      const rel = b.rel ?? 'mundo'
      const M = rel === 'mundo' && !b.mundo ? sitio : this.marcoRel(rel)
      const pal = qrot(M.q, b.palma ?? [0, -1, 0])
      const ded = qrot(M.q, b.dedos ?? [0, 0, 1])
      const Qm = marcoYZ(escalar(ded, -1), pal)
      const cen = sumar(M.p, qrot(M.q, b.en))
      const mun = restar(cen, qrot(Qm, PALMA))
      const polo = b.codoHacia ? qrot(M.q, b.codoHacia) : qrot(this.qm('toraxAlto'), [0.55 * s, -0.75, -0.45])
      this.manoEn(l, mun, Qm, polo, extra)
      this.dedos(l, b.mano ?? 'plana')
    } else if (esAntebrazo(b)) {
      this.antebrazoEn(l, sumar(sitio.p, qrot(sitio.q, b.codoEn)), unidad(qrot(sitio.q, b.antebrazo)), qrot(sitio.q, b.palma ?? [0, -1, 0]), extra)
      this.dedos(l, b.mano ?? 'plana')
    } else this.brazoAngulos(l, b, extra)
  }

  /** Codo apoyado en un punto y antebrazo en una dirección (planchas). No toca los dedos. */
  antebrazoEn(l: Lado, cod: V3, dir: V3, pal: V3, extra?: [number, number?]) {
    const s = signo(l)
    let Rb: Q4 = Q0
    for (let k = 0; k < 3; k++) {
      this.mundo()
      const db = unidad(restar(cod, this.pm(`brazo${l}`)))
      Rb = marcoYZ(escalar(db, -1), dir)
      this.hombro(l, qmul(qconj(this.qm('toraxAlto')), Rb), extra)
    }
    const db = qrot(Rb, [0, -1, 0])
    const flex = Math.acos(acotar(punto(db, dir), -1, 1)) / RAD
    const Ra = qmul(Rb, giroX(-flex))
    const R = qmul(qconj(Ra), marcoYZ(escalar(dir, -1), pal))
    const p = torsionY(R)
    this.antebrazo(l, flex, -p * s, qnorm(qmul(giroY(-p), R)))
  }

  // -------------------------------------------------------- postura completa

  resolver(P: Postura): Solucion {
    const st = P.sitio ?? {}
    const qs = giroY(st.rumbo ?? 0)
    const ps: V3 = [st.x ?? 0, st.y ?? 0, st.z ?? 0]
    const sitio = { q: qs, p: ps }
    const pv = P.pelvis ?? {}
    const pierna = { I: P.piernaI ?? P.pierna ?? NATURAL_PIERNA, D: P.piernaD ?? P.pierna ?? NATURAL_PIERNA }
    const brazo = { I: P.brazoI ?? P.brazo ?? NATURAL_BRAZO, D: P.brazoD ?? P.brazo ?? NATURAL_BRAZO }
    // `pierna` y `brazo` comunes se escriben para la izquierda y se reflejan
    if (!P.piernaD && P.pierna && esApoyoPie(P.pierna)) pierna.D = { ...P.pierna, pie: [-P.pierna.pie[0], P.pierna.pie[1]], rodilla: P.pierna.rodilla && [-P.pierna.rodilla[0], P.pierna.rodilla[1], P.pierna.rodilla[2]] }
    if (!P.brazoD && P.brazo) brazo.D = reflejarBrazo(P.brazo)

    this.columna(P)
    this.pone('coleta1', Q0), this.pone('coleta2', Q0), this.pone('coleta3', Q0)
    this.pone('pelvis', qmul(qs, qmul(giroY(pv.gira ?? 0), qmul(giroX(pv.inclina ?? 0), giroZ(-(pv.ladea ?? 0))))))

    const apoyos = LADOS.filter((l) => esApoyoPie(pierna[l]))
    const modo = P.apoyo ?? (apoyos.length && pv.z === undefined ? 'pies' : pv.y === undefined && !apoyos.length ? 'cuerpo' : 'libre')
    // base: centro de los apoyos
    let bx = 0, bz = 0
    for (const l of apoyos) {
      const a = pierna[l] as PiernaApoyo
      bx += a.pie[0] / apoyos.length
      bz += (a.pie[1] - 0.045) / apoyos.length
    }
    if (apoyos.some((l) => (pierna[l] as PiernaApoyo).mundo)) {
      // apoyos en coordenadas de la pista: la base se expresa en el sistema del sitio
      let m: V3 = [0, 0, 0]
      for (const l of apoyos) {
        const a = pierna[l] as PiernaApoyo
        const w: V3 = [a.pie[0], 0, a.pie[1]]
        m = sumar(m, escalar(a.mundo ? qrot(qconj(qs), restar(w, [ps[0], 0, ps[2]])) : w, 1 / apoyos.length))
      }
      bx = m[0], bz = m[2] - 0.045
    }
    const meta = P.equilibrio ?? [bx, bz]
    const loc: V3 = [pv.x ?? meta[0], pv.y ?? 0.82, pv.z ?? meta[1]]
    const aMundo = (v: V3): V3 => sumar(ps, qrot(qs, v))

    const colocar = () => {
      this.p = aMundo(loc)
      for (const l of LADOS) {
        const a = pierna[l]
        if (esApoyoPie(a)) this.piernaApoyo(l, sitiar(a, l, sitio))
        else this.piernaAngulos(l, a)
      }
      for (const l of LADOS) this.brazo(l, brazo[l], sitio, P.hombros)
      if (P.mira) this.mirar(aMundo(P.mira))
      this.mundo()
    }

    const altura = () => {
      if (pv.y !== undefined || !apoyos.length) return
      // altura de la pelvis que deja la rodilla de referencia con la flexión pedida
      const k = P.flexion ?? 5
      const { muslo: l1, pierna: l2 } = this.e.L
      const L = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(k * RAD))
      let y = Infinity
      this.p = aMundo(loc)
      this.mundo()
      for (const l of apoyos) {
        if (P.apoyoEn && l !== P.apoyoEn) continue
        const { t } = this.tobillo(l, sitiar(pierna[l] as PiernaApoyo, l, sitio))
        const c = this.pm(`muslo${l}`)
        const h2 = L * L - (c[0] - t[0]) ** 2 - (c[2] - t[2]) ** 2
        y = Math.min(y, t[1] + Math.sqrt(Math.max(h2, 0.01)) - (c[1] - this.p[1]) - ps[1])
      }
      loc[1] = y
    }

    altura()
    colocar()
    const vueltas = modo === 'libre' ? 1 : 7
    for (let k = 0; k < vueltas; k++) {
      if (modo === 'pies') {
        const cm = this.centroMasas()
        const m = aMundo([meta[0], 0, meta[1]])
        const d = qrot(qconj(qs), [m[0] - cm[0], 0, m[2] - cm[2]])
        if (pv.x === undefined) loc[0] += d[0]
        if (pv.z === undefined) loc[2] += d[2]
        altura()
      } else if (modo === 'cuerpo' && this.sondas) {
        loc[1] -= this.sondas.minimo(this, apoyos.length ? esTronco : undefined) - ps[1]
      }
      colocar()
      if (modo === 'cuerpo' && !apoyos.length && k > 0) break
    }
    return this.solucion()
  }

  /** Centro de masas con las fracciones segmentarias de De Leva (1996), media de ambos sexos. */
  centroMasas(): V3 {
    let s: V3 = [0, 0, 0]
    let M = 0
    const pon = (p: V3, m: number) => {
      s = sumar(s, escalar(p, m))
      M += m
    }
    const med = (a: string, b: string, t: number) => mezclar(this.pm(a), this.pm(b), t)
    pon(sumar(this.pm('cabeza'), qrot(this.qm('cabeza'), [0, 0.07, 0.02])), 0.068)
    pon(sumar(this.pm('pelvis'), qrot(this.qm('pelvis'), [0, 0.03, -0.01])), 0.118)
    pon(med('lumbar', 'toraxBajo', 0.6), 0.155)
    pon(med('toraxAlto', 'cuello', 0.42), 0.157)
    for (const l of LADOS) {
      pon(med(`brazo${l}`, `antebrazo${l}`, 0.575), 0.0263)
      pon(med(`antebrazo${l}`, `mano${l}`, 0.457), 0.015)
      pon(sumar(this.pm(`mano${l}`), qrot(this.qm(`mano${l}`), [0, -0.07, 0])), 0.0058)
      pon(med(`muslo${l}`, `pierna${l}`, 0.385), 0.1447)
      pon(med(`pierna${l}`, `pie${l}`, 0.443), 0.0457)
      pon(med(`pie${l}`, `puntera${l}`, 0.45), 0.0133)
    }
    return escalar(s, 1 / M)
  }
}

/** Huesos que descansan en el suelo cuando se está tumbado con los pies apoyados. */
export const esTronco = (h: string) => /^(pelvis|lumbar|torax|cuello|cabeza|clavicula|muslo)/.test(h)

/** Flexión (delante), inclinación (izquierda) y giro (izquierda). */
export const giros = (f: number, l = 0, g = 0): Q4 => qmul(giroY(g), qmul(giroX(f), giroZ(-l)))

function reflejarBrazo(b: Brazo): Brazo {
  const m = (v?: V3): V3 | undefined => v && [-v[0], v[1], v[2]]
  if (esApoyoMano(b)) return { ...b, en: m(b.en)!, palma: m(b.palma), dedos: m(b.dedos), codoHacia: m(b.codoHacia) }
  if (esAntebrazo(b)) return { ...b, codoEn: m(b.codoEn)!, antebrazo: m(b.antebrazo)!, palma: m(b.palma) }
  return b
}

/** Pasa un apoyo del sistema del sitio al mundo. */
export function sitiar(a: PiernaApoyo, l: Lado, s: { q: Q4; p: V3 }): PiernaApoyo {
  if (a.mundo) return a
  const p = sumar(s.p, qrot(s.q, [a.pie[0], a.y ?? 0, a.pie[1]]))
  const rumbo = torsionY(s.q)
  return { ...a, pie: [p[0], p[2]], y: p[1], giro: (a.giro ?? 0) + signo(l) * rumbo }
}

