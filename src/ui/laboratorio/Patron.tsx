import { PAUTA } from '../../dominio/circuitos/formatos'
import type { Formato } from '../../dominio/circuitos/tipos'
import type { EtapaId } from '../../dominio/etapas'

/** Dibuja a escala cómo se alternan trabajo y descanso en un formato, con cuatro estaciones. */
export function Patron({ f, etapa }: { f: Formato; etapa: EtapaId }) {
  const p = PAUTA[etapa]
  const trabajo = p.trabajo * f.trabajo
  const descanso = p.descanso * f.descanso
  // Por repeticiones cada estación dura lo que tarda cada persona.
  const largo = (i: number) => (f.medida === 'repeticiones' || (f.medida === 'libre' && i % 2) ? trabajo * [0.8, 1.2, 0.95, 1.1][i] : trabajo)
  return (
    <div className="patron" role="img" aria-label={`Cuatro estaciones${f.rondas > 1 ? `, ${f.rondas} rondas` : ''}: trabajo y descanso a escala`}>
      {Array.from({ length: f.rondas }, (_, r) => (
        <span key={r}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ flexGrow: largo(i) + (i < 3 ? descanso : 0) }}>
              {f.turnos === 2 ? <><i style={{ flexGrow: largo(i) }} /><i className="patron-observa" style={{ flexGrow: largo(i) }} /></>
                : f.reto ? [0, 1, 2].map((x) => <i key={x} className="patron-suma" style={{ flexGrow: largo(i) / 3 }} />)
                  : <i className={f.medida === 'repeticiones' || (f.medida === 'libre' && i % 2) ? 'patron-abierto' : undefined} style={{ flexGrow: largo(i) }} />}
              {i < 3 && <em style={{ flexGrow: descanso }} />}
            </span>
          ))}
        </span>
      ))}
    </div>
  )
}
