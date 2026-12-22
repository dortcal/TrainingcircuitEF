/** Preferencias del dispositivo. */
import { useSyncExternalStore } from 'react'

export const REDUCIDO = '(prefers-reduced-motion: reduce)'
export const movimientoReducido = () => matchMedia(REDUCIDO).matches

export const useMedia = (consulta: string) =>
  useSyncExternalStore((f) => {
    const m = matchMedia(consulta)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, () => matchMedia(consulta).matches)
