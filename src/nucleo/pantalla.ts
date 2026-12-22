/** Pantalla encendida y a tamaño completo mientras se dirige la sesión. */
import { useEffect, useState } from 'react'

/** Evita que la tableta o el proyector se apaguen. El navegador suelta el bloqueo al cambiar de pestaña: se vuelve a pedir. */
export function useDespierta(activa: boolean) {
  useEffect(() => {
    if (!activa || !('wakeLock' in navigator)) return
    let bloqueo: WakeLockSentinel | null = null
    let fuera = false
    const pide = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const b = await navigator.wakeLock.request('screen')
        fuera ? void b.release() : (bloqueo = b)
      } catch { /* sin permiso o con poca batería: la sesión sigue igual */ }
    }
    void pide()
    document.addEventListener('visibilitychange', pide)
    return () => {
      fuera = true
      document.removeEventListener('visibilitychange', pide)
      void bloqueo?.release()
    }
  }, [activa])
}

/** `null` si el dispositivo no lo permite (los iPhone, por ejemplo). */
export function usePantallaCompleta(): { completa: boolean; cambia: () => void } | null {
  const [completa, setCompleta] = useState(() => !!document.fullscreenElement)
  useEffect(() => {
    const oye = () => setCompleta(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', oye)
    return () => document.removeEventListener('fullscreenchange', oye)
  }, [])
  if (!document.fullscreenEnabled) return null
  return { completa, cambia: () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}) }
}
