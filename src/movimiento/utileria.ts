/** Material que aparece en las animaciones. Medidas en metros, tomadas del material escolar habitual. */
import type { V3 } from './mat'

export type ColorMaterial = 'amarillo' | 'rojo' | 'azul' | 'verde' | 'naranja' | 'blanco'

/** Cómo se sostiene un balón a partir de un instante. */
export type SujecionBalon =
  | { t: number; en: 'manos' | 'manoI' | 'manoD' | 'manos2' | 'manoI2' | 'manoD2'; fuera?: number }
  /** Punto fijo o punto de paso; entre dos puntos libres describe una parábola. */
  | { t: number; en: 'libre'; p: V3 }
  /** Rueda por el suelo en línea recta hasta el siguiente punto. */
  | { t: number; en: 'suelo'; p: V3 }

export type Utileria =
  | { tipo: 'banco'; en: V3; giro?: number; largo?: number; invertido?: boolean }
  | { tipo: 'colchoneta'; en: V3; giro?: number; largo?: number; ancho?: number }
  | { tipo: 'cono'; en: V3; color?: ColorMaterial; alto?: number }
  | { tipo: 'aro'; en: V3; color?: ColorMaterial; diametro?: number }
  | { tipo: 'pica'; de: V3; a: V3; color?: ColorMaterial }
  | { tipo: 'pica-manos'; actor?: number; largo?: number; color?: ColorMaterial }
  | { tipo: 'valla'; en: V3; giro?: number; alto?: number; ancho?: number; color?: ColorMaterial }
  | { tipo: 'escalera'; en: V3; giro?: number; peldanos: number; paso?: number; ancho?: number }
  | { tipo: 'espaldera'; en: V3; giro?: number }
  | { tipo: 'pared'; en: V3; giro?: number; ancho?: number; alto?: number }
  | { tipo: 'balon'; radio: number; medicinal?: boolean; color?: ColorMaterial; vida: SujecionBalon[] }
  /** Comba: vueltas por ciclo y fase inicial (0 = cuerda bajo los pies). */
  | { tipo: 'comba'; actor?: number; vueltas: number; fase: number }
  /** Cuerda tensa entre puntos: manos ('manoI', 'manoD', con sufijo 2 para el compañero) o puntos fijos. */
  | { tipo: 'cuerda'; puntos: (V3 | 'manoI' | 'manoD' | 'manoI2' | 'manoD2' | 'pieI' | 'pieD')[]; radio?: number }
  | { tipo: 'linea'; de: V3; a: V3; color?: ColorMaterial; ancho?: number }
  | { tipo: 'pica-suelo'; en: V3; giro?: number; largo?: number; color?: ColorMaterial }
  /** Peto sujeto entre las dos manos, como una cinta de tela. */
  | { tipo: 'peto-manos'; actor?: number; color?: ColorMaterial }
  /** Peto colgado de la goma del pantalón; a partir de `roba.t` pasa a la mano de otro demostrador. */
  | { tipo: 'peto-cola'; actor: number; color?: ColorMaterial; roba?: { t: number; actor: number; mano: 'I' | 'D' } }
