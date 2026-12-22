/** Cierre: pensar en lo que ha pasado mientras aún se recuerda. Lo que se escribe queda en el circuito. */
import { deEjemplo } from '../../dominio/circuitos/ejemplos'
import { nombreDe } from '../../dominio/circuitos/textos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { duracion } from '../../nucleo/formato'
import { copia } from '../../estado/circuitos'
import { a, ve } from '../../nucleo/ruta'
import { Escribe } from '../Escribe'
import { Icono } from '../iconos'
import { Pulso } from './Pulso'

const PREGUNTAS = [
  '¿Qué estación costó más hacer con buena técnica hasta el final? ¿Por qué?',
  '¿El descanso fue corto, justo o largo? ¿En qué lo notaron?',
  '¿Participó todo el mundo? ¿Qué adaptación ayudó o faltó?',
]

export function Final({ c, trabajado, alRepetir }: { c: Circuito; trabajado: number; alRepetir: () => void }) {
  const ejemplo = deEjemplo(c.id)
  return (
    <main id="contenido" tabIndex={-1} className="final">
      <div>
        <h1>¡Sesión completada!</h1>
        <p className="final-dato">{trabajado > 20 ? <>Han dirigido «{nombreDe(c)}» con <b>{duracion(trabajado)}</b> de trabajo marcados por el reloj.</> : <>Han llegado al final de «{nombreDe(c)}».</>}</p>
        <div className="listos-botones">
          {ejemplo
            ? <button type="button" className="boton boton-principal" onClick={() => ve(a('laboratorio', copia(c, { origen: ejemplo.id }).id))}><Icono nombre="duplicar" />Copiar y cambiar</button>
            : <a className="boton boton-principal" href={a('laboratorio', c.id)}><Icono nombre="lapiz" />Mejorar el circuito</a>}
          <Pulso />
          <button type="button" className="boton boton-linea" onClick={alRepetir}><Icono nombre="repetir" />Repetir la sesión</button>
        </div>
      </div>
      <div>
        <h2>Para hablarlo en grupo</h2>
        <ol>{PREGUNTAS.map((p) => <li key={p}>{p}</li>)}</ol>
        {!ejemplo && <Escribe c={c} campo="observaciones" etiqueta="¿Qué cambiarían la próxima vez?" ejemplo="Escríbanlo aquí y se guardará con el circuito" max={600} />}
      </div>
    </main>
  )
}
