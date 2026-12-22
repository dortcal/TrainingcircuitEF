/** Curva de esfuerzo de la sesión: una estimación para razonar sobre el orden y los descansos. */
import { type CSSProperties, useMemo, useRef, useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { curvaEsfuerzo, ejercicioDe, guion } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { reloj } from '../../nucleo/formato'
import { useMedida } from '../medida'

const NIVEL = [{ v: 0.33, nombre: 'Suave' }, { v: 0.66, nombre: 'Medio' }, { v: 1, nombre: 'Fuerte' }]
const palabra = (v: number) => (v < 0.36 ? 'suave' : v < 0.68 ? 'medio' : 'fuerte')
const OTROS = { calentamiento: 'Calentamiento', preparacion: 'Preparados', cambio: 'Cambio de papeles', descanso: 'Descanso', ronda: 'Descanso entre rondas', calma: 'Vuelta a la calma', trabajo: '' }

export function Curva({ c }: { c: Circuito }) {
  const caja = useRef<HTMLDivElement>(null)
  const { w } = useMedida(caja, { w: 1000, h: 0 })
  const [mira, setMira] = useState<number | null>(null)
  const { puntos, tramos, total } = useMemo(() => {
    let t = 0
    const tramos = guion(c).map((g) => ({ ...g, t: (t += g.segundos) - g.segundos }))
    return { puntos: curvaEsfuerzo(c), tramos, total: t }
  }, [c])
  const H = 230
  const [arriba, abajo, izq] = [14, 46, w < 620 ? 0 : 58]
  const x = (t: number) => izq + (t / total) * (w - izq - 4)
  const y = (v: number) => arriba + (1 - v) * (H - arriba - abajo)
  const base = H - abajo
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join('')
  const p = mira === null ? null : puntos.reduce((m, q) => (Math.abs(q.t - mira) < Math.abs(m.t - mira) ? q : m))
  const g = p && tramos[p.tramo]
  const cada = [60, 120, 300, 600, 900].find((s) => (total / s) * 54 < w - izq) ?? 1800
  const senala = (clientX: number) => {
    const r = caja.current!.getBoundingClientRect()
    setMira(Math.min(total, Math.max(0, ((clientX - r.left - izq) / (w - izq - 4)) * total)))
  }
  const trabajo = tramos.filter((g) => g.tipo === 'trabajo')

  return (
    <div className="curva" ref={caja} onPointerMove={(e) => senala(e.clientX)} onPointerDown={(e) => senala(e.clientX)} onPointerLeave={() => setMira(null)}>
      <svg width={w} height={H} role="img" aria-label={`Curva de esfuerzo estimada. El punto más alto llega en el minuto ${Math.round(puntos.reduce((m, q) => (q.v > m.v ? q : m)).t / 60)} de ${Math.round(total / 60)}.`}>
        {NIVEL.map((n) => <g key={n.nombre}><line x1={izq} x2={w} y1={y(n.v)} y2={y(n.v)} className="curva-guia" /><text x={0} y={y(n.v) + (izq ? 5 : -5)}>{n.nombre}</text></g>)}
        <path d={`${linea}L${x(total)} ${base}L${x(0)} ${base}Z`} className="curva-area" />
        <path d={linea} className="curva-linea" />
        {trabajo.map((g, i) => {
          const [de, a] = [x(g.t) + 0.5, x(g.t + g.segundos) - 0.5]
          return (
            <g key={i} style={{ '--c': CAP[ejercicioDe(c.estaciones[g.paso]).capacidad].tinta } as CSSProperties}>
              <rect x={de} y={base + 3} width={Math.max(1.5, a - de)} height={6} rx={1} className="curva-estacion" />
              {a - de > 13 && g.turno !== 2 && <text x={(de + a) / 2} y={base + 25} textAnchor="middle" className="curva-numero cifra">{g.paso + 1}</text>}
            </g>
          )
        })}
        {Array.from({ length: Math.floor(total / cada) + 1 }, (_, i) => i * cada).map((t) => <text key={t} x={x(t)} y={H - 2} textAnchor={t ? 'middle' : 'start'}>{t / 60}{t ? '' : ' min'}</text>)}
        {p && <><line x1={x(p.t)} x2={x(p.t)} y1={arriba} y2={base} className="curva-cursor" /><circle cx={x(p.t)} cy={y(p.v)} r={6} className="curva-punto" /></>}
      </svg>
      {p && g && (
        <p className="curva-globo" style={{ left: Math.min(w - 210, Math.max(0, x(p.t) - 105)) }}>
          <b>{g.tipo === 'trabajo' ? `${g.paso + 1}. ${ejercicioDe(c.estaciones[g.paso]).nombre}` : OTROS[g.tipo]}</b>
          Minuto {reloj(p.t)}, esfuerzo {palabra(p.v)}
        </p>
      )}
    </div>
  )
}
