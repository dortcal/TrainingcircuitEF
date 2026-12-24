import { useRef, useState } from 'react'
import { califica, cuantasPreguntas, elige, nuevoExamen } from '../../dominio/examenes/examen'
import type { Examen } from '../../dominio/examenes/tipos'
import { type Curso, CURSOS } from '../../dominio/teoria'
import { bancoDe, borra, codigos, guarda, MINUTOS_ABIERTA, recibe, sale, type Zona } from '../../estado/docente'
import { hace, plural } from '../../nucleo/formato'
import { a, ve } from '../../nucleo/ruta'
import { descarga } from '../../persistencia/compartir'
import { aCopia, deCopia } from '../../persistencia/examenes'
import { avisa, BotonIcono, Dialogo } from '../controles'
import { Icono } from '../iconos'
import { cursoDe, media, nota, tituloDe } from './textos'

const EXTENSION = '.tef-examenes.json'

export function Lista({ zona, falta }: { zona: Zona; falta: boolean }) {
  const [nuevo, setNuevo] = useState(false)
  const archivo = useRef<HTMLInputElement>(null)
  const crea = (c: Curso) => {
    const e = nuevoExamen(c.id, codigos())
    const temas = c.temas.map((t) => t.id)
    e.preguntas = elige(bancoDe(c.id), temas, c.id.startsWith('primaria') ? 10 : 20, Math.random)
    guarda(e)
    ve(a('docente', String(e.codigo)))
  }
  const copia = async () => {
    descarga(new Blob([await aCopia(zona.llave, zona.examenes)], { type: 'application/json' }), `examenes-${new Date().toISOString().slice(0, 10)}${EXTENSION}`)
    avisa('Copia guardada en la carpeta de descargas. Va cifrada con la llave de esta zona.')
  }
  const trae = async (f?: File) => {
    if (!f) return
    const l = await deCopia(zona.llave, await f.text().catch(() => ''))
    if (!l) return avisa(`Ese archivo no es una copia de esta zona. Busca uno que termine en ${EXTENSION}.`)
    const { entran, choques } = recibe(l)
    avisa(`${entran.length === 1 ? 'Se ha añadido o actualizado un examen.' : `Se han añadido o actualizado ${entran.length} exámenes.`}${choques.length ? ` ${choques.length} no, porque su código ya lo usa otro.` : ''}`)
  }
  return (
    <div className="pagina docente">
      <input ref={archivo} type="file" accept=".json,application/json" hidden onChange={(ev) => { void trae(ev.target.files?.[0]); ev.target.value = '' }} />
      <header className="docente-cabecera">
        <h1>Exámenes</h1>
        <button type="button" className="boton boton-suave boton-pequeno" onClick={sale}><Icono nombre="candado" tamano={20} />Cerrar la zona</button>
      </header>
      {falta && <p className="docente-aviso"><Icono nombre="aviso" />Ese examen no está en este dispositivo. Tráelo con el código QR de su plantilla o con una copia.</p>}
      {!zona.permanente && <p className="docente-aviso"><Icono nombre="aviso" />Este navegador no deja guardar datos: al cerrar la página se perderán los exámenes. Guarda una copia antes de salir.</p>}
      {zona.fallo && <p className="docente-aviso"><Icono nombre="aviso" />No se ha podido guardar el último cambio en este dispositivo. Guarda una copia por si acaso.</p>}
      <div className="docente-botones">
        <button type="button" className="boton boton-principal" onClick={() => setNuevo(true)}><Icono nombre="crear" />Nuevo examen</button>
        <a className="boton boton-linea" href={a('docente', 'camara')}><Icono nombre="camara" />Corregir con la cámara</a>
      </div>
      {zona.examenes.length ? <ul className="examenes">{zona.examenes.map((e) => <Fila key={e.codigo} e={e} />)}</ul> : (
        <ol className="docente-pasos">
          <li><b>Elige el curso.</b> Las preguntas salen solas, repartidas entre los temas de sus apuntes. Puedes cambiar cualquiera o escribir las tuyas.</li>
          <li><b>Imprime.</b> El examen en dos modelos, las hojas de respuestas y tu plantilla de corrección.</li>
          <li><b>Corrige con la cámara.</b> Pasa las hojas una a una: la nota aparece encima y se guarda con el número de lista.</li>
        </ol>
      )}
      <section className="docente-copia" aria-labelledby="copia">
        <h2 id="copia">Copia de seguridad</h2>
        <p>Los exámenes y las notas se guardan cifrados en este navegador y no se envían a ningún sitio. Algunos navegadores, sobre todo Safari, borran los datos de las webs que llevan días sin abrirse: guarda una copia después de corregir. También sirve para juntar lo corregido en el móvil con lo del ordenador.</p>
        <div className="docente-botones">
          <button type="button" className="boton boton-linea" onClick={copia} disabled={!zona.examenes.length}><Icono nombre="descargar" />Guardar una copia</button>
          <button type="button" className="boton boton-linea" onClick={() => archivo.current?.click()}><Icono nombre="subir" />Abrir una copia</button>
        </div>
        <p className="menor suave">La zona se cierra sola tras {MINUTOS_ABIERTA} minutos sin uso.</p>
      </section>
      <Dialogo abierto={nuevo} alCerrar={() => setNuevo(false)} titulo="¿Para qué curso?">
        <ul className="cursos">
          {CURSOS.map((c) => (
            <li key={c.id}><button type="button" onClick={() => crea(c)}><b className="cifra">{c.numero}</b><span><strong>{c.id.startsWith('primaria') ? 'Primaria' : 'ESO'}</strong>{plural(bancoDe(c.id).length, 'pregunta')}</span></button></li>
          ))}
        </ul>
      </Dialogo>
    </div>
  )
}

function Fila({ e }: { e: Examen }) {
  const notas = e.resultados.map((r) => califica(e, r)?.nota).filter((n) => n !== undefined)
  const quita = () => {
    borra(e.codigo)
    avisa(`«${tituloDe(e)}» se ha borrado${notas.length ? ` con ${plural(notas.length, 'hoja corregida', 'hojas corregidas')}` : ''}.`, { texto: 'Recuperar', haz: () => guarda(e) })
  }
  return (
    <li>
      <a href={a('docente', String(e.codigo), ...(e.claves || notas.length ? ['resultados'] : []))}>
        <b>{tituloDe(e)}</b>
        <span>{[e.titulo.trim() && cursoDe(e), e.grupo.trim() && `grupo ${e.grupo.trim()}`, plural(cuantasPreguntas(e), 'pregunta'), hace(e.cambiado)].filter(Boolean).join(' · ')}</span>
      </a>
      <p>{notas.length
        ? <><b className="cifra">{nota(media(notas))}</b> de media, {plural(notas.length, 'hoja')}</>
        : e.montaje || e.claves ? 'Sin hojas corregidas' : 'En preparación'}</p>
      <BotonIcono icono="borrar" texto={`Borrar ${tituloDe(e)}`} onClick={quita} />
    </li>
  )
}
