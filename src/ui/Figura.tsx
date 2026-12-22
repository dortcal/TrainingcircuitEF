/** Miniatura de un ejercicio, de pie sobre la página. Al señalarla cobra vida desde el mismo instante de la imagen. */
import '../estilos/figura.css'
import { useEffect, useRef } from 'react'
import type { Ejercicio } from '../dominio/ejercicios'
import CARTELES from '../movimiento/carteles.json'
import { almacen, useAlmacen } from '../nucleo/almacen'
import { clase } from './controles'
import { Icono } from './iconos'
import { Visor } from './Visor'

export const cartel = (id: string) => `./carteles/${id}.webp`
const TIEMPOS: Record<string, number> = CARTELES
/** Encuadre de las miniaturas: misma escala y misma línea de suelo en todas (igual que en `herramientas/taller`). */
export const ENCUADRE = { modo: 'aire', margen: 1.1, comun: { alto: 2.3, suelo: 0.12 } } as const

/** Solo una miniatura se mueve cada vez, salvo las que se piden con `siempre`. */
const viva = almacen<string | null>(null)
export const despierta = (clave: string | null) => viva.pon(clave)

export function Figura({ e, clave = e.id, boton = true, perezosa = true, siempre, fps, className }: {
  e: Ejercicio
  clave?: string
  boton?: boolean
  perezosa?: boolean
  siempre?: boolean
  /** Límite de fotogramas por segundo, para cuando hay muchas a la vez. */
  fps?: number
  className?: string
}) {
  const mia = useAlmacen(viva) === clave || !!siempre
  const reloj = useRef(0)
  useEffect(() => () => {
    clearTimeout(reloj.current)
    if (viva.lee() === clave) viva.pon(null)
  }, [clave])
  return (
    <span
      className={clase('figura', mia && 'figura-viva', className)}
      onPointerEnter={(ev) => { if (ev.pointerType === 'mouse') reloj.current = window.setTimeout(() => viva.pon(clave), 110) }}
      onPointerLeave={(ev) => { if (ev.pointerType === 'mouse') { clearTimeout(reloj.current); if (mia) viva.pon(null) } }}
    >
      <img src={cartel(e.id)} alt="" width={512} height={512} loading={perezosa ? 'lazy' : undefined} decoding="async" draggable={false} />
      {mia && <Visor clip={e.id} desde={TIEMPOS[e.id]} ajustes={{ ...ENCUADRE, fps }} />}
      {boton && !siempre && (
        <button
          type="button" className="figura-play" aria-pressed={mia} aria-label={mia ? `Parar ${e.nombre}` : `Ver ${e.nombre} en movimiento`}
          onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); viva.pon(mia ? null : clave) }}
        ><Icono nombre={mia ? 'pausa' : 'play'} tamano={20} /></button>
      )}
    </span>
  )
}
