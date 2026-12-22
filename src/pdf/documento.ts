/**
 * El circuito en papel. Cada sección es independiente: para añadir una (por ejemplo, las rúbricas de una
 * evaluación futura) basta con escribirla y ponerla en la lista.
 */
import type { Circuito } from '../dominio/circuitos/tipos'
import { nombreDe } from '../dominio/circuitos/textos'
import { NOMBRE } from '../marca'
import { cierre } from './cierre'
import { carteles } from './carteles'
import { estaciones } from './estaciones'
import { evaluacion } from './evaluacion'
import { Fotos } from './fotos'
import { Hoja, limpia, SUAVE } from './hoja'
import { portada } from './portada'
import { resumen } from './resumen'

export interface Contexto {
  c: Circuito
  fotos: Fotos | null
  /** Avisa de cada paso terminado, para enseñar el progreso. */
  hecho: () => void
}
export interface Seccion {
  id: string
  /** Pasos que cuenta en la barra de progreso. */
  pasos: (c: Circuito) => number
  /** Si no procede, la sección no aparece. */
  procede?: (c: Circuito) => boolean
  dibuja: (h: Hoja, x: Contexto) => Promise<void> | void
}

export type TipoPdf = 'documento' | 'carteles'
const SECCIONES: Record<TipoPdf, Seccion[]> = {
  documento: [portada, resumen, estaciones, cierre, evaluacion],
  carteles: [carteles],
}

export async function creaPdf(c: Circuito, tipo: TipoPdf, avance: (v: number) => void): Promise<Blob> {
  const l = SECCIONES[tipo].filter((s) => s.procede?.(c) ?? true)
  const total = l.reduce((n, s) => n + s.pasos(c), 0) + 1
  let pasos = 0
  const hecho = () => avance(Math.min(1, ++pasos / total))
  const [h, fotos] = await Promise.all([Hoja.crea(tipo === 'carteles' ? 'landscape' : 'portrait'), Fotos.prepara()])
  hecho()
  try {
    for (const s of l) await s.dibuja(h, { c, fotos, hecho })
  } finally {
    fotos?.libera()
  }
  if (tipo === 'documento') numera(h, c)
  h.doc.setProperties({ title: limpia(nombreDe(c)), author: limpia(c.equipo) || NOMBRE, creator: NOMBRE, subject: limpia(c.objetivo) })
  return h.doc.output('blob')
}

/** Pie con el nombre y el número de página, en todas menos la portada. */
function numera(h: Hoja, c: Circuito) {
  const n = h.doc.getNumberOfPages()
  for (let i = 2; i <= n; i++) {
    h.doc.setPage(i)
    h.texto(`${nombreDe(c)}${c.equipo.trim() ? `, de ${c.equipo.trim()}` : ''}`, 14, h.H - 11, { cuerpo: 8, color: SUAVE })
    h.texto(`${i} de ${n}`, h.W - 14, h.H - 11, { cuerpo: 8, color: SUAVE, alinea: 'right' })
  }
}
