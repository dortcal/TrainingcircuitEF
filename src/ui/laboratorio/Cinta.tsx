/** La sesión entera a escala: cada tramo ocupa lo que dura. */
import type { CSSProperties } from 'react'
import { CAP } from '../../dominio/capacidades'
import { bloquesDe, ejercicioDe, type Tramo } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { duracion } from '../../nucleo/formato'

const NOMBRE: Record<Tramo['tipo'], string> = {
  calentamiento: 'Calentamiento', preparacion: 'Preparados', trabajo: 'Trabajo', cambio: 'Cambio de papeles', descanso: 'Descanso', ronda: 'Descanso entre rondas', calma: 'Vuelta a la calma',
}

export function Cinta({ c, claro }: { c: Circuito; claro?: boolean }) {
  const bloques = bloquesDe(c)
  const total = bloques.reduce((n, b) => n + b.segundos, 0)
  return (
    <div className={claro ? 'cinta cinta-clara' : 'cinta'} role="img" aria-label="Reparto del tiempo de la sesión">
      {bloques.map((b, i) => (
        <div key={i} style={{ flexGrow: b.segundos }}>
          <span>
            {b.tramos.map((t, j) => {
              const e = t.tipo === 'trabajo' ? ejercicioDe(c.estaciones[t.paso]) : null
              return <i key={j} className={`cinta-${t.tipo}`} style={{ flexGrow: t.segundos, ...(e ? { '--c': claro ? CAP[e.capacidad].tinta : CAP[e.capacidad].pintura } : {}) } as CSSProperties} title={`${e ? e.nombre : NOMBRE[t.tipo]}: ${duracion(t.segundos)}`} />
            })}
          </span>
          <small>{b.nombre}{b.nombre && b.segundos / total > 0.16 && <> <b>{duracion(b.segundos)}</b></>}</small>
        </div>
      ))}
    </div>
  )
}
