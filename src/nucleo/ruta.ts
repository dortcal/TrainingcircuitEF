/** Navegación por `#/…`: funciona en cualquier alojamiento estático y sin conexión, sin configurar el servidor. */
import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { movimientoReducido } from './medios'

export interface Ruta {
  /** Texto completo tras `#/`, para usarlo como clave. */
  clave: string
  pagina: string
  partes: string[]
  consulta: URLSearchParams
}

function lee(): Ruta {
  const [camino, consulta = ''] = location.hash.replace(/^#\/?/, '').split('?')
  const [pagina = '', ...partes] = camino.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p) } catch { return p }
  })
  return { clave: camino, pagina, partes, consulta: new URLSearchParams(consulta) }
}

/** Pantallas que siguen siendo la misma aunque cambie el resto de la dirección. */
export const CONTINUAS = new Set(['laboratorio', 'anatomia', 'acerca'])

let actual = lee()
const oyentes = new Set<() => void>()
const avisa = () => {
  const nueva = lee()
  if (nueva.clave === actual.clave && String(nueva.consulta) === String(actual.consulta)) return
  const cambiaPantalla = nueva.pagina !== actual.pagina || (!CONTINUAS.has(nueva.pagina) && nueva.clave !== actual.clave)
  const aplica = () => {
    actual = nueva
    flushSync(() => oyentes.forEach((f) => f()))
  }
  if (!cambiaPantalla || !document.startViewTransition || movimientoReducido() || document.hidden) return aplica()
  // Si se cambia de pantalla otra vez antes de que termine, el navegador descarta la transición y sigue adelante.
  const { ready, finished } = document.startViewTransition(aplica)
  ready.catch(() => {})
  finished.catch(() => {})
}
addEventListener('hashchange', avisa)
addEventListener('popstate', avisa)

export const useRuta = () =>
  useSyncExternalStore((f) => (oyentes.add(f), () => void oyentes.delete(f)), () => actual)

/** Dirección interna: `a('ejercicio', id)` es `#/ejercicio/id`. */
export const a = (...partes: string[]) => '#/' + partes.map(encodeURIComponent).join('/')

export function ve(destino: string, opciones: { reemplaza?: boolean } = {}) {
  if (opciones.reemplaza) history.replaceState(null, '', destino)
  else history.pushState(null, '', destino)
  avisa()
}

/** Cambia los filtros de la dirección sin crear una entrada nueva en el historial. */
export function consulta(cambio: Record<string, string | undefined>) {
  const q = new URLSearchParams(actual.consulta)
  for (const [k, v] of Object.entries(cambio)) v ? q.set(k, v) : q.delete(k)
  const s = String(q)
  ve(`#/${actual.clave}${s ? `?${s}` : ''}`, { reemplaza: true })
}
