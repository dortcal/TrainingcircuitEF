/** El circuito como una calle pintada: cada figura pisa su tramo y entre tramo y tramo está el descanso. */
import { useDroppable } from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { type CSSProperties, Fragment, useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe, materialDeEstacion } from '../../dominio/circuitos/calculo'
import { FORMATO } from '../../dominio/circuitos/formatos'
import { medidaDe, musculosDe, personasDe, retoDe } from '../../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../../dominio/circuitos/tipos'
import { MAT } from '../../dominio/materiales'
import { lista, plural } from '../../nucleo/formato'
import { movimientoReducido } from '../../nucleo/medios'
import { clase } from '../controles'
import { Figura } from '../Figura'
import { Icono, IconoMaterial } from '../iconos'

export function Recorrido({ c, elegida, hueco, alAbrir, alAnadir, lleno }: { c: Circuito; elegida: string | null; hueco: number | null; alAbrir: (id: string) => void; alAnadir: () => void; lleno: boolean }) {
  const { setNodeRef } = useDroppable({ id: 'recorrido' })
  const [todas, setTodas] = useState(false)
  const n = c.estaciones.length
  return (
    <div ref={setNodeRef} className={clase('recorrido', hueco !== null && 'recorrido-recibe')}>
      <header>
        <p>{n ? <>{FORMATO[c.formato].nombre}, {plural(n, 'estación', 'estaciones')}{c.rondas > 1 && ` y ${c.rondas} rondas`}</> : FORMATO[c.formato].nombre}</p>
        {n > 1 && !movimientoReducido() && <button type="button" className="boton boton-suave boton-pequeno" aria-pressed={todas} onClick={() => setTodas(!todas)}><Icono nombre={todas ? 'pausa' : 'play'} tamano={18} />{todas ? 'Parar' : 'Ver en movimiento'}</button>}
      </header>
      <SortableContext items={c.estaciones.map((s) => s.id)} strategy={rectSortingStrategy}>
        <ol className="calle">
          {c.estaciones.map((s, i) => (
            <Fragment key={s.id}>
              <Zona c={c} s={s} i={i} elegida={s.id === elegida} mueve={todas} alAbrir={alAbrir} marca={hueco === i ? 'antes' : hueco === n && i === n - 1 ? 'despues' : null} />
            </Fragment>
          ))}
          {!lleno && (
            <li className={clase('zona zona-nueva', !n && 'zona-primera')}>
              <button type="button" onClick={alAnadir}>
                <i><Icono nombre="crear" tamano={34} /></i>
                <b>{n ? 'Añadir estación' : 'Elige el primer ejercicio'}</b>
                <span>{n ? c.rondas > 1 ? `Después de la ${n} se vuelve a la 1` : '' : 'Pulsa su botón + o arrástralo hasta la pista'}</span>
              </button>
            </li>
          )}
          {!n && [2, 3, 4].map((x) => <li key={x} className="zona zona-vacia" aria-hidden><i className="cifra">{x}</i></li>)}
        </ol>
      </SortableContext>
    </div>
  )
}

function Zona({ c, s, i, elegida, mueve, alAbrir, marca }: { c: Circuito; s: Estacion; i: number; elegida: boolean; mueve: boolean; alAbrir: (id: string) => void; marca: 'antes' | 'despues' | null }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: s.id })
  const { onKeyDown, ...puntero } = listeners ?? {}
  const e = ejercicioDe(s)
  const m = medidaDe(s)
  const reto = retoDe(c, s)
  const ultima = i === c.estaciones.length - 1
  const cap = CAP[e.capacidad]
  const pausa = ultima ? (c.rondas > 1 ? c.descansoRonda : 0) : s.descanso
  return (
    <li
      ref={setNodeRef} {...puntero} onClick={() => alAbrir(s.id)}
      className={clase('zona', elegida && 'zona-elegida', isDragging && 'zona-sale', marca && `zona-${marca}`)}
      style={{ transform: CSS.Translate.toString(transform), transition, '--c': elegida ? cap.tinta : cap.pintura } as CSSProperties}
    >
      <i className="zona-numero cifra" aria-hidden>{i + 1}</i>
      <button type="button" ref={setActivatorNodeRef} className="zona-asa" {...attributes} onKeyDown={onKeyDown as React.KeyboardEventHandler} onClick={(x) => x.stopPropagation()} aria-label={`Mover ${e.nombre}, estación ${i + 1}`}><Icono nombre="arrastrar" tamano={22} /></button>
      <Figura e={e} clave={`estacion-${s.id}`} siempre={mueve} />
      <div className="zona-texto">
        <button type="button" className="zona-nombre" aria-pressed={elegida} onClick={(x) => { x.stopPropagation(); alAbrir(s.id) }}><span className="solo-lector">Estación {i + 1}: </span>{e.nombre}</button>
        <p className="zona-dosis"><b className="cifra">{reto ?? m.cifra}</b> {reto ? 'entre todo el equipo' : m.nota}</p>
        <p className="zona-datos">{lista(musculosDe(s, 2))}</p>
        <p className="zona-datos zona-iconos">
          <span><Icono nombre="personas" tamano={18} />{personasDe(s)}</span>
          {materialDeEstacion(c, s).map((x) => <span key={x.id} title={`${x.n} ${(x.n === 1 ? MAT[x.id].nombre : MAT[x.id].plural).toLowerCase()}`}><IconoMaterial id={x.id} tamano={18} />{x.n}<span className="solo-lector"> {MAT[x.id].plural}</span></span>)}
        </p>
        {s.notas && <p className="zona-nota"><Icono nombre="nota" tamano={16} />{s.notas}</p>}
        {pausa > 0 && <span className="zona-pausa" title={ultima ? 'Descanso entre rondas' : 'Descanso hasta la siguiente'}><Icono nombre={ultima ? 'rondas' : 'descanso'} tamano={15} />{pausa} s</span>}
      </div>
    </li>
  )
}
