/** Circuitos del equipo: lo que se ve en pantalla, el guardado automático y la historia para deshacer. */
import { copiaDe, nuevoCircuito } from '../dominio/circuitos/operaciones'
import type { Circuito } from '../dominio/circuitos/tipos'
import { almacen, useAlmacen } from '../nucleo/almacen'
import { lee } from '../persistencia/migraciones'
import { abreRepositorio, type Repositorio } from '../persistencia/repositorio'

export interface Estado {
  listo: boolean
  /** Falso si el navegador no deja guardar: hay que avisar para que exporten. */
  permanente: boolean
  guardado: 'guardado' | 'guardando' | 'error'
  /** Del más reciente al más antiguo. */
  lista: Circuito[]
}
export const estado = almacen<Estado>({ listo: false, permanente: true, guardado: 'guardado', lista: [] })
const orden = (l: Circuito[]) => [...l].sort((a, b) => b.modificado.localeCompare(a.modificado))

let repo: Promise<Repositorio> | null = null
export function abre() {
  repo ??= abreRepositorio()
  return repo.then(async (r) => {
    const l = (await r.lista().catch(() => [])).map(lee).flatMap((x) => (x ? [x.circuito] : []))
    // lo creado mientras se abría el almacenamiento también cuenta
    estado.pon((e) => ({ ...e, listo: true, permanente: r.permanente, lista: orden([...e.lista, ...l.filter((x) => !e.lista.some((y) => y.id === x.id))]) }))
  })
}

const pendientes = new Map<string, Circuito>()
let reloj = 0
async function vuelca() {
  clearTimeout(reloj)
  if (!pendientes.size || !repo) return
  const l = [...pendientes.values()]
  pendientes.clear()
  try {
    const r = await repo
    await Promise.all(l.map((c) => r.guarda(c)))
    estado.pon((e) => ({ ...e, guardado: pendientes.size ? 'guardando' : 'guardado' }))
  } catch {
    for (const c of l) if (!pendientes.has(c.id)) pendientes.set(c.id, c)
    estado.pon((e) => ({ ...e, guardado: 'error' }))
  }
}
addEventListener('pagehide', () => void vuelca())
document.addEventListener('visibilitychange', () => document.hidden && void vuelca())

let pedido = false
export function guarda(c: Circuito) {
  estado.pon((e) => ({ ...e, guardado: 'guardando', lista: orden([c, ...e.lista.filter((x) => x.id !== c.id)]) }))
  pendientes.set(c.id, c)
  clearTimeout(reloj)
  reloj = window.setTimeout(() => void vuelca(), 350)
  if (!pedido) {
    pedido = true
    // pide al navegador que no borre los circuitos si le falta espacio
    void navigator.storage?.persist?.().catch(() => false)
  }
  return c
}

export const busca = (id: string) => estado.lee().lista.find((c) => c.id === id)
export const crea = (datos: Partial<Circuito> = {}) => guarda(nuevoCircuito(datos))
export const copia = (c: Circuito, cambios?: Partial<Circuito>) => guarda(copiaDe(c, cambios))

/** Borra y devuelve cómo recuperarlo. */
export function borra(id: string): () => void {
  const c = busca(id)
  pendientes.delete(id)
  estado.pon((e) => ({ ...e, lista: e.lista.filter((x) => x.id !== id) }))
  void repo?.then((r) => r.borra(id)).catch(() => {})
  return () => { if (c) guarda(c) }
}

// ---------------------------------------------------------------- edición con historia

interface Historia { atras: Circuito[]; adelante: Circuito[]; grupo?: string; cuando: number }
const historias = new Map<string, Historia>()
const historiaDe = (id: string) => {
  let h = historias.get(id)
  if (!h) historias.set(id, (h = { atras: [], adelante: [], cuando: 0 }))
  return h
}

/** Aplica un cambio. Los cambios seguidos del mismo `grupo` (teclear, mantener pulsado «más») se deshacen de una vez. */
export function edita(id: string, cambio: (c: Circuito) => Circuito, grupo?: string) {
  const c = busca(id)
  if (!c) return
  const n = cambio(c)
  if (n === c) return
  const h = historiaDe(id)
  const ahora = Date.now()
  if (!grupo || h.grupo !== grupo || ahora - h.cuando > 1500) h.atras = [...h.atras.slice(-59), c]
  h.adelante = []
  h.grupo = grupo
  h.cuando = ahora
  guarda({ ...n, modificado: new Date().toISOString() })
}
export function deshace(id: string) {
  const h = historiaDe(id)
  const c = busca(id)
  const p = h.atras.pop()
  if (!c || !p) return
  h.adelante.push(c)
  h.grupo = undefined
  guarda({ ...p, modificado: new Date().toISOString() })
}
export function rehace(id: string) {
  const h = historiaDe(id)
  const c = busca(id)
  const p = h.adelante.pop()
  if (!c || !p) return
  h.atras.push(c)
  h.grupo = undefined
  guarda({ ...p, modificado: new Date().toISOString() })
}
export const puede = (id: string) => ({ deshacer: historiaDe(id).atras.length > 0, rehacer: historiaDe(id).adelante.length > 0 })

export const useCircuitos = () => useAlmacen(estado)
