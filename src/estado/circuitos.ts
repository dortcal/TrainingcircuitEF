/** Circuitos del equipo: lo que se ve en pantalla, el guardado automático y la historia para deshacer. */
import { copiaDe, nuevoCircuito } from '../dominio/circuitos/operaciones'
import type { Circuito } from '../dominio/circuitos/tipos'
import { almacen, useAlmacen } from '../nucleo/almacen'
import { lee } from '../persistencia/migraciones'
import { abreRepositorio, type Guardado, type Repositorio } from '../persistencia/repositorio'

export interface Estado {
  listo: boolean
  /** Falso si el navegador no deja guardar: hay que avisar para que exporten. */
  permanente: boolean
  guardado: 'guardado' | 'guardando' | 'error'
  /** Del más reciente al más antiguo. */
  lista: Circuito[]
  /** Borrados hace menos de `DIAS_PAPELERA` días, que aún se pueden recuperar. */
  papelera: Borrado[]
}
export interface Borrado { circuito: Circuito; cuando: string }
export const DIAS_PAPELERA = 30

export const estado = almacen<Estado>({ listo: false, permanente: true, guardado: 'guardado', lista: [], papelera: [] })
const orden = (l: Circuito[]) => [...l].sort((a, b) => b.modificado.localeCompare(a.modificado))

let repo: Promise<Repositorio> | null = null
export function abre() {
  repo ??= abreRepositorio()
  return repo.then(async (r) => {
    const lista: Circuito[] = []
    const papelera: Borrado[] = []
    const limite = Date.now() - DIAS_PAPELERA * 86_400_000
    for (const dato of await r.lista().catch(() => [])) {
      const circuito = lee(dato)?.circuito
      if (!circuito) continue
      const cuando = (dato as Partial<Guardado>).borrado
      if (!cuando) lista.push(circuito)
      else if (Date.parse(cuando) > limite) papelera.push({ circuito, cuando })
      else void r.borra(circuito.id).catch(() => {})
    }
    papelera.sort((a, b) => b.cuando.localeCompare(a.cuando))
    // lo creado mientras se abría el almacenamiento también cuenta
    estado.pon((e) => ({ ...e, listo: true, permanente: r.permanente, papelera, lista: orden([...e.lista, ...lista.filter((x) => !e.lista.some((y) => y.id === x.id))]) }))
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

/** Lo aparta de la lista. Se puede recuperar durante `DIAS_PAPELERA` días. */
export function borra(id: string) {
  const circuito = busca(id)
  if (!circuito) return
  const cuando = new Date().toISOString()
  pendientes.delete(id)
  estado.pon((e) => ({ ...e, lista: e.lista.filter((x) => x.id !== id), papelera: [{ circuito, cuando }, ...e.papelera] }))
  void repo?.then((r) => r.guarda({ ...circuito, borrado: cuando })).catch(() => {})
}
const sacaDePapelera = (id: string) => {
  const b = estado.lee().papelera.find((x) => x.circuito.id === id)
  estado.pon((e) => ({ ...e, papelera: e.papelera.filter((x) => x !== b) }))
  return b?.circuito
}
export function recupera(id: string) {
  const c = sacaDePapelera(id)
  if (c) guarda(c)
}
export function borraDelTodo(id: string) {
  if (sacaDePapelera(id)) void repo?.then((r) => r.borra(id)).catch(() => {})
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
