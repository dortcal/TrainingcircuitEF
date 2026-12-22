/**
 * Dónde se guardan los circuitos. La aplicación solo conoce esta interfaz: cambiar a un servidor o a una cuenta del
 * centro en el futuro es escribir otra implementación, sin tocar las pantallas.
 */
import type { Circuito } from '../dominio/circuitos/tipos'

/** Un circuito tal como queda guardado. `borrado` es la fecha en que se apartó a la papelera. */
export type Guardado = Circuito & { borrado?: string }

export interface Repositorio {
  /** Falso si lo guardado se pierde al cerrar la página. */
  readonly permanente: boolean
  lista(): Promise<unknown[]>
  guarda(c: Guardado): Promise<void>
  borra(id: string): Promise<void>
}

const BASE = 'training-ef'
const TABLA = 'circuitos'

const promesa = <T,>(r: IDBRequest<T>) => new Promise<T>((si, no) => {
  r.onsuccess = () => si(r.result)
  r.onerror = () => no(r.error)
})

async function enNavegador(): Promise<Repositorio> {
  const abre = indexedDB.open(BASE, 1)
  abre.onupgradeneeded = () => {
    if (!abre.result.objectStoreNames.contains(TABLA)) abre.result.createObjectStore(TABLA, { keyPath: 'id' })
  }
  const base = await promesa(abre)
  base.onversionchange = () => base.close()
  const tabla = (modo: IDBTransactionMode) => base.transaction(TABLA, modo).objectStore(TABLA)
  return {
    permanente: true,
    lista: () => promesa(tabla('readonly').getAll()),
    guarda: async (c) => void (await promesa(tabla('readwrite').put(c))),
    borra: async (id) => void (await promesa(tabla('readwrite').delete(id))),
  }
}

/** Navegación privada o almacenamiento bloqueado: se puede trabajar y exportar, pero no queda nada al cerrar. */
export function enMemoria(): Repositorio {
  const m = new Map<string, Guardado>()
  return {
    permanente: false,
    lista: async () => [...m.values()],
    guarda: async (c) => void m.set(c.id, c),
    borra: async (id) => void m.delete(id),
  }
}

export const abreRepositorio = (): Promise<Repositorio> =>
  new Promise<Repositorio>((si, no) => {
    enNavegador().then(si, no)
    setTimeout(() => no(new Error('El almacenamiento no responde')), 4000)
  }).catch(enMemoria)
