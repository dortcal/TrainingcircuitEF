/** Navegación por `#/…`: funciona en cualquier alojamiento estático y sin conexión, sin configurar el servidor. */
import { type MouseEvent, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { apunta, dePaso, estrena, pisa, type Parada } from './recorrido'
import { movimientoReducido } from './medios'

export interface Ruta {
  /** Texto completo tras `#/`, para usarlo como clave. */
  clave: string
  pagina: string
  partes: string[]
  consulta: URLSearchParams
  /** Por dónde se ha llegado hasta aquí. */
  parada: Parada
}

function lee(parada: Parada): Ruta {
  const [camino, consulta = ''] = location.hash.replace(/^#\/?/, '').split('?')
  const [pagina = '', ...partes] = camino.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p) } catch { return p }
  })
  return { clave: camino, pagina, partes, consulta: new URLSearchParams(consulta), parada }
}

/** Pantallas que siguen siendo la misma aunque cambie el resto de la dirección. */
export const CONTINUAS = new Set(['laboratorio', 'anatomia', 'acerca', 'apuntes'])

let actual = lee(dePaso() ?? estrena())
const oyentes = new Set<() => void>()
/** Un doble toque en «Volver» retrocede una sola vez: si no, podría salirse de la aplicación. */
let retrocede = false
const atras = () => {
  if (retrocede) return
  retrocede = true
  history.back()
}
const avisa = () => {
  const nueva = lee(dePaso() ?? estrena())
  if (nueva.parada.id === actual.parada.id && nueva.clave === actual.clave && String(nueva.consulta) === String(actual.consulta)) return void (retrocede = false)
  const cambiaPantalla = nueva.pagina !== actual.pagina || (!CONTINUAS.has(nueva.pagina) && nueva.clave !== actual.clave)
  const aplica = () => {
    actual = nueva
    retrocede = false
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
  if (opciones.reemplaza || destino === location.hash) pisa(destino)
  else apunta(destino)
  avisa()
}

/** Pantalla de la que cuelga cada una, para quien entra directamente por un enlace y no tiene adónde retroceder. */
const MADRE: Record<string, string> = { ejercicio: 'biblioteca', laboratorio: 'circuitos', sesion: 'circuitos' }
const madre = (r: Ruta) => a(...[MADRE[r.pagina] ?? (r.partes.length && r.pagina !== 'compartir' ? r.pagina : '')].filter(Boolean))

/** Dirección a la que lleva el botón de volver. */
export const anterior = (r: Ruta) => r.parada.de ?? madre(r)

/** Vuelve a la pantalla anterior tal como estaba, sin salir nunca de la aplicación. */
export function vuelve() {
  if (actual.parada.de !== undefined) atras()
  else ve(madre(actual), { reemplaza: true })
}

/** Para los enlaces que cierran una pantalla: retroceden en vez de apilar otra, y así «Volver» no reabre lo que se cerró. */
export const regresa = (destino: string) => (e: MouseEvent) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  if (actual.parada.de === destino) atras()
  else ve(destino, { reemplaza: true })
}

/** Cambia los filtros de la dirección sin crear una entrada nueva en el historial. */
export function consulta(cambio: Record<string, string | undefined>) {
  const q = new URLSearchParams(actual.consulta)
  for (const [k, v] of Object.entries(cambio)) v ? q.set(k, v) : q.delete(k)
  const s = String(q)
  ve(`#/${actual.clave}${s ? `?${s}` : ''}`, { reemplaza: true })
}
