/** Texto del circuito que se corrige en el mismo sitio en que se lee. */
import '../estilos/escribe.css'
import type { Circuito } from '../dominio/circuitos/tipos'
import { edita } from '../estado/circuitos'

export function Escribe({ c, campo, etiqueta, ejemplo, max, claro }: {
  c: Circuito
  campo: 'equipo' | 'objetivo' | 'instrucciones' | 'observaciones'
  etiqueta: string
  ejemplo: string
  max: number
  /** Sobre fondo claro. */
  claro?: boolean
}) {
  return (
    <label className={claro ? 'escribe escribe-claro' : 'escribe'}>
      <span>{etiqueta}</span>
      <textarea
        value={c[campo]} placeholder={ejemplo} maxLength={max} rows={1}
        onChange={(e) => {
          const v = campo === 'equipo' ? e.target.value.replace(/\n/g, ' ') : e.target.value
          edita(c.id, (x) => ({ ...x, [campo]: v }), campo)
        }}
      />
    </label>
  )
}
