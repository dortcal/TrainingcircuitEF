import { claveDe, cuantasPreguntas, type Nota } from '../../dominio/examenes/examen'
import type { Examen } from '../../dominio/examenes/tipos'
import { CURSO } from '../../dominio/teoria'
import { plural } from '../../nucleo/formato'

export const tituloDe = (e: Examen) => e.titulo.trim() || (e.curso ? `Examen de ${CURSO.get(e.curso)!.nombre}` : `Examen ${e.codigo}`)
const NOTA = new Intl.NumberFormat('es', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
export const nota = (n: number) => NOTA.format(n)
export const cursoDe = (e: Examen) => (e.curso && CURSO.get(e.curso)?.nombre) || ''
/** Modelos cuyas respuestas se conocen. */
export const modelosDe = (e: Examen) => [0, 1].filter((m) => claveDe(e, m))
export const media = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length
export const preguntasDe = cuantasPreguntas
export const detalle = (n: Nota) => [plural(n.aciertos, 'acierto'), n.errores && plural(n.errores, 'error', 'errores'), n.blancos && `${n.blancos} en blanco`].filter(Boolean).join(', ')
