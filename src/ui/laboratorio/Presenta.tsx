/** Último paso del laboratorio: la ficha del circuito, lista para enseñarla, imprimirla, compartirla o llevarla a la pista. */
import { useState } from 'react'
import { nombreDe } from '../../dominio/circuitos/textos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { copia } from '../../estado/circuitos'
import { a, ve } from '../../nucleo/ruta'
import { BotonPdf } from '../BotonPdf'
import { Compartir } from '../Compartir'
import { avisa } from '../controles'
import { FichaCircuito } from '../FichaCircuito'
import { Icono } from '../iconos'
import { SinEstaciones } from './SinEstaciones'

export default function Presenta({ c }: { c: Circuito }) {
  const [comparte, setComparte] = useState(false)
  if (!c.estaciones.length) return <SinEstaciones id={c.id} titulo="Todavía no hay nada que presentar">La ficha para la clase, el PDF y el cronómetro aparecerán aquí en cuanto el circuito tenga estaciones.</SinEstaciones>
  const duplica = () => {
    const n = copia(c)
    ve(a('laboratorio', n.id))
    avisa(`Están en una copia: ${nombreDe(n)}.`)
  }
  return (
    <>
      <FichaCircuito
        c={c} editable
        acciones={<>
          <a className="boton boton-principal" href={a('sesion', c.id)}><Icono nombre="silbato" />Empezar la sesión</a>
          <BotonPdf c={c} />
          <BotonPdf c={c} tipo="carteles" />
          <button type="button" className="boton boton-linea" onClick={() => setComparte(true)}><Icono nombre="compartir" />Compartir</button>
          <button type="button" className="boton boton-linea" onClick={duplica}><Icono nombre="duplicar" />Duplicar</button>
        </>}
      />
      <Compartir c={c} abierto={comparte} alCerrar={() => setComparte(false)} />
    </>
  )
}
