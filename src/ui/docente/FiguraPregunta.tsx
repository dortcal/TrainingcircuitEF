import { senal } from '../../dominio/examenes/figuras'
import type { FiguraTest } from '../../dominio/examenes/tipos'
import { PROPORCION } from '../../dominio/teoria/lamina'
import { cartel } from '../Figura'

const ALTO = 100
const ANCHO = ALTO * PROPORCION
const MARGEN = 18

/** La misma imagen que sale en el papel. */
export function FiguraPregunta({ f }: { f: FiguraTest }) {
  if (f.tipo === 'ejercicio') return <img className="pregunta-figura" src={cartel(f.id)} alt="" loading="lazy" />
  const s = senal(f)
  if (!s) return null
  const { punto: [px, py], lado } = s.rotulo
  const [x, y] = [MARGEN + px * ANCHO, py * ALTO]
  const [x0, k] = lado === 'izquierda' ? [1, 1] : [ANCHO + MARGEN * 2 - 1, -1]
  const flecha = `M${x0} ${y}H${x - k}M${x - k * 5} ${y - 3}L${x} ${y}L${x - k * 5} ${y + 3}`
  return (
    <svg className="pregunta-figura" viewBox={`0 0 ${ANCHO + MARGEN * 2} ${ALTO}`} aria-hidden>
      <image href={s.imagen} x={MARGEN} width={ANCHO} height={ALTO} preserveAspectRatio="none" />
      <path d={flecha} fill="none" stroke="#fff" strokeWidth={3} /><path d={flecha} fill="none" stroke="#c4172c" strokeWidth={1.6} />
    </svg>
  )
}
