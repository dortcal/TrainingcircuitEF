/** Material que aparece en las animaciones. Medidas en metros, tomadas del material escolar habitual. */
import type { V3 } from './mat'

export type ColorMaterial = 'amarillo' | 'rojo' | 'azul' | 'verde' | 'naranja' | 'blanco'

/** Cómo se sostiene un balón a partir de un instante. */
export type SujecionBalon =
  | { t: number; en: 'manos' | 'manoI' | 'manoD' | 'manos2' | 'manoI2' | 'manoD2'; fuera?: number }
  /** Apretado entre las rodillas o bajo la planta de un pie. */
  | { t: number; en: 'rodillas' | 'pieI' | 'pieD'; fuera?: number }
  /** Punto fijo o punto de paso; entre dos puntos libres describe una parábola. */
  | { t: number; en: 'libre'; p: V3 }
  /** Rueda por el suelo en línea recta hasta el siguiente punto. */
  | { t: number; en: 'suelo'; p: V3 }

/** Mano que sujeta una pieza; con el sufijo 2, la del compañero. */
export type Mano = 'manoI' | 'manoD' | 'manoI2' | 'manoD2'
/**
 * Clave de una pieza que se mueve. Entre dos claves la posición y el eje se interpolan.
 * `p` es el centro en la pista o, si hay `en`, lo que se separa de ese hueso.
 */
export interface ClavePieza {
  t: number
  p: V3
  /** Dirección del eje: normal del aro, largo de la pica o altura del cono. */
  eje?: V3
  /** Sigue a una mano, a la pelvis o a la cabeza (en la cabeza, `p` y `eje` giran con ella). */
  en?: Mano | 'pelvis' | 'cabeza'
  /** Hasta la clave siguiente cae o vuela como un proyectil. */
  vuela?: boolean
  /** Medias vueltas que da de aquí a la clave siguiente (un aro o una pica quedan igual al acabar cada una). */
  voltea?: number
}

export type Utileria =
  | { tipo: 'banco'; en: V3; giro?: number; largo?: number; invertido?: boolean }
  | { tipo: 'colchoneta'; en: V3; giro?: number; largo?: number; ancho?: number }
  | { tipo: 'cono'; en: V3; color?: ColorMaterial; alto?: number; mueve?: ClavePieza[] }
  | { tipo: 'aro'; en: V3; color?: ColorMaterial; diametro?: number; mueve?: ClavePieza[] }
  /** Pica fija entre dos puntos, sujeta por manos (`sobra` es lo que asoma por cada extremo) o en movimiento. */
  | { tipo: 'pica'; de: V3 | Mano; a: V3 | Mano; color?: ColorMaterial; sobra?: number; mueve?: ClavePieza[] }
  | { tipo: 'pica-manos'; actor?: number; largo?: number; color?: ColorMaterial }
  | { tipo: 'valla'; en: V3; giro?: number; alto?: number; ancho?: number; color?: ColorMaterial }
  | { tipo: 'escalera'; en: V3; giro?: number; peldanos: number; paso?: number; ancho?: number }
  | { tipo: 'espaldera'; en: V3; giro?: number }
  | { tipo: 'pared'; en: V3; giro?: number; ancho?: number; alto?: number }
  | { tipo: 'balon'; radio: number; medicinal?: boolean; color?: ColorMaterial; vida: SujecionBalon[] }
  /** Comba: vueltas por ciclo y fase inicial (0 = cuerda bajo los pies). */
  | { tipo: 'comba'; actor?: number; vueltas: number; fase: number }
  /** `onda`: altura (m), crestas a lo largo de la cuerda y vueltas por ciclo. Cuerda tensa entre puntos: manos ('manoI', 'manoD', con sufijo 2 para el compañero) o puntos fijos. */
  | { tipo: 'cuerda'; puntos: (V3 | 'manoI' | 'manoD' | 'manoI2' | 'manoD2' | 'pieI' | 'pieD')[]; radio?: number; onda?: { alto: number; crestas: number; vueltas: number } }
  | { tipo: 'linea'; de: V3; a: V3; color?: ColorMaterial; ancho?: number }
  | { tipo: 'pica-suelo'; en: V3; giro?: number; largo?: number; color?: ColorMaterial }
  /** Peto sujeto entre las dos manos, como una cinta de tela. */
  | { tipo: 'peto-manos'; actor?: number; color?: ColorMaterial }
  /** Peto colgado de la goma del pantalón; a partir de `roba.t` pasa a la mano de otro demostrador. */
  | { tipo: 'peto-cola'; actor: number; color?: ColorMaterial; roba?: { t: number; actor: number; mano: 'I' | 'D' } }
