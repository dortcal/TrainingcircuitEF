import { encode } from 'uqr'

/** Con más módulos, un proyector o un móvil sencillo ya no leen bien el código. */
const MODULOS_LEGIBLES = 117

export interface DibujoQr { size: number; d: string }
/** Nada si el texto es demasiado largo para que el código se lea bien. */
export function trazaQr(t: string): DibujoQr | null {
  try {
    const { data, size } = encode(t, { ecc: 'L', border: 0 })
    return size <= MODULOS_LEGIBLES ? { size, d: data.flatMap((f, y) => f.map((v, x) => (v ? `M${x} ${y}h1v1h-1z` : ''))).join('') } : null
  } catch { return null }
}

export const Qr = ({ qr, texto, className }: { qr: DibujoQr; texto: string; className?: string }) => (
  <svg className={className} viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`} role="img" aria-label={texto} shapeRendering="crispEdges">
    <path d={`M-3-3h${qr.size + 6}v${qr.size + 6}h-${qr.size + 6}z`} fill="#fff" /><path d={qr.d} fill="#0b1b4d" />
  </svg>
)
