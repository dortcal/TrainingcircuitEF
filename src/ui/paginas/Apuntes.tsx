/** Apuntes por cursos: la teoría de los circuitos para estudiar en pantalla o en papel. */
import '../../estilos/apuntes.css'
import { type CSSProperties, useEffect, useState } from 'react'
import type { PropsPagina } from '../../App'
import { CAP } from '../../dominio/capacidades'
import { EJ } from '../../dominio/ejercicios'
import { MUS, type MusculoId } from '../../dominio/musculos'
import { type Bloque, CURSO, type Curso, CURSOS, formatosDe, nombres, type Pareja, porZonas, relacion, type Ritmo, type Tema } from '../../dominio/teoria'
import { CARAS, dosTonos, imagenDe, PROPORCION, rotulos } from '../../dominio/teoria/lamina'
import { lista, plural } from '../../nucleo/formato'
import { movimientoReducido } from '../../nucleo/medios'
import { a, regresa } from '../../nucleo/ruta'
import { descarga } from '../../persistencia/compartir'
import { avisa } from '../controles'
import { cartel, Figura } from '../Figura'
import { Icono } from '../iconos'
import { Pie } from '../marco'
import { Visor } from '../Visor'

export default function Apuntes({ ruta }: PropsPagina) {
  const curso = CURSO.get(ruta.partes[0] ?? '')
  const tema = ruta.partes[1]
  useEffect(() => {
    if (tema) document.getElementById(`tema-${tema}`)?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth' })
    else scrollTo(0, 0)
  }, [curso, tema])
  return curso ? <Detalle key={curso.id} c={curso} tema={tema} /> : <Indice />
}

/** Una grada por curso: cada una sube sobre la anterior porque amplía lo que ya se sabía. */
function Indice() {
  return (
    <div className="gradas">
      <header>
        <h1>Apuntes por cursos</h1>
        <p>Lo que hay que saber para entender un circuito. Elige tu curso, estudia en pantalla o descarga el PDF.</p>
      </header>
      <ol>
        {CURSOS.map((c, i) => (
          <li key={c.id} style={{ '--n': i } as CSSProperties}>
            <a href={a('apuntes', c.id)} aria-label={`${c.nombre}, ${plural(c.temas.length, 'tema')}`}>
              <b className="cifra">{c.numero}</b>
              <strong>{c.id.startsWith('primaria') ? 'Primaria' : 'ESO'}</strong>
              <span>{plural(c.temas.length, 'tema')}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Detalle({ c, tema }: { c: Curso; tema?: string }) {
  const [hecho, setHecho] = useState<number | null>(null)
  const pdf = async () => {
    setHecho(0)
    try {
      const { creaApuntes } = await import('../../pdf/apuntes')
      descarga(await creaApuntes(c, setHecho), `apuntes-${c.id}.pdf`)
      avisa('Apuntes descargados.')
    } catch (e) {
      console.error(e)
      avisa('No se ha podido crear el PDF en este navegador. Prueba con Chrome, Edge, Firefox o Safari actualizados.')
    }
    setHecho(null)
  }
  const n = CURSOS.indexOf(c)
  const [antes, despues] = [CURSOS[n - 1], CURSOS[n + 1]]
  return (
    <div className="apuntes">
      <header className="apuntes-cabecera">
        <a className="enlace" href={a('apuntes')} onClick={regresa(a('apuntes'))}>Todos los cursos</a>
        <h1>{c.nombre}</h1>
        <p>{c.entrada}</p>
        <button type="button" className="boton boton-principal boton-pdf" onClick={pdf} disabled={hecho !== null}>
          <Icono nombre="documento" /><span>{hecho === null ? 'Descargar en PDF' : `Preparando ${Math.round(hecho * 100)} %`}</span>
        </button>
      </header>
      <div className="apuntes-cuerpo">
        <nav aria-label="Temas">
          <ol>{c.temas.map((t, i) => <li key={t.id}><a href={a('apuntes', c.id, t.id)} aria-current={t.id === tema ? 'location' : undefined}><i className="cifra">{i + 1}</i>{t.titulo}</a></li>)}</ol>
        </nav>
        <div className="apuntes-temas">{c.temas.map((t, i) => <UnTema key={t.id} t={t} n={i + 1} />)}</div>
      </div>
      <nav className="apuntes-vecinos" aria-label="Otros cursos">
        {antes ? <a href={a('apuntes', antes.id)}><Icono nombre="izquierda" /><span><small>Más sencillo</small>{antes.nombre}</span></a> : <span />}
        {despues && <a href={a('apuntes', despues.id)}><span><small>Para saber más</small>{despues.nombre}</span><Icono nombre="derecha" /></a>}
      </nav>
      <Pie />
    </div>
  )
}

const UnTema = ({ t, n }: { t: Tema; n: number }) => (
  <section id={`tema-${t.id}`} aria-labelledby={`titulo-${t.id}`} className="tema">
    <h2 id={`titulo-${t.id}`}><i className="cifra">{n}</i>{t.titulo}</h2>
    <p className="tema-idea">{t.idea}</p>
    {t.bloques.map((b, i) => <UnBloque key={i} b={b} />)}
    <div className="repaso">
      <h3>Repasa</h3>
      <p className="menor suave">Contesta primero de memoria y después comprueba.</p>
      {t.repaso.map((r) => <details key={r.pregunta}><summary>{r.pregunta}<Icono nombre="abajo" /></summary><p>{r.respuesta}</p></details>)}
    </div>
  </section>
)

function UnBloque({ b }: { b: Bloque }) {
  switch (b.tipo) {
    case 'texto': return <p>{b.texto}</p>
    case 'ojo': return <p className="ojo"><Icono nombre="idea" /><span>{b.texto}</span></p>
    case 'lista': {
      const L = b.pasos ? 'ol' : 'ul'
      return <div>{b.titulo && <h3>{b.titulo}</h3>}<L className={b.pasos ? 'tema-pasos' : 'tema-lista'}>{b.items.map((x) => <li key={x}><span>{x}</span></li>)}</L></div>
    }
    case 'terminos': return (
      <div>
        {b.titulo && <h3>{b.titulo}</h3>}
        <dl className="terminos">{b.items.map((x) => <div key={x.termino} style={x.capacidad && { '--c': CAP[x.capacidad].pintura } as CSSProperties}><dt>{x.termino}</dt><dd>{x.texto}</dd></div>)}</dl>
      </div>
    )
    case 'tabla': return <Tabla titulo={b.titulo} columnas={b.columnas} filas={b.filas} />
    case 'ejercicios': return (
      <div>
        <h3>{b.titulo}</h3>
        <ul className="tema-figuras">{b.ids.map((id) => EJ.get(id)!).map((e) => <li key={e.id}><a href={a('ejercicio', e.id)}><Figura e={e} clave={`apuntes-${e.id}`} boton={false} /><b>{e.nombre}</b></a></li>)}</ul>
      </div>
    )
    case 'musculos': return <Musculos b={b} />
    case 'parejas': return <Parejas items={b.items} papeles={b.nombres} />
    case 'formatos': return <dl className="terminos">{formatosDe(b).map((f) => <div key={f.id}><dt>{f.nombre}</dt><dd>{f.texto}</dd></div>)}</dl>
    case 'ritmos': return <Ritmos items={b.items} />
  }
}

const Tabla = ({ titulo, columnas, filas }: { titulo: string; columnas: string[]; filas: string[][] }) => (
  <table className="tema-tabla">
    <caption>{titulo}</caption>
    <thead><tr>{columnas.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
    <tbody>{filas.map((f, i) => <tr key={i}>{f.map((x, k) => k ? <td key={k} data-columna={columnas[k]}>{x}</td> : <th key={k} scope="row">{x}</th>)}</tr>)}</tbody>
  </table>
)

/** Ancho entre alto de cada lámina, con los nombres incluidos. */
const LAMINA = 1.04
function Lamina({ ids, cara }: { ids: MusculoId[]; cara: (typeof CARAS)[number] }) {
  const l = rotulos(ids, cara.id, 0.105)
  const ancho = PROPORCION / LAMINA
  const x = (v: number) => (0.5 + (v - 0.5) * ancho) * 100
  return (
    <figure>
      <div className="lamina" style={{ aspectRatio: LAMINA }}>
        <img src={imagenDe(ids, cara.id)} alt="" loading="lazy" width={632} height={1292} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {l.map((r) => <polyline key={r.id} points={`${r.lado === 'izquierda' ? 23 : 77},${r.y * 100} ${x(r.punto[0])},${r.punto[1] * 100}`} />)}
        </svg>
        {l.map((r) => <i key={r.id} style={{ left: `${x(r.punto[0])}%`, top: `${r.punto[1] * 100}%` }} />)}
        <ul>{l.map((r) => <li key={r.id} className={r.lado} style={{ top: `${r.y * 100}%` }}><a href={a('anatomia', r.id)}>{MUS[r.id].corto}</a></li>)}</ul>
      </div>
      <figcaption>{cara.nombre}</figcaption>
    </figure>
  )
}
function Musculos({ b }: { b: Extract<Bloque, { tipo: 'musculos' }> }) {
  return (
    <div className="musculos">
      <div className="laminas">{CARAS.map((x) => <Lamina key={x.id} ids={b.ids} cara={x} />)}</div>
      <p className="menor suave">{dosTonos(b.ids) && 'Los dos colores solo sirven para separar cada músculo de su vecino. '}Toca un nombre para verlo en el modelo que gira.</p>
      {porZonas(b).map((z) => (
        <div key={z.nombre}>
          <h3>{z.nombre}</h3>
          <dl className="terminos">{z.musculos.map((m) => <div key={m.id}><dt>{m.nombre}</dt><dd>{m.donde} {m.funcion}</dd></div>)}</dl>
        </div>
      ))}
    </div>
  )
}

/** Un solo modelo enseña la pareja elegida: así se ve el papel de cada músculo mientras se mueve. */
function Parejas({ items, papeles: [tira, cede] }: { items: Pareja[]; papeles: [string, string] }) {
  const [k, setK] = useState(0)
  const p = items[k]
  const e = EJ.get(p.ejercicio)!
  return (
    <div className="parejas">
      <figure>
        <div>
          <img src={cartel(e.id)} alt="" width={512} height={512} />
          <Visor clip={e.id} ajustes={{ modo: 'laboratorio', margen: p.plano, musculos: true, papeles: { principales: p.agonistas, secundarios: [], estira: p.antagonistas } }} etiqueta={`${e.nombre}: ${tira.toLowerCase()}, ${lista(nombres(p.agonistas))}; ${cede.toLowerCase()}, ${lista(nombres(p.antagonistas))}`} />
        </div>
        <figcaption>
          <p className="es-agonista"><b>{tira}</b> {lista(nombres(p.agonistas))}</p>
          <p className="es-antagonista"><b>{cede}</b> {lista(nombres(p.antagonistas))}</p>
          <a className="enlace" href={a('ejercicio', e.id)}>{e.nombre}</a>
        </figcaption>
      </figure>
      <ul aria-label="Movimientos">
        {items.map((x, i) => (
          <li key={x.accion}>
            <button type="button" aria-pressed={i === k} onClick={() => setK(i)}>
              <b>{x.accion}</b>
              <span><i className="es-agonista" />{lista(nombres(x.agonistas))}</span>
              <span><i className="es-antagonista" />{lista(nombres(x.antagonistas))}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Todas las barras comparten escala: se ve de un vistazo cuánto se trabaja y cuánto se descansa. */
function Ritmos({ items }: { items: Ritmo[] }) {
  const max = Math.max(...items.map((r) => r.trabajo + r.descanso))
  return (
    <div className="ritmos">
      <h3>Relación entre trabajo y descanso</h3>
      <ul>
        {items.map((r) => (
          <li key={r.nombre} style={{ '--c': CAP[r.capacidad].pintura } as CSSProperties}>
            <p><b>{r.nombre}</b>{relacion(r.trabajo, r.descanso) && <span className="cifra">{relacion(r.trabajo, r.descanso)}</span>}</p>
            <div className="ritmo" style={{ width: `${((r.trabajo + r.descanso) / max) * 100}%` }}>
              <i style={{ flex: r.trabajo }} /><i style={{ flex: r.descanso }} />
            </div>
            <p>{r.trabajo} s de trabajo y {r.descanso} s de descanso. {r.texto}</p>
          </li>
        ))}
      </ul>
      <p className="menor suave">Son ejemplos para clase. La parte de color es el trabajo y la clara, el descanso.</p>
    </div>
  )
}
