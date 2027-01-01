/**
 * Lenguaje de posturas. Se describe el gesto como lo haría un docente (ángulos articulares
 * y puntos de apoyo) y el motor calcula el esqueleto completo.
 *
 * Unidades: metros y grados. Suelo en y = 0. La figura mira hacia +Z y su izquierda es +X.
 */
import type { V3 } from './mat'

/** Pierna por ángulos. Flexión, abducción y rotación externa positivas. */
export interface PiernaAngulos {
  cadera?: [flexion: number, abduccion?: number, rotacion?: number]
  rodilla?: number
  /** Flexión dorsal positiva; plantar negativa. */
  tobillo?: number
  /** Extensión de los dedos (positiva hacia arriba). */
  punta?: number
}
/** Pierna apoyada: se fija la planta (articulación de los dedos) y se calcula el resto. */
export interface PiernaApoyo {
  pie: [x: number, z: number]
  /** Altura de la superficie donde pisa. */
  y?: number
  /** Giro de la punta hacia fuera. */
  giro?: number
  /** Talón elevado (positivo) o punta elevada (negativo). */
  talon?: number
  /** Dedos: por defecto quedan planos sobre el apoyo. */
  punta?: number
  /** Dirección hacia la que apunta la rodilla. */
  rodilla?: V3
  /** Altura del arco cuando el pie viaja hasta este apoyo. */
  alza?: number
  /** La superficie de apoyo es una pared situada en z = pie[1]. */
  pared?: boolean
  /** `pie` y `giro` ya están en coordenadas de la pista (no se desplazan con el sitio). */
  mundo?: boolean
}
export type Pierna = PiernaAngulos | PiernaApoyo

export type FormaMano = 'relajada' | 'corre' | 'plana' | 'puno' | 'agarre' | 'balon' | 'senala'

export interface BrazoAngulos {
  hombro?: [flexion: number, abduccion?: number, rotacion?: number]
  codo?: number
  /** 0 = palma al frente (posición anatómica), 80 = palma al muslo, 160 = palma atrás. */
  prono?: number
  /** Flexión palmar positiva. */
  muneca?: number
  desvio?: number
  mano?: FormaMano
}
/** Marco en el que se expresa un punto: la pista, una parte del cuerpo o un hueso del compañero. */
export type Referencia = 'mundo' | 'torax' | 'pelvis' | 'cabeza' | `socio:${string}`
/** Mano en un punto: palma apoyada, cogiendo un material o tocando algo. */
export interface BrazoApoyo {
  /** Centro de la palma. */
  en: V3
  /** Sistema de referencia de `en`, `palma`, `dedos` y `codoHacia`. */
  rel?: Referencia
  palma?: V3
  dedos?: V3
  codoHacia?: V3
  mano?: FormaMano
  alza?: number
  /** Coordenadas de la pista: no las desplaza `sitio`. */
  mundo?: boolean
}
/** Antebrazo apoyado en el suelo (planchas). */
export interface BrazoAntebrazo {
  codoEn: V3
  antebrazo: V3
  palma?: V3
  mano?: FormaMano
}
export type Brazo = BrazoAngulos | BrazoApoyo | BrazoAntebrazo

export interface Postura {
  /** Situación del actor en la pista: desplaza y orienta todo lo demás. */
  sitio?: { x?: number; z?: number; y?: number; rumbo?: number }
  /** Centro de la pelvis (entre las caderas). Lo que no se indique se calcula. */
  pelvis?: { x?: number; y?: number; z?: number; inclina?: number; gira?: number; ladea?: number }
  /** Flexión de rodilla que fija la altura de la pelvis cuando hay pies apoyados. */
  flexion?: number
  /** Pierna que manda en `flexion` (por defecto, la que quede más estirada). */
  apoyoEn?: 'I' | 'D'
  /** [flexión, inclinación a la izquierda, giro a la izquierda] repartidos por la columna. */
  tronco?: [number, number?, number?]
  /** Reparto propio: [lumbar, torácica baja, torácica alta] en flexión. */
  columna?: [number, number, number]
  cabeza?: [number, number?, number?]
  /** Punto del mundo (relativo al sitio) al que mira la cara. */
  mira?: V3
  pierna?: Pierna
  piernaI?: Pierna
  piernaD?: Pierna
  brazo?: Brazo
  brazoI?: Brazo
  brazoD?: Brazo
  /** Elevación y adelantamiento extra de la escápula. */
  hombros?: [number, number?]
  /**
   * 'pies': la pelvis se coloca para que el centro de masas caiga sobre la base.
   * 'cuerpo': la figura descansa en el suelo por su punto más bajo.
   * 'libre': se usa la posición indicada.
   */
  apoyo?: 'pies' | 'cuerpo' | 'libre'
  /** Punto (x, z) sobre el que debe caer el centro de masas. */
  equilibrio?: [number, number]
}

export const esApoyoPie = (p: Pierna | undefined): p is PiernaApoyo => !!p && 'pie' in p
export const esApoyoMano = (b: Brazo | undefined): b is BrazoApoyo => !!b && 'en' in b
export const esAntebrazo = (b: Brazo | undefined): b is BrazoAntebrazo => !!b && 'codoEn' in b

// ------------------------------------------------------------------ simetría

const ejeX = (v: V3 | undefined): V3 | undefined => (v ? [-v[0], v[1], v[2]] : undefined)

function espejoPierna(p: Pierna | undefined): Pierna | undefined {
  if (!p) return p
  if (esApoyoPie(p)) return { ...p, pie: [-p.pie[0], p.pie[1]], rodilla: ejeX(p.rodilla) }
  return p
}
function espejoBrazo(b: Brazo | undefined): Brazo | undefined {
  if (!b) return b
  if (esApoyoMano(b)) return { ...b, en: ejeX(b.en)!, palma: ejeX(b.palma), dedos: ejeX(b.dedos), codoHacia: ejeX(b.codoHacia) }
  if (esAntebrazo(b)) return { ...b, codoEn: ejeX(b.codoEn)!, antebrazo: ejeX(b.antebrazo)!, palma: ejeX(b.palma) }
  return b
}
/**
 * La misma postura con izquierda y derecha intercambiadas. `pierna` y `brazo` describen el lado izquierdo
 * y el derecho ya es su reflejo, así que la izquierda se conserva y solo se refleja para la derecha.
 */
export function espejo(p: Postura): Postura {
  const r: Postura = { ...p }
  if (p.sitio) r.sitio = { ...p.sitio, x: p.sitio.x === undefined ? undefined : -p.sitio.x, rumbo: p.sitio.rumbo === undefined ? undefined : -p.sitio.rumbo }
  if (p.pelvis) {
    r.pelvis = { ...p.pelvis }
    if (p.pelvis.x !== undefined) r.pelvis.x = -p.pelvis.x
    if (p.pelvis.gira !== undefined) r.pelvis.gira = -p.pelvis.gira
    if (p.pelvis.ladea !== undefined) r.pelvis.ladea = -p.pelvis.ladea
  }
  if (p.tronco) r.tronco = [p.tronco[0], -(p.tronco[1] ?? 0), -(p.tronco[2] ?? 0)]
  if (p.cabeza) r.cabeza = [p.cabeza[0], -(p.cabeza[1] ?? 0), -(p.cabeza[2] ?? 0)]
  if (p.mira) r.mira = ejeX(p.mira)
  if (p.equilibrio) r.equilibrio = [-p.equilibrio[0], p.equilibrio[1]]
  if (p.apoyoEn) r.apoyoEn = p.apoyoEn === 'I' ? 'D' : 'I'
  r.piernaI = p.piernaD ? espejoPierna(p.piernaD) : p.pierna
  r.piernaD = espejoPierna(p.piernaI ?? p.pierna)
  r.brazoI = p.brazoD ? espejoBrazo(p.brazoD) : p.brazo
  r.brazoD = espejoBrazo(p.brazoI ?? p.brazo)
  delete r.pierna
  delete r.brazo
  return r
}
/** Postura base con cambios puntuales. */
export const con = (base: Postura, cambios: Postura): Postura => {
  const r: Postura = { ...base, ...cambios }
  if (base.pelvis && cambios.pelvis) r.pelvis = { ...base.pelvis, ...cambios.pelvis }
  if (base.sitio && cambios.sitio) r.sitio = { ...base.sitio, ...cambios.sitio }
  if (cambios.pierna) {
    if (!cambios.piernaI) delete r.piernaI
    if (!cambios.piernaD) delete r.piernaD
  }
  if (cambios.brazo) {
    if (!cambios.brazoI) delete r.brazoI
    if (!cambios.brazoD) delete r.brazoD
  }
  return r
}
