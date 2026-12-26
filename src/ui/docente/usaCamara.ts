/** La cámara y el lector de hojas. Las imágenes se miran y se olvidan: ni se guardan ni salen del dispositivo. */
import { type RefObject, useEffect, useRef, useState } from 'react'
import type { Respuesta } from '../../lector/vista'

export type Fallo = 'permiso' | 'bloqueada' | 'no-hay' | 'ocupada'
export interface EstadoCamara {
  lista: boolean
  fallo: Fallo | null
  /** Más de una cámara: la del portátil y un visualizador, por ejemplo. */
  varias: boolean
  otra: () => void
  /** Nada si la cámara no tiene luz. */
  luz: { encendida: boolean; cambia: () => void } | null
  reintenta: () => void
}

type ConPolitica = Document & { featurePolicy?: { allowsFeature: (x: string) => boolean } }
const fallo = (x: unknown): Fallo => {
  const { name } = x as DOMException
  if (name === 'NotAllowedError' || name === 'SecurityError') return (document as ConPolitica).featurePolicy?.allowsFeature('camera') === false ? 'bloqueada' : 'permiso'
  return name === 'NotReadableError' || name === 'AbortError' ? 'ocupada' : 'no-hay'
}

export function useCamara(video: RefObject<HTMLVideoElement | null>): EstadoCamara {
  const [estado, setEstado] = useState<Pick<EstadoCamara, 'lista' | 'fallo'>>({ lista: false, fallo: null })
  const [camaras, setCamaras] = useState<string[]>([])
  const [cual, setCual] = useState<string | null>(null)
  const [intento, setIntento] = useState(0)
  const [visible, setVisible] = useState(!document.hidden)
  const [luz, setLuz] = useState<boolean | null>(null)
  const pista = useRef<MediaStreamTrack | null>(null)

  useEffect(() => {
    const oye = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', oye)
    return () => document.removeEventListener('visibilitychange', oye)
  }, [])

  useEffect(() => {
    // al cambiar de pestaña o de aplicación la cámara se apaga de verdad
    if (!visible) return
    let vive = true
    let flujo: MediaStream | null = null
    const enciende = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setEstado({ lista: false, fallo: 'no-hay' })
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(cual ? { deviceId: { exact: cual } } : { facingMode: { ideal: 'environment' } }), width: { ideal: 1920 }, height: { ideal: 1080 } } })
        const v = video.current
        if (!vive || !v) return flujo.getTracks().forEach((t) => t.stop())
        const [t] = flujo.getVideoTracks()
        pista.current = t
        v.srcObject = flujo
        await v.play().catch(() => {})
        setEstado({ lista: true, fallo: null })
        setLuz((t.getCapabilities?.() as { torch?: boolean } | undefined)?.torch ? false : null)
        const l = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput' && d.deviceId).map((d) => d.deviceId)
        if (vive) setCamaras(l)
      } catch (x) {
        if (vive) setEstado({ lista: false, fallo: fallo(x) })
      }
    }
    void enciende()
    return () => {
      vive = false
      flujo?.getTracks().forEach((t) => t.stop())
      pista.current = null
      setEstado({ lista: false, fallo: null })
    }
  }, [cual, intento, visible, video])

  return {
    ...estado,
    varias: camaras.length > 1,
    otra: () => {
      const actual = pista.current?.getSettings().deviceId ?? ''
      setCual(camaras[(camaras.indexOf(actual) + 1) % camaras.length])
    },
    luz: luz === null ? null : {
      encendida: luz,
      cambia: () => { void pista.current?.applyConstraints({ advanced: [{ torch: !luz } as MediaTrackConstraintSet] }).then(() => setLuz(!luz), () => setLuz(null)) },
    },
    reintenta: () => setIntento((n) => n + 1),
  }
}

/** Lee imágenes de una en una en otro hilo. */
export function abreLector() {
  const obrero = new Worker(new URL('../../lector/obrero.ts', import.meta.url), { type: 'module' })
  let responde: ((r: Respuesta) => void) | null = null
  obrero.addEventListener('message', (ev: MessageEvent<Respuesta>) => responde?.(ev.data))
  obrero.addEventListener('error', () => responde?.({ vista: null, vistas: 0 }))
  return {
    lee(l: HTMLCanvasElement): Promise<Respuesta> {
      const { width: w, height: h } = l
      const { data: { buffer } } = l.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h)
      return new Promise((si) => {
        responde = si
        obrero.postMessage({ w, h, puntos: buffer }, [buffer])
      })
    },
    cierra: () => obrero.terminate(),
  }
}

/** Copia una imagen en el lienzo sin pasar de `max` puntos de lado. */
export function pinta(l: HTMLCanvasElement, i: CanvasImageSource, w: number, h: number, max: number) {
  const k = Math.min(1, max / Math.max(w, h))
  l.width = Math.round(w * k)
  l.height = Math.round(h * k)
  l.getContext('2d', { willReadFrequently: true })!.drawImage(i, 0, 0, l.width, l.height)
}
