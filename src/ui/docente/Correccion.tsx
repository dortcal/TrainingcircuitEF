/** Las respuestas de una hoja al lado de las correctas, para comprobarlas o corregirlas a mano. */
import { claveDe, fichasDe } from '../../dominio/examenes/examen'
import { BLANCO, DOBLE, type Examen, LETRAS } from '../../dominio/examenes/tipos'
import { clase } from '../controles'
import { Icono } from '../iconos'

export function Correccion({ e, modelo, respuestas, dudas = [], solo, alCambiar }: {
  e: Examen
  modelo: number
  respuestas: number[]
  dudas?: number[]
  /** Enseña solo estas posiciones. */
  solo?: number[]
  alCambiar: (posicion: number, letra: number) => void
}) {
  const clave = claveDe(e, modelo) ?? []
  const fichas = fichasDe(e, modelo)
  return (
    <ol className="correccion">
      {clave.map((c, i) => {
        if (solo && !solo.includes(i)) return null
        const x = respuestas[i] ?? BLANCO
        const estado = e.anuladas.includes(fichas[i]) ? 'anulada' : x === c ? 'bien' : x === BLANCO ? 'blanco' : 'mal'
        return (
          <li key={i} className={clase(`es-${estado}`, dudas.includes(i) && 'es-duda')}>
            <b className="cifra">{i + 1}</b>
            <div role="group" aria-label={`Pregunta ${i + 1}, correcta la ${LETRAS[c]}`}>
              {[...Array(e.opciones).keys()].map((k) => (
                <button key={k} type="button" aria-pressed={x === k} data-buena={k === c || undefined} onClick={() => alCambiar(i, x === k ? BLANCO : k)}>{LETRAS[k]}</button>
              ))}
            </div>
            <span>{estado === 'anulada' ? 'Anulada' : estado === 'bien' ? <Icono nombre="hecho" tamano={20} /> : x === DOBLE ? 'Doble' : x === BLANCO ? 'En blanco' : <Icono nombre="cerrar" tamano={20} />}
              {(estado === 'bien' || (estado === 'mal' && x !== DOBLE)) && <span className="solo-lector">{estado === 'bien' ? 'Acierto' : 'Error'}</span>}</span>
          </li>
        )
      })}
    </ol>
  )
}
