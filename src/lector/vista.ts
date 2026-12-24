/** Lo que la pantalla necesita saber de una imagen: qué dice la hoja y dónde está cada burbuja. */
import { NUMERO, type Punto, trazado } from '../dominio/examenes/hoja'
import type { Grises } from './imagen'
import { enImagen, lee, type Lectura } from './lee'

export interface Circulo { x: number; y: number; r: number }
/** Una lectura con el sitio de cada burbuja en la imagen, para señalarla encima. */
export interface Vista extends Omit<Lectura, 'plano'> { burbujas: Circulo[][]; cifras: Circulo[][]; borde: Punto[] }
export interface Respuesta { vista: Vista | null; vistas: number }

export function mira(g: Grises): Respuesta {
  const { lectura, vistas } = lee(g)
  if (!lectura) return { vista: null, vistas }
  const { plano, ...resto } = lectura
  const t = trazado(resto.ficha.preguntas, resto.ficha.opciones)
  const situa = (l: Punto[], radio: number) => l.map((p) => enImagen(plano, p, radio))
  return {
    vistas,
    vista: {
      ...resto, burbujas: t.burbujas.map((f) => situa(f, t.radio)), cifras: [situa(NUMERO.decenas, NUMERO.radio), situa(NUMERO.unidades, NUMERO.radio)],
      borde: ([[6, 6], [142, 6], [142, 204], [6, 204]] as Punto[]).map(plano),
    },
  }
}
