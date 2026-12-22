/** Plano de la pista en pequeño, solo para mirar. */
import type { CSSProperties } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe } from '../../dominio/circuitos/calculo'
import { lineasDePista, plano } from '../../dominio/circuitos/pista'
import type { Circuito } from '../../dominio/circuitos/tipos'

export function PlanoMini({ c, resalta, className }: { c: Circuito; resalta?: number; className?: string }) {
  const { largo: L, ancho: A } = c.pista
  const u = L / 100
  return (
    <svg className={className} viewBox={`${-u * 3} ${-u * 3} ${L + u * 6} ${A + u * 6}`} role="img" aria-label={`Plano de la pista de ${L} por ${A} metros con ${c.estaciones.length} estaciones`}>
      <path d={lineasDePista(c.pista).map((l) => `M${l.map((p) => p.join(' ')).join('L')}`).join('')} fill="none" stroke="#f4f7ff" strokeOpacity={0.5} strokeWidth={u * 0.5} />
      {plano(c).map(({ s, p, r }, i) => (
        <g key={s.id} style={{ '--c': CAP[ejercicioDe(s).capacidad].pintura } as CSSProperties} opacity={resalta === undefined || resalta === i ? 1 : 0.45}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={Math.min(0.4, r.h / 4)} fill="var(--c)" fillOpacity={0.3} stroke="var(--c)" strokeWidth={u * (resalta === i ? 1.2 : 0.7)} />
          <circle cx={p.x} cy={p.y} r={u * 3.4} fill={resalta === i ? '#fff' : 'var(--c)'} />
          <text className="cifra" x={p.x} y={p.y} dy="0.36em" textAnchor="middle" fontSize={u * 4} fill="#0b1b4d">{i + 1}</text>
        </g>
      ))}
    </svg>
  )
}
