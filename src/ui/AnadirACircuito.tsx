/** Lleva un ejercicio de la biblioteca a un circuito guardado o a uno nuevo. */
import '../estilos/anadir.css'
import { useState } from 'react'
import { anade, LIMITES } from '../dominio/circuitos/operaciones'
import type { Ejercicio } from '../dominio/ejercicios'
import { crea, deshace, edita, useCircuitos } from '../estado/circuitos'
import { hace, plural } from '../nucleo/formato'
import { a, ve } from '../nucleo/ruta'
import { avisa, Dialogo } from './controles'
import { Icono } from './iconos'

export function AnadirACircuito({ e }: { e: Ejercicio }) {
  const [abierto, setAbierto] = useState(false)
  const { lista } = useCircuitos()
  const nuevo = () => {
    const c = crea({ capacidades: [e.capacidad] })
    edita(c.id, (x) => anade(x, e.id))
    ve(a('laboratorio', c.id))
  }
  const lleva = (id: string, nombre: string) => {
    edita(id, (c) => anade(c, e.id))
    setAbierto(false)
    avisa(`${e.nombre} se ha añadido a «${nombre}».`, { texto: 'Deshacer', haz: () => deshace(id) })
  }
  return (
    <>
      <button type="button" className="boton boton-principal" onClick={() => (lista.length ? setAbierto(true) : nuevo())}><Icono nombre="crear" tamano={22} />Añadir a un circuito</button>
      <Dialogo abierto={abierto} alCerrar={() => setAbierto(false)} titulo="¿A qué circuito lo añades?">
        <ul className="elige-circuito">
          <li><button type="button" onClick={nuevo}><i><Icono nombre="crear" /></i><span><b>Circuito nuevo</b>Empieza con {e.nombre.toLowerCase()} como primera estación</span></button></li>
          {lista.map((c) => {
            const lleno = c.estaciones.length >= LIMITES.estaciones[1]
            return (
              <li key={c.id}>
                <button type="button" disabled={lleno} onClick={() => lleva(c.id, c.nombre || 'Circuito sin nombre')}>
                  <i className="cifra">{c.estaciones.length}</i>
                  <span><b>{c.nombre || 'Circuito sin nombre'}</b>{lleno ? 'Ya tiene el máximo de estaciones' : `${plural(c.estaciones.length, 'estación', 'estaciones')}, cambiado ${hace(c.modificado)}`}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Dialogo>
    </>
  )
}
