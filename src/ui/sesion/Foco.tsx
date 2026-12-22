/** Un solo ejercicio a toda pantalla: cuando la clase va a la vez, en el calentamiento y en la vuelta a la calma. */
import { type CSSProperties, type ReactNode, useRef } from 'react'
import { CAP } from '../../dominio/capacidades'
import type { Ejercicio } from '../../dominio/ejercicios'
import { movimientoReducido } from '../../nucleo/medios'
import { cartel } from '../Figura'
import { useMedida } from '../medida'
import { useVista } from '../Visor'

export function Foco({ e, encima, medida, claves, pie }: { e: Ejercicio; encima?: ReactNode; medida?: ReactNode; claves?: string[]; pie?: ReactNode }) {
  const marco = useRef<HTMLDivElement>(null)
  const texto = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const { w } = useMedida(marco)
  const t = useMedida(texto, { w: 360, h: 200 })
  // El suelo ocupa todo el hueco y la figura se coloca en la parte que deja libre el texto.
  const alLado = t.w < w * 0.7
  const { estado } = useVista(lienzo, {
    clip: e.id, gestos: true,
    ajustes: {
      modo: 'pista', linea: CAP[e.capacidad].pintura, margen: 1.1, anda: !movimientoReducido(),
      tapado: alLado ? [24, Math.round(t.w) + 52, 24, 12] : [12, 8, Math.round(t.h) + 26, 8],
    },
  })
  return (
    <div ref={marco} className="foco" style={{ '--c': CAP[e.capacidad].pintura } as CSSProperties}>
      {estado !== 'lista' && <img className="foco-cartel" src={cartel(e.id)} alt="" />}
      <canvas ref={lienzo} style={{ opacity: estado === 'lista' ? 1 : 0 }} role="img" aria-label={`${e.nombre}: demostración animada`} />
      <div ref={texto} className="foco-texto" tabIndex={0}>
        <div>
          {encima && <p className="foco-encima">{encima}</p>}
          <h2>{e.nombre}</h2>
          {medida && <p className="foco-medida">{medida}</p>}
          {claves && <ul>{claves.map((x) => <li key={x}>{x}</li>)}</ul>}
        </div>
        {pie && <div className="foco-pie">{pie}</div>}
      </div>
    </div>
  )
}
