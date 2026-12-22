/** El cuerpo por delante y por detrás, con cada músculo coloreado según lo que trabaja en todo el circuito. */
import { useEffect, useMemo, useRef } from 'react'
import { cargaPiezas } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { useVista } from '../Visor'

type Carga = ReturnType<typeof cargaPiezas>

export function MapaCarga({ c }: { c: Circuito }) {
  const piezas = useMemo(() => cargaPiezas(c), [c])
  return (
    <div className="mapa-carga" role="img" aria-label="Mapa de los músculos que más trabajan en el circuito, por delante y por detrás">
      <Cara piezas={piezas} az={0} nombre="Por delante" />
      <Cara piezas={piezas} az={180} nombre="Por detrás" />
      <p><i />Menos trabajo<span />Más trabajo</p>
    </div>
  )
}

function Cara({ piezas, az, nombre }: { piezas: Carga; az: number; nombre: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const { vista, estado } = useVista(lienzo, { clip: 'anatomica', ajustes: { modo: 'aire', musculos: true, anda: false, margen: 1.04, az, el: 3 } })
  useEffect(() => {
    if (estado !== 'lista') return
    vista.current!.escena.carga(piezas)
    vista.current!.despierta()
  }, [piezas, estado])
  return <figure>{estado === 'sin3d' ? <p>Sin vista 3D en este equipo</p> : <canvas ref={lienzo} />}<figcaption>{nombre}</figcaption></figure>
}
