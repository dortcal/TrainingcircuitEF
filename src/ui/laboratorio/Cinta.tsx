/** La sesión entera a escala: cada tramo ocupa lo que dura. */
import '../../estilos/cinta.css'
import type { CSSProperties } from 'react'
import { CAP } from '../../dominio/capacidades'
import { bloquesDe, ejercicioDe, type Tramo } from '../../dominio/circuitos/calculo'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { duracion } from '../../nucleo/formato'

const NOMBRE: Record<Tramo['tipo'], string> = {
  calentamiento: 'Calentamiento', preparacion: 'Preparados', trabajo: 'Trabajo', cambio: 'Cambio de papeles', descanso: 'Descanso', ronda: 'Descanso entre rondas', calma: 'Vuelta a la calma',
}

/** `va` es el tramo en curso cuando la sesión está en marcha: lo ya hecho se apaga. */
export function Cinta({ c, claro, va }: { c: Circuito; claro?: boolean; va?: number }) {
  const bloques = bloquesDe(c)
  let k = -1
  const total = bloques.reduce((n, b) => n + b.segundos, 0)
  return (
    <div className={claro ? 'cinta cinta-clara' : 'cinta'} role="img" aria-label="Reparto del tiempo de la sesión">
      {bloques.map((b, i) => (
        <div key={i} style={{ flexGrow: b.segundos }}>
          <span>
            {b.tramos.map((t, j) => {
              const e = t.tipo === 'trabajo' ? ejercicioDe(c.estaciones[t.paso]) : null
              k++
              const marcha = va === undefined || k > va ? '' : k < va ? ' cinta-hecho' : ' cinta-ahora'
              return <i key={j} className={`cinta-${t.tipo}${marcha}`} style={{ flexGrow: t.segundos, ...(e ? { '--c': claro ? CAP[e.capacidad].tinta : CAP[e.capacidad].pintura } : {}) } as CSSProperties} title={`${e ? e.nombre : NOMBRE[t.tipo]}: ${duracion(t.segundos)}`} />
            })}
          </span>
          <small>{b.nombre}{b.nombre && b.segundos / total > 0.16 && <> <b>{duracion(b.segundos)}</b></>}</small>
        </div>
      ))}
    </div>
  )
}
