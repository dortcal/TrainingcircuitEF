/** Antes de empezar: qué se va a hacer, qué hay que comprobar y cómo se avisan los cambios. */
import { useEffect, useState } from 'react'
import { gruposDe, materialTotal, tiempos } from '../../dominio/circuitos/calculo'
import { nombreDe } from '../../dominio/circuitos/textos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { MAT } from '../../dominio/materiales'
import { lista, minutos, plural } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { hayVoz } from '../../nucleo/sonido'
import { Segmento } from '../controles'
import { Icono } from '../iconos'
import type { Avisa } from './usaReloj'

export function Listos({ c, avisa, alAvisar, pendiente, alEmpezar }: {
  c: Circuito
  avisa: Avisa
  alAvisar: (a: Avisa) => void
  /** Minutos que quedaban en la sesión que se dejó a medias. */
  pendiente: number | null
  alEmpezar: (retoma: boolean) => void
}) {
  const [voz, setVoz] = useState(avisa === 'voz')
  useEffect(() => { void hayVoz().then((v) => { setVoz(v); if (!v && avisa === 'voz') alAvisar('silbato') }) }, [])
  const grupos = gruposDe(c)
  const material = materialTotal(c).filter((m) => !m.opcional)
  const porGrupo = grupos && Math.ceil(c.participantes / grupos)
  const comprobar = [
    material.length ? `Material en su sitio: ${lista(material.map((m) => `${m.n} ${(m.n === 1 ? MAT[m.id].nombre : MAT[m.id].plural).toLowerCase()}`))}.` : 'Mochilas y chaquetas, fuera de la zona de trabajo.',
    'Suelo seco, sin objetos sueltos y con espacio entre estaciones.',
    'Quien tenga molestias o necesite una adaptación, que lo diga ahora.',
  ]
  return (
    <section className="listos">
      <h1>{nombreDe(c)}</h1>
      <p>{plural(c.estaciones.length, 'estación', 'estaciones')}{c.rondas > 1 && `, ${c.rondas} rondas`}, {minutos(tiempos(c).total)} en total. {grupos ? `${plural(grupos, 'grupo')} de ${porGrupo === 1 ? 'una persona' : `${porGrupo} personas`}${c.participantes % grupos ? ' como máximo' : ''}: cada uno empieza donde está su letrero.` : 'Toda la clase hace el mismo ejercicio a la vez.'}</p>
      <div className="listos-botones">
        <button type="button" className="boton boton-principal listos-empezar" onClick={() => alEmpezar(pendiente !== null)}><Icono nombre="silbato" tamano={30} />{pendiente !== null ? 'Seguir donde estaba' : 'Empezar'}</button>
        {pendiente !== null && <button type="button" className="boton boton-linea" onClick={() => alEmpezar(false)}><Icono nombre="repetir" />Desde el principio</button>}
        <a className="boton boton-linea" href={a('sesion', c.id, 'explica')}><Icono nombre="presenta" />Explicar las estaciones</a>
      </div>
      {pendiente !== null && <p className="listos-nota">Quedaban {plural(pendiente, 'minuto')} de la sesión que dejaron a medias.</p>}
      <h2>Compruébenlo antes</h2>
      <ul className="listos-lista">
        {comprobar.map((x) => <li key={x}><label><input type="checkbox" /><Icono nombre="hecho" tamano={22} /><span>{x}</span></label></li>)}
      </ul>
      <h2>Cómo avisar de los cambios</h2>
      <Segmento etiqueta="Avisos" valor={avisa} alCambiar={alAvisar} opciones={[{ id: 'silbato', nombre: 'Silbato' }, ...(voz ? [{ id: 'voz' as const, nombre: 'Silbato y voz' }] : []), { id: 'nada', nombre: 'Sin sonido' }]} />
    </section>
  )
}
