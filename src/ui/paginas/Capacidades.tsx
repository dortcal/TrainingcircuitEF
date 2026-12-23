import '../../estilos/capacidades.css'
import { type CSSProperties, useState } from 'react'
import type { PropsPagina } from '../../App'
import { CAP, type Capacidad, CAPACIDADES, type CapacidadId, conArticulo } from '../../dominio/capacidades'
import { EJ, EJERCICIOS } from '../../dominio/ejercicios'
import { plural } from '../../nucleo/formato'
import { a, regresa } from '../../nucleo/ruta'
import { cartel, Figura } from '../Figura'
import { Icono } from '../iconos'
import { Pie } from '../marco'
import { Visor } from '../Visor'

/** Ejercicio que representa a cada capacidad. */
const MUESTRA: Record<CapacidadId, string> = {
  velocidad: 'salida-aceleracion', resistencia: 'comba-basica', fuerza: 'sentadilla-balon', flexibilidad: 'flexion-lateral-peto',
  movilidad: 'zancada-giro', coordinacion: 'bote-alterno', agilidad: 'vallas-rodilla-alta', equilibrio: 'avion',
}
const color = (c: Capacidad) => ({ '--c': c.pintura, '--t': c.tinta }) as CSSProperties
const deCapacidad = (id: CapacidadId) => EJERCICIOS.filter((e) => e.capacidad === id || e.tambien.includes(id))

export default function Capacidades({ ruta }: PropsPagina) {
  const id = ruta.partes[0] ?? ''
  return Object.hasOwn(CAP, id) ? <Detalle key={id} c={CAP[id as CapacidadId]} /> : <Indice />
}

/** Ocho capacidades, ocho calles, como en una pista de atletismo. */
function Indice() {
  const [activa, setActiva] = useState<CapacidadId>('velocidad')
  return (
    <div className="atletismo">
      <header>
        <h1>Capacidades físicas</h1>
        <p>Lo que tu cuerpo es capaz de hacer. Elige una calle.</p>
      </header>
      <ol style={color(CAP[activa])}>
        {CAPACIDADES.map((c, i) => (
          <li key={c.id}>
            <a href={a('capacidades', c.id)} style={color(c)} className={c.id === activa ? 'calle-activa' : undefined} onPointerEnter={() => setActiva(c.id)} onFocus={() => setActiva(c.id)}>
              <i className="cifra" aria-hidden>{i + 1}</i>
              <b>{c.nombre}</b>
              <span>{c.pregunta}</span>
              <img src={cartel(MUESTRA[c.id])} alt="" loading="lazy" />
            </a>
          </li>
        ))}
        <li className="atletismo-figura" aria-hidden><Visor clip={MUESTRA[activa]} ajustes={{ modo: 'aire', margen: 1.12 }} /></li>
      </ol>
    </div>
  )
}

function Detalle({ c }: { c: Capacidad }) {
  const n = CAPACIDADES.indexOf(c)
  const antes = CAPACIDADES[(n + 7) % 8]
  const despues = CAPACIDADES[(n + 1) % 8]
  const muestra = EJ.get(MUESTRA[c.id])!
  return (
    <div className="capacidad-pagina" style={color(c)}>
      <header className="capacidad-cabecera">
        <div>
          <a className="capacidad-calle" href={a('capacidades')} onClick={regresa(a('capacidades'))}><i className="cifra">{n + 1}</i>Todas las capacidades</a>
          <h1 className="rotulo-xl">{c.nombre}</h1>
          <p className="capacidad-pregunta">{c.pregunta}</p>
          <p>{c.definicion}</p>
          <div className="capacidad-acciones">
            <a className="boton boton-principal" href={`${a('laboratorio', 'nuevo')}?capacidades=${c.id}`}><Icono nombre="crear" tamano={22} />Crear un circuito</a>
            <a className="boton boton-linea" href={`${a('biblioteca')}?capacidad=${c.id}`}>Ver {plural(deCapacidad(c.id).length, 'ejercicio')}</a>
          </div>
        </div>
        <a className="capacidad-figura" href={a('ejercicio', muestra.id)} aria-label={`Abrir la ficha de ${muestra.nombre}`}><Visor clip={muestra.id} ajustes={{ modo: 'aire', margen: 1.1 }} /></a>
      </header>

      <div className="capacidad-cuerpo">
        <section>
          <h2>Qué pasa en tu cuerpo</h2>
          <ul className="capacidad-lista">{c.cuerpo.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section>
          <h2>Cómo se nota</h2>
          <p className="capacidad-senal">{c.senales}</p>
          <h3>Dónde aparece</h3>
          <ul className="capacidad-donde">{c.dondeAparece.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section>
          <h2>Cómo se practica en clase</h2>
          <ul className="capacidad-lista">{c.practica.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="menor suave">Es una orientación para grupos de clase, no un plan de entrenamiento para una persona concreta.</p>
        </section>
        <section className="mito">
          <h2>¿Verdad o mito?</h2>
          <p><b>Se dice:</b> «{c.mito.dicen}»</p>
          <p>{c.mito.realidad}</p>
        </section>
      </div>

      <div className="capacidad-tipos">
        <h2>Tipos y ejercicios para probarlos</h2>
        {c.sub.map((s) => {
          const l = EJERCICIOS.filter((e) => e.sub.includes(s.id)).sort((x, y) => Number(y.capacidad === c.id) - Number(x.capacidad === c.id) || x.nivel - y.nivel)
          return (
            <section key={s.id} className="tipo">
              <div>
                <h3>{s.nombre}</h3>
                <p>{s.texto}</p>
                {l.length > 4 && <a className="enlace" href={`${a('biblioteca')}?capacidad=${c.id}&sub=${s.id}`}>Ver los {l.length}</a>}
              </div>
              <ul>{l.slice(0, 8).map((e) => <li key={e.id}><a href={a('ejercicio', e.id)}><Figura e={e} clave={`${s.id}-${e.id}`} boton={false} /><b>{e.nombre}</b></a></li>)}</ul>
            </section>
          )
        })}
      </div>

      <nav className="capacidad-vecinas" aria-label="Otras capacidades">
        <a href={a('capacidades', antes.id)} style={color(antes)}><Icono nombre="izquierda" />{antes.nombre}</a>
        <a href={a('capacidades', despues.id)} style={color(despues)} aria-label={`Siguiente: ${conArticulo(despues.id)}`}>{despues.nombre}<Icono nombre="derecha" /></a>
      </nav>
      <Pie />
    </div>
  )
}
