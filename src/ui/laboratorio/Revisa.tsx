/** Análisis razonado: qué se trabaja, cómo se reparte el esfuerzo y qué decisiones quedan por justificar. No pone nota. */
import '../../estilos/revisa.css'
import { type CSSProperties, useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { type Accion, analiza, type Observacion, preguntasDefensa, TEMAS, type Tono } from '../../dominio/circuitos/analisis'
import { cargaMuscular, exigencia, repartoCapacidades, repartoZonas, tiempos, ZONAS, type Zona } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { MUS } from '../../dominio/musculos'
import { deshace, edita } from '../../estado/circuitos'
import { duracion, minutos, porcentaje } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { avisa } from '../controles'
import { Icono, type NombreIcono } from '../iconos'
import { Curva } from './Curva'
import { MapaCarga } from './MapaCarga'
import { SinEstaciones } from './SinEstaciones'

const ICONO: Record<Tono, NombreIcono> = { seguridad: 'seguridad', revisa: 'aviso', idea: 'idea', bien: 'hecho' }
const NIVEL = ['', 'Suave', 'Media', 'Alta']
const TECNICA = ['', 'Sencilla', 'Media', 'Exigente']

export default function Revisa({ c }: { c: Circuito }) {
  if (!c.estaciones.length) return <SinEstaciones id={c.id} titulo="Todavía no hay nada que revisar">Cuando el circuito tenga estaciones, aquí verán qué capacidades y qué músculos trabaja, y si el orden y los descansos tienen sentido.</SinEstaciones>
  const todas = analiza(c)
  const decidida = (o: Observacion) => o.tono !== 'bien' && !!c.razones[o.id]?.trim()
  const grupos: [string, Observacion[]][] = [
    ['Antes de seguir', todas.filter((o) => (o.tono === 'seguridad' || o.tono === 'revisa') && !decidida(o))],
    ['Ideas para mejorarlo', todas.filter((o) => o.tono === 'idea' && !decidida(o))],
    ['Decisiones del equipo', todas.filter(decidida)],
    ['Lo que ya funciona', todas.filter((o) => o.tono === 'bien')],
  ]
  const t = tiempos(c)
  const nivel = exigencia(c)
  const capacidades = repartoCapacidades(c)
  const musculos = cargaMuscular(c).filter((m) => m.carga > 0).slice(0, 8)
  const zonas = repartoZonas(c)
  const numeros = (ids: string[]) => ids.map((id) => c.estaciones.findIndex((s) => s.id === id) + 1)
  const pendientes = grupos[0][1].length

  return (
    <div className="revisa">
      <header>
        <h1>{pendientes ? 'Hay algo que decidir' : 'El circuito tiene sentido'}</h1>
        <p>Esto no es una nota: son datos y razones para que el equipo decida. Cambien lo que quieran y, si prefieren dejarlo igual, expliquen por qué.</p>
        <dl>
          <div className={t.total > c.disponible * 60 ? 'revisa-pasa' : undefined}><dt>Sesión completa</dt><dd className="cifra">{minutos(t.total)}</dd><dd>de {c.disponible} disponibles</dd></div>
          <div><dt>Cada persona trabaja</dt><dd className="cifra">{duracion(t.trabajo)}</dd><dd>y descansa {duracion(t.pausa)}</dd></div>
          <div><dt>Intensidad</dt><dd className="cifra">{NIVEL[nivel.esfuerzo]}</dd><dd>para corazón y pulmones</dd></div>
          <div><dt>Técnica</dt><dd className="cifra">{TECNICA[nivel.tecnica]}</dd><dd>de media</dd></div>
        </dl>
      </header>

      <div className="revisa-cuerpo">
        <section className="revisa-notas" aria-label="Observaciones">
          {grupos.filter(([, l]) => l.length).map(([titulo, l]) => (
            <div key={titulo}>
              <h2>{titulo}</h2>
              <ul>{l.map((o) => <Nota key={o.id} c={c} o={o} numeros={numeros(o.estaciones)} />)}</ul>
            </div>
          ))}
        </section>
        <section className="revisa-musculos">
          <h2>Músculos que más trabajan</h2>
          <MapaCarga c={c} />
          <ul className="barras barras-carga">
            {musculos.map((m) => (
              <li key={m.id}>
                <a href={a('anatomia', m.id)}>{MUS[m.id].nombre}</a>
                <i style={{ '--v': m.carga } as CSSProperties} />
                <small>{m.principal.length ? `Trabaja mucho en ${estaciones(numeros(m.principal))}` : `Solo ayuda, en ${estaciones(numeros(m.secundario))}`}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h2>Cómo sube y baja el esfuerzo</h2>
        <p>Estimación para pensar, no una medición: cada persona responde a su manera. Los números son las estaciones.</p>
        <Curva c={c} />
      </section>

      <div className="revisa-reparto">
        <section>
          <h2>Reparto de capacidades</h2>
          <ul className="barras">
            {capacidades.map((x) => (
              <li key={x.id} style={{ '--c': CAP[x.id].tinta } as CSSProperties}>
                <a href={a('capacidades', x.id)}>{CAP[x.id].nombre}{c.capacidades.includes(x.id) && <em>Objetivo</em>}</a>
                <i style={{ '--v': x.parte } as CSSProperties} /><b className="cifra">{porcentaje(x.parte)}</b>
                <small>{x.principales.length ? `Capacidad principal en ${estaciones(numeros(x.principales))}` : `De paso, en ${estaciones(numeros(x.tambien))}`}</small>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Reparto por zonas del cuerpo</h2>
          <ul className="barras">
            {(Object.keys(ZONAS) as Zona[]).map((z) => (
              <li key={z} style={{ '--c': 'var(--pista)' } as CSSProperties}><span>{ZONAS[z]}</span><i style={{ '--v': zonas[z] } as CSSProperties} /><b className="cifra">{porcentaje(zonas[z])}</b></li>
            ))}
          </ul>
          <h2 className="revisa-preguntas">Preguntas que les pueden hacer</h2>
          <ul className="revisa-lista">{preguntasDefensa(c).map((p) => <li key={p}>{p}</li>)}</ul>
          <a className="boton boton-principal" href={a('laboratorio', c.id, 'presenta')}>Preparar la presentación<Icono nombre="derecha" tamano={20} /></a>
        </section>
      </div>
    </div>
  )
}

const estaciones = (n: number[]) => (n.length === 1 ? `la estación ${n[0]}` : `las estaciones ${n.slice(0, -1).join(', ')} y ${n.at(-1)}`)

function Nota({ c, o, numeros }: { c: Circuito; o: Observacion; numeros: number[] }) {
  const razon = c.razones[o.id] ?? ''
  const [texto, setTexto] = useState<string | null>(null)
  const aplica = (x: Accion) => {
    edita(c.id, x.aplica)
    avisa(`Hecho: ${x.texto.charAt(0).toLowerCase()}${x.texto.slice(1)}.`, { texto: 'Deshacer', haz: () => deshace(c.id) })
  }
  const guarda = (r: string) => {
    edita(c.id, (x) => {
      const { [o.id]: _, ...resto } = x.razones
      return { ...x, razones: r.trim() ? { ...resto, [o.id]: r.trim() } : resto }
    })
    setTexto(null)
  }
  return (
    <li className={`nota nota-${o.tono}`}>
      <Icono nombre={razon ? 'hecho' : ICONO[o.tono]} tamano={26} />
      <div>
        <h3>{o.titulo}</h3>
        <small>{TEMAS[o.tema]}{numeros.length > 0 && numeros.length < c.estaciones.length && <>, {estaciones(numeros)}</>}</small>
        <p>{o.porque}</p>
        {o.pregunta && !razon && <p className="nota-pregunta">{o.pregunta}</p>}
        {razon && texto === null && <blockquote>{razon}</blockquote>}
        {texto !== null && (
          <form onSubmit={(e) => { e.preventDefault(); guarda(texto) }}>
            <label className="campo"><span>Lo mantenemos porque…</span><textarea className="entrada" autoFocus value={texto} maxLength={300} onChange={(e) => setTexto(e.target.value)} /></label>
            <button className="boton boton-principal boton-pequeno" disabled={!texto.trim()}>Guardar la razón</button>
            <button type="button" className="boton boton-linea boton-pequeno" onClick={() => setTexto(null)}>Cancelar</button>
          </form>
        )}
        {o.tono !== 'bien' && texto === null && (
          <div className="nota-acciones">
            {!razon && o.acciones.map((x) => <button key={x.texto} type="button" className="boton boton-suave boton-pequeno" onClick={() => aplica(x)}>{x.texto}</button>)}
            <button type="button" className="enlace" onClick={() => setTexto(razon)}>{razon ? 'Cambiar la razón' : 'Lo dejamos así, y explicamos por qué'}</button>
            {razon && <button type="button" className="enlace" onClick={() => guarda('')}>Volver a revisarlo</button>}
          </div>
        )}
      </div>
    </li>
  )
}
