/**
 * El recorrido por la aplicación. Cada entrada del historial del navegador lleva escrito de qué pantalla viene, y aquí se
 * recuerda por dónde iba. Con eso el botón «Volver» sabe si puede retroceder y cada pantalla reaparece donde se dejó.
 */
export interface Parada {
  id: string
  /** Dirección anterior dentro de la aplicación. Falta si se entró directamente aquí. */
  de?: string
}
/** Dónde se dejó una pantalla: altura de la página, la del contenido (en el laboratorio se desplaza por su cuenta) y enlace por el que se salió. */
interface Sitio { pagina: number; contenido: number; enlace?: { a: string; n: number; alto: number } }

const CLAVE = 'tef.recorrido'
const sitios = new Map<string, Sitio>()
try { for (const [id, s] of JSON.parse(sessionStorage.getItem(CLAVE) ?? '[]')) sitios.set(id, s) } catch { /* se empieza sin recuerdos */ }

const nueva = (de?: string): Parada => ({ id: Math.random().toString(36).slice(2), de })
const direccion = () => location.hash || '#/'
const contenido = () => document.getElementById('contenido')
const enlacesA = (destino: string) => [...(contenido()?.querySelectorAll('a') ?? [])].filter((x) => x.getAttribute('href') === destino)
const mira = () => {
  if (!parada) return
  const a = direccion()
  const l = a === aqui ? [] : enlacesA(a)
  // El mismo ejercicio puede salir varias veces en una pantalla: cuenta el que se ha pulsado.
  const n = Math.max(0, l.indexOf(document.activeElement as HTMLAnchorElement))
  sitios.set(parada.id, { pagina: scrollY, contenido: contenido()?.scrollTop ?? 0, enlace: l[n] && { a, n, alto: l[n].getBoundingClientRect().top } })
}

let parada: Parada | undefined
let aqui = direccion()

// El navegador intenta recolocar la página antes de que esté dibujada; se hace a mano cuando ya lo está.
history.scrollRestoration = 'manual'
addEventListener('pagehide', () => {
  mira()
  try { sessionStorage.setItem(CLAVE, JSON.stringify([...sitios].slice(-60))) } catch { /* al recargar se empezará por arriba */ }
})

function llega(p: Parada) {
  if (p.id !== parada?.id) mira() // la dirección ya es la nueva, pero en pantalla sigue la anterior
  parada = p
  aqui = direccion()
  return p
}

/** La parada escrita en la entrada actual del historial, si la tiene. */
export function dePaso(): Parada | undefined {
  const p = (history.state as { parada?: Parada } | null)?.parada
  return p && llega(p)
}

/** Los enlaces normales crean entradas sin anotar: se anotan al llegar. Pulsar el de la pantalla abierta no cuenta como paso. */
export function estrena(): Parada {
  const p = parada && direccion() === aqui ? parada : nueva(parada && aqui)
  history.replaceState({ parada: p }, '')
  return llega(p)
}

export function apunta(destino: string) {
  history.pushState({ parada: nueva(aqui) }, '', destino)
}

/** Cambia la dirección de la entrada actual. Si pasa a ser otra pantalla, el sitio guardado deja de valer. */
export function pisa(destino: string) {
  if (destino.split('?')[0] !== aqui.split('?')[0] && parada) sitios.delete(parada.id)
  history.replaceState({ parada }, '', destino)
}

/** Recoloca la pantalla donde se dejó y devuelve el enlace por el que se salió. `undefined` si es la primera vez que se pisa. */
export function recoloca(id: string): { enlace?: HTMLElement } | undefined {
  const s = sitios.get(id)
  if (!s) return
  const enlace = s.enlace && enlacesA(s.enlace.a)[s.enlace.n]
  const limite = performance.now() + 1500
  let puesta: number | undefined
  let quieta = 0
  const pon = () => {
    // Si alguien ya ha movido la página, manda su mano.
    if (parada?.id !== id || (puesta !== undefined && Math.abs(scrollY - puesta) > 2)) return
    const antes = scrollY
    if (puesta === undefined) {
      scrollTo(0, s.pagina)
      contenido()?.scrollTo(0, s.contenido)
    } else if (enlace && !s.contenido) scrollBy(0, enlace.getBoundingClientRect().top - s.enlace!.alto)
    else scrollTo(0, s.pagina)
    // Las tarjetas que no se ven tienen una altura estimada, y al recargar la pantalla tarda en completarse: se corrige hasta que se asienta.
    quieta = puesta !== undefined && Math.abs(scrollY - antes) < 1 && (enlace || scrollY >= s.pagina - 2) ? quieta + 1 : 0
    puesta = scrollY
    if (quieta < 5 && performance.now() < limite) requestAnimationFrame(pon)
  }
  pon()
  return { enlace }
}
