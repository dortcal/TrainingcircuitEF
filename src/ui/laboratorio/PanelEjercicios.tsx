import { useDraggable } from '@dnd-kit/core'
import type { CSSProperties } from 'react'
import { CAP } from '../../dominio/capacidades'
import type { Circuito } from '../../dominio/circuitos/tipos'
import type { Ejercicio, Filtro } from '../../dominio/ejercicios'
import { minuscula } from '../../nucleo/formato'
import { clase } from '../controles'
import { Explorador, PieFigura } from '../Explorador'
import { Figura } from '../Figura'
import { Icono } from '../iconos'

/** Distingue, al arrastrar, un ejercicio que llega de la biblioteca de una estación que cambia de sitio. */
export const DE_BIBLIOTECA = 'bib:'

interface Props {
  c: Circuito
  filtro: Filtro
  alFiltrar: (f: Filtro) => void
  alVer: (e: Ejercicio) => void
  alUsar: (e: Ejercicio) => void
  /** Ejercicio que se va a cambiar por otro. */
  sustituida: Ejercicio | null
  alCancelar: () => void
}

export function PanelEjercicios({ c, filtro, alFiltrar, alVer, alUsar, sustituida, alCancelar }: Props) {
  return (
    <>
      {sustituida && (
        <p className="lab-cambio"><span>Elige qué va en el lugar de <b>{minuscula(sustituida.nombre)}</b>.</span><button type="button" className="enlace" onClick={alCancelar}>Dejarlo como está</button></p>
      )}
      <Explorador
        compacto filtro={filtro} alCambiar={alFiltrar}
        tarjeta={(e) => <Pieza e={e} puesto={c.estaciones.findIndex((s) => s.ejercicio === e.id) + 1} cambia={!!sustituida} alVer={alVer} alUsar={alUsar} />}
      />
    </>
  )
}

function Pieza({ e, puesto, cambia, alVer, alUsar }: { e: Ejercicio; puesto: number; cambia: boolean; alVer: (e: Ejercicio) => void; alUsar: (e: Ejercicio) => void }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: DE_BIBLIOTECA + e.id, disabled: cambia })
  const { onKeyDown: _, ...puntero } = listeners ?? {}
  return (
    <div ref={setNodeRef} {...puntero} className={clase('tarjeta pieza', isDragging && 'pieza-sale')} style={{ '--c': CAP[e.capacidad].tinta } as CSSProperties}>
      <Figura e={e} clave={`bib-${e.id}`} boton={false} />
      <b><button type="button" onClick={() => alVer(e)}><span className="solo-lector">Ver </span>{e.nombre}</button></b>
      <PieFigura e={e} />
      {puesto > 0 && <i className="pieza-puesto cifra" title={`Ya está en la estación ${puesto}`}>{puesto}</i>}
      <button type="button" className="pieza-mas" onClick={() => alUsar(e)} aria-label={cambia ? `Usar ${e.nombre}` : `Añadir ${e.nombre} al circuito`} title={cambia ? 'Usar este' : 'Añadir al circuito'}><Icono nombre={cambia ? 'hecho' : 'crear'} /></button>
    </div>
  )
}
