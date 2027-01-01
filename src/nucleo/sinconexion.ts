/** Copia de la aplicación en este dispositivo, para usarla en la cancha sin wifi. La guarda `herramientas/compilacion/trabajador.js`. */
import { almacen } from './almacen'
import { arranque } from './arranque'

export interface Copia {
  /** `no`: el navegador no lo permite o es la versión de desarrollo. `parcial`: arranca, pero faltan miniaturas o el PDF. */
  fase: 'no' | 'guardando' | 'parcial' | 'lista'
  hechos: number
  total: number
}
export const copia = almacen<Copia>({ fase: 'no', hechos: 0, total: 0 })

/** Pide lo que falte y va contando. Se puede repetir: solo descarga lo que no está. */
export async function completaCopia() {
  const { active } = await navigator.serviceWorker.ready
  const { port1, port2 } = new MessageChannel()
  port1.onmessage = ({ data }: MessageEvent<{ hechos: number; total: number; fin?: boolean }>) => {
    const fase = data.hechos >= data.total ? 'lista' : data.fin ? 'parcial' : 'guardando'
    copia.pon({ fase, hechos: data.hechos, total: data.total })
    if (data.fin) port1.close()
  }
  active?.postMessage('completa', [port2])
}

const ahorraDatos = () => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData

/**
 * Registra la copia. `hayVersion` recibe cómo pasar a la versión nueva: solo se recarga cuando alguien
 * lo pide, nunca en mitad de una clase.
 */
export async function preparaCopia(hayVersion: (actualiza: () => void) => void) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  // en la primera visita, antes que la copia va lo que se está viendo; después ya no hay prisa que respetar
  if (!navigator.serviceWorker.controller) await arranque()
  const registro = await navigator.serviceWorker.register('./sw.js')
  const comprueba = () => {
    const nueva = registro.waiting
    if (!nueva || !navigator.serviceWorker.controller) return
    hayVersion(() => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
      nueva.postMessage('actualiza')
    })
  }
  comprueba()
  registro.addEventListener('updatefound', () => {
    const nueva = registro.installing
    nueva?.addEventListener('statechange', () => { if (nueva.state === 'installed') comprueba() })
  })
  copia.pon((c) => ({ ...c, fase: 'guardando' }))
  await navigator.serviceWorker.ready
  if (ahorraDatos()) copia.pon((c) => ({ ...c, fase: 'parcial' }))
  else setTimeout(() => void completaCopia(), 3000)
}
