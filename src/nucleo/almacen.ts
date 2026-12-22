/** Estado compartido mínimo: un valor inmutable y quien quiera enterarse de sus cambios. */
import { useSyncExternalStore } from 'react'

export interface Almacen<T> {
  lee: () => T
  pon: (cambio: T | ((antes: T) => T)) => void
  escucha: (f: () => void) => () => void
}

export function almacen<T>(inicial: T): Almacen<T> {
  let valor = inicial
  const oyentes = new Set<() => void>()
  return {
    lee: () => valor,
    pon(cambio) {
      const nuevo = typeof cambio === 'function' ? (cambio as (antes: T) => T)(valor) : cambio
      if (Object.is(nuevo, valor)) return
      valor = nuevo
      oyentes.forEach((f) => f())
    },
    escucha(f) {
      oyentes.add(f)
      return () => void oyentes.delete(f)
    },
  }
}

export const useAlmacen = <T,>(a: Almacen<T>) => useSyncExternalStore(a.escucha, a.lee)
