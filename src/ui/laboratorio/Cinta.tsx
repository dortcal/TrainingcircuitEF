/** La sesión entera a escala: cada tramo ocupa lo que dura. */
import type { CSSProperties } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe, guion, type Tramo } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { duracion } from '../../nucleo/formato'

const NOMBRE: Record<Tramo['tipo'], string> = {
  calentamiento: 'Calentamiento', preparacion: 'Preparados', trabajo: 'Trabajo', cambio: 'Cambio de papeles', descanso: 'Descanso', ronda: 'Descanso entre rondas', calma: 'Vuelta a la calma',
}

export function Cinta({ c, claro }: { c: Circuito; claro?: boolean }) {
  const g = guion(c)
  const bloques: { nombre: string; tramos: Tramo[]; seg: number }[] = []
  for (const t of g) {
    const nombre = t.tipo === 'calentamiento' ? 'Calentamiento' : t.tipo === 'calma' ? 'Calma' : t.tipo === 'ronda' ? '' : c.rondas > 1 ? `Ronda ${t.ronda + 1}` : 'Circuito'
    const ultimo = bloques.at(-1)
    if (ultimo && ultimo.nombre === nombre) ultimo.tramos.push(t), (ultimo.seg += t.segundos)
    else bloques.push({ nombre, tramos: [t], seg: t.segundos })
  }
  return (
    <div className={claro ? 'cinta cinta-clara' : 'cinta'} role="img" aria-label="Reparto del tiempo de la sesión">
      {bloques.map((b, i) => (
        <div key={i} style={{ flexGrow: b.seg }}>
          <span>
            {b.tramos.map((t, j) => {
              const e = t.tipo === 'trabajo' ? ejercicioDe(c.estaciones[t.paso]) : null
              return <i key={j} className={`cinta-${t.tipo}`} style={{ flexGrow: t.segundos, ...(e ? { '--c': claro ? CAP[e.capacidad].tinta : CAP[e.capacidad].pintura } : {}) } as CSSProperties} title={`${e ? e.nombre : NOMBRE[t.tipo]}: ${duracion(t.segundos)}`} />
            })}
          </span>
          <small>{b.nombre}{b.nombre && b.seg / Math.max(1, g.reduce((s, t) => s + t.segundos, 0)) > 0.16 && <> <b>{duracion(b.seg)}</b></>}</small>
        </div>
      ))}
    </div>
  )
}
