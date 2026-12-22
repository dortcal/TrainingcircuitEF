/** Ficha de un circuito: lo que se enseña a la clase. La usan la presentación, los ejemplos y los circuitos compartidos. */
import '../estilos/presenta.css'
import type { CSSProperties, ReactNode } from 'react'
import { CAP } from '../dominio/capacidades'
import { analiza } from '../dominio/circuitos/analisis'
import { cargaMuscular, ejercicioDe, exigencia, materialTotal, repartoCapacidades, tiempos } from '../dominio/circuitos/calculo'
import { FORMATO } from '../dominio/circuitos/formatos'
import { INTENSIDAD, medidaDe, nombreDe, personasDe, TECNICA } from '../dominio/circuitos/textos'
import type { Circuito } from '../dominio/circuitos/tipos'
import { ETAPA } from '../dominio/etapas'
import { MAT } from '../dominio/materiales'
import { MUS } from '../dominio/musculos'
import { lista, minutos, plural, porcentaje } from '../nucleo/formato'
import { a } from '../nucleo/ruta'
import { Escribe } from './Escribe'
import { cartel } from './Figura'
import { IconoMaterial } from './iconos'
import { PlanoMini } from './PlanoMini'

export function FichaCircuito({ c, editable, lema, antes, acciones, children }: {
  c: Circuito
  /** Con los textos corregibles en su sitio. Si no, la ficha solo se lee. */
  editable?: boolean
  /** Frase que resume para qué sirve, bajo el nombre. */
  lema?: string
  antes?: ReactNode
  acciones: ReactNode
  /** Apartados entre las estaciones y los datos de organización. */
  children?: ReactNode
}) {
  const t = tiempos(c)
  const f = FORMATO[c.formato]
  const nivel = exigencia(c)
  const trabajos = [...new Set(c.estaciones.map((s) => medidaDe(s).cifra))]
  const pausas = [...new Set(c.estaciones.map((s) => s.descanso))]
  const razones = analiza(c).filter((o) => c.razones[o.id]?.trim())
  const material = materialTotal(c)
  const reparto = repartoCapacidades(c).filter((x) => x.parte > 0.02)
  const musculos = cargaMuscular(c).filter((m) => m.carga >= 0.3 && m.principal.length).slice(0, 7).map((m) => MUS[m.id].nombre.toLowerCase())
  return (
    <div className="presenta">
      <header className="presenta-cartel sobre-azul">
        <div>
          {antes}
          {editable ? <Escribe c={c} campo="equipo" etiqueta="Equipo" ejemplo="Escriban el nombre del equipo" max={60} /> : c.equipo.trim() && <p>Equipo {c.equipo.trim()}</p>}
          <h1 className={c.nombre.trim().length > 26 ? 'presenta-largo' : undefined}>{nombreDe(c)}</h1>
          {lema && <p className="presenta-lema">{lema}</p>}
          {editable ? <Escribe c={c} campo="objetivo" etiqueta="Objetivo" ejemplo="¿Qué quieren conseguir con este circuito?" max={300} /> : c.objetivo.trim() && <p className="presenta-objetivo">{c.objetivo.trim()}</p>}
          <div className="presenta-acciones">{acciones}</div>
        </div>
        <dl>
          <div><dt>Sesión completa</dt><dd className="cifra">{minutos(t.total)}</dd></div>
          <div><dt>{c.rondas > 1 ? 'Estaciones y rondas' : 'Estaciones'}</dt><dd className="cifra">{c.estaciones.length}{c.rondas > 1 && ` × ${c.rondas}`}</dd></div>
          <div><dt>Trabajo</dt><dd className="cifra">{trabajos.length === 1 ? trabajos[0] : 'Variado'}</dd></div>
          <div><dt>Recuperación</dt><dd className="cifra">{pausas.length === 1 ? `${pausas[0]} s` : `${Math.min(...pausas)} a ${Math.max(...pausas)} s`}</dd></div>
        </dl>
      </header>

      <ol className="presenta-estaciones sobre-azul">
        {c.estaciones.map((s, i) => {
          const e = ejercicioDe(s)
          const m = medidaDe(s)
          return (
            <li key={s.id} style={{ '--c': CAP[e.capacidad].pintura } as CSSProperties}>
              <i className="cifra">{i + 1}</i>
              <img src={cartel(e.id)} alt="" width={512} height={512} loading="lazy" decoding="async" />
              <div><a href={a('ejercicio', e.id)}>{e.nombre}</a><p><b className="cifra">{m.cifra}</b> {m.nota}</p><small>{personasDe(s)}</small>{s.notas && <small>{s.notas}</small>}</div>
            </li>
          )
        })}
      </ol>

      {children}

      <div className="presenta-ficha">
        <section>
          <h2>Cómo se organiza</h2>
          <p><b>{f.nombre}.</b> {f.resumen}</p>
          <p>{ETAPA[c.etapa].nombre}. {plural(c.participantes, 'participante')}, {c.organizacion === 'rotacion' ? 'repartidos en grupos que rotan a la vez' : 'todos con el mismo ejercicio al mismo tiempo'}. {c.calentamiento ? `Calentamiento de ${c.calentamiento} minutos` : 'Sin calentamiento'} y {c.calma ? `vuelta a la calma de ${c.calma}` : 'sin vuelta a la calma'}.</p>
          <p>Intensidad {INTENSIDAD[nivel.esfuerzo]} y técnica {TECNICA[nivel.tecnica]}.</p>
          <Texto c={c} editable={editable} campo="instrucciones" etiqueta="Instrucciones para la clase" ejemplo="Cómo se cambia de estación, qué señal usan, qué hace quien espera…" />
          <Texto c={c} editable={editable} campo="observaciones" etiqueta="Observaciones" ejemplo="Lo que quieran recordar: adaptaciones, avisos, ideas para la próxima vez…" />
        </section>
        <section>
          <h2>Dónde va cada estación</h2>
          {editable
            ? <a className="presenta-plano" href={a('laboratorio', c.id, 'pista')} title="Cambiar el plano"><PlanoMini c={c} /></a>
            : <div className="presenta-plano"><PlanoMini c={c} /></div>}
          <h2>Material</h2>
          {material.length ? (
            <ul className="presenta-material">
              {material.map((m) => <li key={m.id}><IconoMaterial id={m.id} tamano={28} /><span><b className="cifra">{m.n}</b> {(m.n === 1 ? MAT[m.id].nombre : MAT[m.id].plural).toLowerCase()}{m.opcional && ' (opcional)'}</span></li>)}
            </ul>
          ) : <p>No hace falta material.</p>}
        </section>
        <section>
          <h2>Capacidades físicas</h2>
          <div className="presenta-capacidades" role="img" aria-label="Reparto del trabajo por capacidades">
            {reparto.map((x) => <i key={x.id} style={{ '--c': CAP[x.id].tinta, flexGrow: x.parte } as CSSProperties} />)}
          </div>
          <ul className="presenta-leyenda">
            {reparto.map((x) => <li key={x.id} style={{ '--c': CAP[x.id].tinta } as CSSProperties}><i />{CAP[x.id].nombre} <b className="cifra">{porcentaje(x.parte)}</b></li>)}
          </ul>
          <h2>Grupos musculares</h2>
          <p>Trabajan sobre todo {musculos.length ? lista(musculos) : 'varios grupos a la vez'}. Ningún músculo trabaja solo: el resto ayuda y estabiliza.</p>
          {razones.length > 0 && <><h2>Decisiones que defendemos</h2><ul className="presenta-razones">{razones.map((o) => <li key={o.id}><b>{o.titulo}.</b> {c.razones[o.id]}</li>)}</ul></>}
        </section>
      </div>
    </div>
  )
}

function Texto({ c, editable, campo, etiqueta, ejemplo }: { c: Circuito; editable?: boolean; campo: 'instrucciones' | 'observaciones'; etiqueta: string; ejemplo: string }) {
  if (editable) return <Escribe c={c} campo={campo} etiqueta={etiqueta} ejemplo={ejemplo} max={600} claro />
  return c[campo].trim() ? <><h2>{etiqueta}</h2><p className="presenta-texto">{c[campo].trim()}</p></> : null
}
