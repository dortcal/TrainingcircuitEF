/** Demostración con todos sus mandos: reproducir, repetir, velocidad, fases, punto de vista y musculatura. */
import '../estilos/escenario.css'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { CAP } from '../dominio/capacidades'
import type { Ejercicio } from '../dominio/ejercicios'
import { type MusculoRef, nombreMusculo } from '../dominio/musculos'
import type { Clip, Contraccion } from '../movimiento/clip'
import { movimientoReducido } from '../nucleo/medios'
import { BotonIcono, clase, Segmento } from './controles'
import { cartel } from './Figura'
import { Icono } from './iconos'
import { useVista } from './Visor'

export const CONTRACCION: Record<Contraccion, [string, string]> = {
  concentrica: ['Fase concéntrica', 'los músculos se acortan y producen el movimiento.'],
  excentrica: ['Fase excéntrica', 'los músculos se alargan mientras frenan el movimiento.'],
  isometrica: ['Fase isométrica', 'los músculos hacen fuerza sin que cambie la postura.'],
  ciclica: ['Movimiento cíclico', 'los músculos se turnan: unos empujan y otros se recuperan.'],
  transicion: ['Transición', 'el cuerpo se coloca para la fase siguiente.'],
}
const VELOCIDADES = [1, 0.5, 0.25]
const finDe = (c: Clip, i: number) => c.fases[i + 1]?.t ?? c.dur
/** Parte recorrida de una fase, de 0 a 1. */
const tramo = (c: Clip, i: number, x: number) => Math.min(1, (x - c.fases[i].t) / Math.max(1e-6, finDe(c, i) - c.fases[i].t))
const MIRADAS = [['Frente', 0], ['Lado', 90], ['Espalda', 180]] as const

export function Escenario({ e, resalta, className }: { e: Ejercicio; resalta?: MusculoRef | null; className?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const carril = useRef<HTMLDivElement>(null)
  const [anda, setAnda] = useState(() => !movimientoReducido())
  const [velocidad, setVelocidad] = useState(1)
  const [musculos, setMusculos] = useState(false)
  const [clip, setClip] = useState<Clip | null>(null)
  const [fase, setFase] = useState(0)
  const [mirada, setMirada] = useState(-1)

  const { vista, estado } = useVista(lienzo, {
    clip: e.id, gestos: true,
    ajustes: {
      modo: 'pista', linea: CAP[e.capacidad].pintura, margen: 1.16, musculos, anda, velocidad, tapado: [16, 12, 172, 12],
      papeles: { principales: e.principales, secundarios: e.secundarios, estira: e.estira },
    },
    alMostrar: (c) => { setClip(c); setFase(0) },
    alTiempo(t, dur) {
      const x = ((t % dur) + dur) % dur
      const c = vista.current?.clip
      const pista = carril.current
      if (!c || !pista) return
      let i = c.fases.length - 1
      while (i > 0 && c.fases[i].t > x + 1e-6) i--
      setFase(i)
      // cada fase ocupa en pantalla al menos lo que pide su nombre: la marca avanza dentro de su tramo
      const b = pista.querySelectorAll('button')[i]
      if (b) pista.style.setProperty('--x', `${b.offsetLeft + b.offsetWidth * tramo(c, i, x)}px`)
    },
  })
  useEffect(() => { vista.current?.escena.resalta(resalta ?? null); vista.current?.despierta() }, [resalta, estado])

  const f = clip?.fases[fase]
  const grupos: [string, string, MusculoRef[]][] = [['Trabajan más', 'var(--principal)', e.principales], ['Ayudan', 'var(--secundario)', e.secundarios], ['Se estiran', 'var(--estira)', e.estira]]
  const [dicho, explica] = CONTRACCION[f?.tipo ?? 'ciclica']
  const va = (t: number) => { setAnda(false); vista.current?.pon(t) }
  /** Arrastrar por la calle recorre el movimiento fotograma a fotograma. */
  const arrastra = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (!clip || (ev.type === 'pointermove' && !ev.currentTarget.hasPointerCapture(ev.pointerId))) return
    if (ev.type === 'pointerdown') ev.currentTarget.setPointerCapture(ev.pointerId)
    const botones = [...ev.currentTarget.querySelectorAll('button')]
    const x = ev.clientX - ev.currentTarget.getBoundingClientRect().left
    const i = Math.max(0, botones.findLastIndex((b) => x >= b.offsetLeft))
    const k = Math.min(0.999, Math.max(0, (x - botones[i].offsetLeft) / botones[i].offsetWidth))
    va(clip.fases[i].t + k * (finDe(clip, i) - clip.fases[i].t))
  }

  return (
    <section className={clase('escenario sobre-azul', musculos && 'escenario-musculos', className)} aria-label={`Demostración de ${e.nombre}`}>
      {estado !== 'lista' && <img className="escenario-cartel" src={cartel(e.id)} alt="" />}
      <canvas ref={lienzo} style={{ opacity: estado === 'lista' ? 1 : 0 }} role="img" aria-label={`${e.nombre}: demostración animada. ${e.resumen}`} />
      {estado === 'sin3d' && <p className="escenario-aviso">Este navegador no puede mostrar la animación en 3D. La ficha funciona igual; para ver el movimiento, prueba con una versión actual de Chrome, Edge, Firefox o Safari.</p>}

      {musculos && (
        <dl className="papeles">
          {grupos.map(([nombre, color, l]) => l.length > 0 && (
            <div key={nombre} style={{ '--c': color } as CSSProperties}><dt>{nombre}</dt><dd>{[...new Set(l.map(nombreMusculo))].join(', ')}</dd></div>
          ))}
        </dl>
      )}

      {estado !== 'sin3d' && (
        <div className="mandos">
          {musculos && f && <p className="mandos-dicho"><b>{dicho}:</b> {explica}</p>}
          <div ref={carril} className="carril" onPointerDown={arrastra} onPointerMove={arrastra}>
            {clip?.fases.map((x, i) => (
              <button
                key={i} type="button" aria-label={x.nombre} className={i === fase ? 'carril-aqui' : undefined} aria-current={i === fase || undefined}
                style={{ flexGrow: Math.max(0.04, (finDe(clip, i) - x.t) / clip.dur) }}
                onClick={(ev) => { if (!ev.detail) va(x.t + 1e-4) }}
              ><span>{x.nombre}</span></button>
            ))}
            <i className="carril-corre" aria-hidden />
          </div>
          <p className="carril-fase" aria-hidden>{f?.nombre}</p>
          <div className="mandos-fila">
            <button type="button" className="mandos-play" aria-label={anda ? 'Pausar' : 'Reproducir'} onClick={() => setAnda(!anda)}><Icono nombre={anda ? 'pausa' : 'play'} tamano={28} /></button>
            <BotonIcono icono="repetir" texto="Repetir desde el principio" onClick={() => { vista.current?.pon(0); setAnda(true) }} />
            <button type="button" className="boton-icono mandos-velocidad" aria-label={`Velocidad ${velocidad}. Cambiar`} onClick={() => setVelocidad(VELOCIDADES[(VELOCIDADES.indexOf(velocidad) + 1) % 3])}>
              <span className="cifra">{velocidad === 1 ? '1×' : velocidad === 0.5 ? '½×' : '¼×'}</span>
            </button>
            <button type="button" className="boton-icono mandos-mirada" aria-label={`Punto de vista: ${mirada < 0 ? '3D' : MIRADAS[mirada][0]}. Cambiar`} title="Cambiar el punto de vista"
              onClick={() => {
                const n = mirada + 1 > 2 ? -1 : mirada + 1
                setMirada(n)
                n < 0 ? vista.current?.recoloca() : vista.current?.mira(MIRADAS[n][1])
              }}
            ><Icono nombre="girar" /><small>{mirada < 0 ? '3D' : MIRADAS[mirada][0]}</small></button>
            <Segmento etiqueta="Qué se ve" valor={musculos ? 'm' : 't'} opciones={[{ id: 't', nombre: 'Técnica' }, { id: 'm', nombre: 'Músculos' }]} alCambiar={(v) => setMusculos(v === 'm')} />
          </div>
        </div>
      )}
    </section>
  )
}
