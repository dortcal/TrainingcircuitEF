/** Puente entre React y el motor: un lienzo que muestra una demostración. El motor se descarga la primera vez que hace falta. */
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react'
import type { AjustesVista, Vista } from '../escena/vista'
import type { Clip } from '../movimiento/clip'
import { movimientoReducido } from '../nucleo/medios'

export type EstadoVisor = 'carga' | 'lista' | 'sin3d'
export interface Mando { vista: RefObject<Vista | null>; estado: EstadoVisor }

interface Opciones {
  /** Ejercicio que se muestra. */
  clip: string | null
  desde?: number
  ajustes: Partial<AjustesVista>
  /** Girar y acercar con el dedo o el ratón. */
  gestos?: boolean
  alTocar?: (x: number, y: number) => void
  alTiempo?: (t: number, dur: number) => void
  alMostrar?: (c: Clip) => void
}

export function useVista(lienzo: RefObject<HTMLCanvasElement | null>, o: Opciones): Mando {
  const vista = useRef<Vista | null>(null)
  const ultimo = useRef(o)
  ultimo.current = o
  const [estado, setEstado] = useState<EstadoVisor>('carga')

  useEffect(() => {
    let fuera = false
    ;(async () => {
      const [{ Estudio }, { Vista }] = await Promise.all([import('../escena/estudio'), import('../escena/vista')])
      const estudio = await Estudio.abre()
      if (fuera || !lienzo.current) return
      const v = new Vista(estudio, lienzo.current, ultimo.current.ajustes)
      if (ultimo.current.gestos) v.escucha({ alTocar: (x, y) => ultimo.current.alTocar?.(x, y) })
      v.alTiempo = (t, d) => ultimo.current.alTiempo?.(t, d)
      v.alMostrar = (c) => {
        ultimo.current.alMostrar?.(c)
        setEstado('lista')
      }
      vista.current = v
      await carga(v, ultimo.current)
    })().catch(() => !fuera && setEstado('sin3d'))
    return () => {
      fuera = true
      vista.current?.libera()
      vista.current = null
    }
  }, [])

  const { ajustes } = o
  useEffect(() => vista.current?.ajusta(ajustes), [JSON.stringify(ajustes)])
  useEffect(() => { if (vista.current) void carga(vista.current, ultimo.current) }, [o.clip])
  return { vista, estado }
}

async function carga(v: Vista, o: Opciones) {
  if (!o.clip) return
  const [{ CLIPS }, { POSES }] = await Promise.all([import('../movimiento/clips'), import('../movimiento/clips/poses')])
  const c = CLIPS[o.clip] ?? POSES[o.clip]
  if (c) await v.muestra(c, o.desde)
}

/** Demostración sin mandos, que se mueve sola salvo que la persona haya pedido menos movimiento. */
export function Visor({ clip, desde, ajustes, className, style, etiqueta }: Omit<Opciones, 'gestos'> & { className?: string; style?: CSSProperties; etiqueta?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const { estado } = useVista(lienzo, { clip, desde, ajustes: { anda: !movimientoReducido(), ...ajustes } })
  return <canvas ref={lienzo} className={className} data-lista={estado === 'lista' || undefined} style={{ opacity: estado === 'lista' ? 1 : 0, ...style }} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true} />
}
