/** Un examen: sus preguntas, los papeles que hay que imprimir y las notas. */
import type { Examen } from '../../dominio/examenes/tipos'
import { cambia } from '../../estado/docente'
import { plural } from '../../nucleo/formato'
import { a, ve } from '../../nucleo/ruta'
import { clase } from '../controles'
import { Icono } from '../iconos'
import { Imprimir } from './Imprimir'
import { Preguntas } from './Preguntas'
import { Resultados } from './Resultados'
import { cursoDe, preguntasDe, tituloDe } from './textos'

const APARTADOS = [
  { id: 'preguntas', nombre: 'Preguntas', vista: Preguntas },
  { id: 'imprimir', nombre: 'Imprimir', vista: Imprimir },
  { id: 'resultados', nombre: 'Resultados', vista: Resultados },
] as const

export function FichaExamen({ e, apartado }: { e: Examen; apartado?: string }) {
  // de un examen aprendido con la cámara solo se conocen las respuestas: ni preguntas ni papeles
  const l = APARTADOS.filter((x) => !e.claves || x.id === 'resultados')
  const actual = l.find((x) => x.id === apartado) ?? l[0]
  const Vista = actual.vista
  return (
    <div className="pagina docente">
      <header className="ficha-cabecera">
        <label className="solo-lector" htmlFor="titulo">Título del examen</label>
        <input id="titulo" value={e.titulo} placeholder={tituloDe({ ...e, titulo: '' })} maxLength={60} autoComplete="off" onChange={(ev) => cambia(e.codigo, (x) => ({ ...x, titulo: ev.target.value }))} />
        <p>{[cursoDe(e), e.grupo.trim() && `grupo ${e.grupo.trim()}`, plural(preguntasDe(e), 'pregunta')].filter(Boolean).join(' · ')}</p>
      </header>
      <div className="ficha-barra">
        {l.length > 1 && (
          <nav aria-label="Apartados del examen">
            {l.map((x) => {
              const destino = a('docente', String(e.codigo), x.id)
              return (
                <a key={x.id} href={destino} aria-current={x === actual ? 'page' : undefined} onClick={(ev) => { ev.preventDefault(); ve(destino, { reemplaza: true }) }}>
                  {x.nombre}{x.id === 'resultados' && e.resultados.length > 0 && <small>{e.resultados.length}</small>}
                </a>
              )
            })}
          </nav>
        )}
        <a className={clase('boton boton-pequeno', actual.id === 'resultados' && !e.resultados.length ? 'boton-principal' : 'boton-linea')} href={a('docente', 'camara')}><Icono nombre="camara" tamano={20} />Corregir</a>
      </div>
      <Vista e={e} />
    </div>
  )
}
