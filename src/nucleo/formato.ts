/** Textos de cantidades, tiempos y listas en español. */
const NB = '\u00a0'

/** 95 → «1 min 35 s»; 1200 → «20 min». */
export function duracion(segundos: number): string {
  const s = Math.max(0, Math.round(segundos))
  if (s < 60) return `${s}${NB}s`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m}${NB}min ${s % 60}${NB}s` : `${m}${NB}min`
}
/** Minutos redondeados, para duraciones de sesión. */
export const minutos = (segundos: number) => `${Math.max(1, Math.round(segundos / 60))}${NB}min`

/** 95 → «1:35». */
export function reloj(segundos: number): string {
  const s = Math.max(0, Math.ceil(segundos - 1e-6))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const plural = (n: number, uno: string, varios = `${uno}s`) => `${n}${NB}${n === 1 ? uno : varios}`

const LISTA = new Intl.ListFormat('es', { type: 'conjunction' })
export const lista = (l: string[]) => LISTA.format(l)

export const porcentaje = (x: number) => `${Math.round(x * 100)}${NB}%`

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

const FECHA = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' })
export const fecha = (iso: string) => FECHA.format(new Date(iso))

const HACE = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
export function hace(iso: string): string {
  const s = (new Date(iso).getTime() - Date.now()) / 1000
  if (s > -60) return 'ahora mismo'
  if (s > -3600) return HACE.format(Math.round(s / 60), 'minute')
  if (s > -86400) return HACE.format(Math.round(s / 3600), 'hour')
  if (s > -86400 * 7) return HACE.format(Math.round(s / 86400), 'day')
  return `el ${fecha(iso)}`
}

/** Nombre de archivo a partir de un título. */
export const nombreArchivo = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60) || 'circuito'
