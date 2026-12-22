/** Paso 1: elegir ejercicios, ordenarlos y ajustar tiempos. La biblioteca a un lado y el recorrido, pintado en la pista, al otro. */
import {
  type Announcements, type CollisionDetection, closestCenter, DndContext, type DragEndEvent, type DragMoveEvent, DragOverlay, type DragStartEvent,
  KeyboardSensor, MouseSensor, pointerWithin, TouchSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useCallback, useEffect, useState } from 'react'
import { tiempos } from '../../dominio/circuitos/calculo'
import { anade, LIMITES, mueve, sustituye } from '../../dominio/circuitos/operaciones'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { EJ, type Ejercicio, type Filtro } from '../../dominio/ejercicios'
import { deshace, edita } from '../../estado/circuitos'
import { duracion, minuscula, minutos, plural } from '../../nucleo/formato'
import { useMedia } from '../../nucleo/medios'
import { a } from '../../nucleo/ruta'
import { avisa, BotonIcono, Dialogo, Segmento } from '../controles'
import { cartel, despierta } from '../Figura'
import { Icono } from '../iconos'
import { Cinta } from './Cinta'
import { PanelAjustes } from './PanelAjustes'
import { PanelEjercicios } from './PanelEjercicios'
import { PanelEstacion } from './PanelEstacion'
import { Recorrido } from './Recorrido'
import { VistaRapida } from './VistaRapida'

type Panel = 'ejercicios' | 'estacion' | 'ajustes'
export const DE_BIBLIOTECA = 'bib:'
const deBiblioteca = (id: string | number) => (String(id).startsWith(DE_BIBLIOTECA) ? String(id).slice(DE_BIBLIOTECA.length) : null)

/** Un ejercicio de la biblioteca cuenta solo si se suelta sobre el recorrido; una estación busca siempre la más cercana. */
const colision: CollisionDetection = (x) => {
  const estaciones = x.droppableContainers.filter((d) => d.id !== 'recorrido')
  if (deBiblioteca(x.active.id) === null) return closestCenter({ ...x, droppableContainers: estaciones })
  const dentro = pointerWithin(x)
  if (!dentro.length || !estaciones.length || !x.pointerCoordinates) return dentro
  const { x: px, y: py } = x.pointerCoordinates
  return closestCenter({ ...x, droppableContainers: estaciones, collisionRect: { left: px, right: px, top: py, bottom: py, width: 0, height: 0 } })
}

export function Disena({ c }: { c: Circuito }) {
  const ancha = useMedia('(min-width: 961px)')
  const [panel, setPanel] = useState<Panel | null>(ancha ? 'ejercicios' : null)
  const [elegida, setElegida] = useState<string | null>(null)
  const [cambiando, setCambiando] = useState<string | null>(null)
  const [vista, setVista] = useState<Ejercicio | null>(null)
  const [vuela, setVuela] = useState<string | null>(null)
  const [hueco, setHueco] = useState<number | null>(null)
  const [filtro, setFiltro] = useState<Filtro>(() => ({
    etapa: c.etapa, ...(c.material ? { disponible: c.material } : {}), ...(c.capacidades.length === 1 && !c.estaciones.length ? { capacidad: c.capacidades[0] } : {}),
  }))
  const estacion = c.estaciones.find((s) => s.id === elegida)
  const sustituida = c.estaciones.find((s) => s.id === cambiando)
  const lleno = c.estaciones.length >= LIMITES.estaciones[1]

  // Con panel fijo siempre hay algo que mostrar en él.
  useEffect(() => { if (ancha && !panel) setPanel('ejercicios') }, [ancha, panel])
  useEffect(() => { if (panel === 'estacion' && !estacion) { setElegida(null); setPanel(ancha ? 'ejercicios' : null) } }, [panel, estacion, ancha])
  // La biblioteca sigue a los ajustes de etapa y material.
  useEffect(() => setFiltro((f) => ({ ...f, etapa: c.etapa, disponible: c.material ?? undefined })), [c.etapa, c.material])

  const abre = useCallback((id: string) => {
    setElegida(id)
    setCambiando(null)
    setPanel('estacion')
    despierta(`estacion-${id}`)
  }, [])
  const cierra = () => { setPanel(ancha ? 'ejercicios' : null); setElegida(null); setCambiando(null) }

  const usa = (e: Ejercicio, indice?: number) => {
    setVista(null)
    if (sustituida) {
      const antes = EJ.get(sustituida.ejercicio)!
      edita(c.id, (x) => sustituye(x, sustituida.id, e.id))
      avisa(`${antes.nombre} ha dejado su sitio a ${minuscula(e.nombre)}.`, { texto: 'Deshacer', haz: () => deshace(c.id) })
      return abre(sustituida.id)
    }
    if (lleno) return avisa(`Un circuito admite ${LIMITES.estaciones[1]} estaciones como máximo.`)
    edita(c.id, (x) => anade(x, e.id, indice))
    if (!ancha) avisa(`${e.nombre}: estación ${(indice ?? c.estaciones.length) + 1}.`, { texto: 'Deshacer', haz: () => deshace(c.id) })
  }

  // ---------------------------------------------------------------- arrastrar

  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Con el dedo hay que mantener pulsado: así la lista se puede seguir desplazando.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const indiceDe = (id: string | number) => c.estaciones.findIndex((s) => s.id === id)
  const destino = (e: DragMoveEvent | DragEndEvent): number | null => {
    if (!e.over) return null
    const i = indiceDe(e.over.id)
    if (i < 0) return c.estaciones.length
    const r = e.active.rect.current.translated
    return r && r.left + r.width / 2 > e.over.rect.left + e.over.rect.width / 2 ? i + 1 : i
  }
  const empieza = (e: DragStartEvent) => {
    despierta(null)
    setVuela(deBiblioteca(e.active.id) ?? c.estaciones[indiceDe(e.active.id)]?.ejercicio ?? null)
  }
  const acaba = (e: DragEndEvent) => {
    const ejercicio = deBiblioteca(e.active.id)
    if (ejercicio) {
      const i = destino(e)
      if (i !== null && !lleno) edita(c.id, (x) => anade(x, ejercicio, i))
      else if (i !== null) avisa(`Un circuito admite ${LIMITES.estaciones[1]} estaciones como máximo.`)
    } else if (e.over && e.over.id !== e.active.id) {
      const [de, al] = [indiceDe(e.active.id), indiceDe(e.over.id)]
      edita(c.id, (x) => mueve(x, de, al))
    }
    setVuela(null)
    setHueco(null)
  }
  const nombre = (id: string | number) => EJ.get(deBiblioteca(id) ?? c.estaciones[indiceDe(id)]?.ejercicio ?? '')?.nombre ?? ''
  const lee: Announcements = {
    onDragStart: ({ active }) => `${nombre(active.id)}: empiezas a moverla. Está en el lugar ${indiceDe(active.id) + 1} de ${c.estaciones.length}.`,
    onDragOver: ({ active, over }) => (over ? `${nombre(active.id)} pasa al lugar ${indiceDe(over.id) + 1}.` : ''),
    onDragEnd: ({ active, over }) => (over ? `${nombre(active.id)} se queda en el lugar ${indiceDe(over.id) + 1}.` : `${nombre(active.id)} vuelve a su sitio.`),
    onDragCancel: ({ active }) => `${nombre(active.id)} vuelve a su sitio.`,
  }

  const contenido = panel === 'estacion' && estacion
    ? <PanelEstacion key={estacion.id} c={c} s={estacion} alCambiarEjercicio={() => { setCambiando(estacion.id); setPanel('ejercicios') }} alVer={setVista} alAbrir={abre} alCerrar={cierra} />
    : panel === 'ajustes' ? <PanelAjustes c={c} />
      : <PanelEjercicios c={c} filtro={filtro} alFiltrar={setFiltro} alVer={setVista} alUsar={usa} sustituida={sustituida ? EJ.get(sustituida.ejercicio)! : null} alCancelar={() => sustituida && abre(sustituida.id)} />
  const t = tiempos(c)
  const pasa = t.total / 60 > c.disponible + 0.5

  return (
    <DndContext
      sensors={sensores} collisionDetection={colision} onDragStart={empieza} onDragMove={(e) => deBiblioteca(e.active.id) && setHueco(destino(e))} onDragEnd={acaba}
      onDragCancel={() => { setVuela(null); setHueco(null) }} autoScroll={{ canScroll: (x) => !x.closest('.lab-panel') }}
      accessibility={{ announcements: lee, screenReaderInstructions: { draggable: 'Pulsa espacio para coger la estación, muévela con las flechas y pulsa espacio otra vez para dejarla. Con escape vuelve a su sitio.' } }}
    >
      <div className="disena">
        {ancha && (
          <section className="lab-panel" aria-label="Panel de diseño">
            <Segmento
              etiqueta="Panel" valor={panel ?? 'ejercicios'} className="lab-pestanas"
              opciones={[{ id: 'ejercicios', nombre: 'Ejercicios' }, ...(estacion ? [{ id: 'estacion' as const, nombre: `Estación ${indiceDe(estacion.id) + 1}` }] : []), { id: 'ajustes', nombre: 'Ajustes' }]}
              alCambiar={(v: Panel) => { setPanel(v); if (v !== 'ejercicios') setCambiando(null) }}
            />
            <div key={panel} className="lab-panel-cuerpo">{contenido}</div>
          </section>
        )}

        <div className="lab-pista sobre-azul">
          <Recorrido c={c} elegida={panel === 'estacion' ? elegida : null} hueco={vuela ? hueco : null} alAbrir={abre} alAnadir={() => { setCambiando(null); setElegida(null); setPanel('ejercicios') }} lleno={lleno} />
          <footer className="lab-tiempo">
            <p className={pasa ? 'lab-total lab-total-pasa' : 'lab-total'} title={`Sesión completa: ${duracion(t.total)}`}>
              <b className="cifra">{c.estaciones.length ? minutos(t.total) : '0 min'}</b>
              <span>{pasa ? `más de los ${c.disponible} disponibles` : `de ${c.disponible} disponibles`}</span>
            </p>
            {c.estaciones.length > 0 && <Cinta c={c} />}
            {!ancha && <BotonIcono icono="filtro" texto="Ajustes del circuito" onClick={() => setPanel('ajustes')} />}
            {c.estaciones.length > 0
              ? <a className="boton boton-principal boton-pequeno" href={a('laboratorio', c.id, 'pista')}>Colocar en la pista<Icono nombre="derecha" tamano={20} /></a>
              : <p className="menor lab-ayuda">{plural(LIMITES.estaciones[1], 'estación', 'estaciones')} como máximo. Para una clase, lo habitual es entre 6 y 10.</p>}
          </footer>
        </div>
      </div>

      {!ancha && (
        <Dialogo
          abierto={!!panel} alCerrar={cierra} className="lab-hoja"
          titulo={panel === 'estacion' && estacion ? `Estación ${indiceDe(estacion.id) + 1}` : panel === 'ajustes' ? 'Ajustes del circuito' : sustituida ? 'Cambiar ejercicio' : 'Añadir ejercicios'}
          pie={panel === 'ejercicios' && !sustituida ? <button type="button" className="boton boton-principal" onClick={cierra}>Ver el circuito ({c.estaciones.length})</button> : undefined}
        >{contenido}</Dialogo>
      )}
      <VistaRapida e={vista} c={c} alCerrar={() => setVista(null)} alUsar={usa} verbo={sustituida ? 'Usar este' : 'Añadir al circuito'} />

      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {vuela && <div className="vuela"><img src={cartel(vuela)} alt="" /><b>{EJ.get(vuela)?.nombre}</b></div>}
      </DragOverlay>
    </DndContext>
  )
}
