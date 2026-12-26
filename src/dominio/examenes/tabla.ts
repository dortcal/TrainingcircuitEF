/** Las notas en una tabla de texto que entiende cualquier hoja de cálculo. */
import { califica, claveDe, fichasDe } from './examen'
import { BLANCO, DOBLE, type Examen, LETRAS, MODELOS } from './tipos'

const decimal = (n: number) => String(n).replace('.', ',')

/** Una fila por hoja, con la letra marcada en cada pregunta. Con dos modelos la columna P1 no es la misma pregunta en ambos. */
export function aTabla(e: Examen, separador: string): string {
  const n = Math.max(0, ...[0, 1].map((m) => claveDe(e, m)?.length ?? 0))
  const filas: (string | number)[][] = [['N.º', 'Modelo', 'Nota', 'Aciertos', 'Errores', 'En blanco', ...[...Array(n).keys()].map((i) => `P${i + 1}`)]]
  for (const r of e.resultados) {
    const x = califica(e, r)
    if (!x) continue
    const fichas = fichasDe(e, r.modelo)
    filas.push([
      r.numero, MODELOS[r.modelo], decimal(x.nota), x.aciertos, x.errores, x.blancos,
      ...fichas.map((f, i) => (e.anuladas.includes(f) ? 'anulada' : r.respuestas[i] === DOBLE ? 'doble' : (r.respuestas[i] ?? BLANCO) === BLANCO ? '' : LETRAS[r.respuestas[i]])),
    ])
  }
  return filas.map((f) => f.join(separador)).join('\r\n')
}
