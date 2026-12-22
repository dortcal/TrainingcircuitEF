/**
 * Estudio: carga la figura una sola vez, reparte el motor entre todas las vistas de la aplicación y marca el
 * ritmo de los fotogramas. Solo se dibuja lo que se ve y ha cambiado.
 */
import type { Clip, Horneado } from '../movimiento/clip'
import { abrirFigura } from '../movimiento/esqueleto'
import { Escena } from './escena'
import { Horno, type Ayudante } from './horno'
import type { Encargo, Entrega } from './horno.worker'
import { Motor } from './motor'

export interface Dibujable {
  visible: boolean
  /** Avanza el tiempo y, si hace falta, dibuja. Devuelve si necesita otro fotograma. */
  fotograma: (dt: number, ahora: number) => boolean
}

const RAIZ = import.meta.env.BASE_URL

export class Estudio {
  readonly motor: Motor
  readonly horno: Horno
  /** Escala de resolución: baja sola si el equipo no llega a dibujar con fluidez. */
  calidad = 1
  private vistas = new Set<Dibujable>()
  private libres: Escena[] = []
  private id = 0
  private previo = 0
  private media = 16
  private cuenta = 0
  private subidas = 0

  constructor(figura: Uint8Array) {
    this.motor = new Motor()
    this.horno = new Horno(abrirFigura(figura))
    this.horno.ayudante = ayudante(figura)
    if (this.motor.lento) this.calidad = 0.6
    document.addEventListener('visibilitychange', () => !document.hidden && this.despierta())
    this.motor.lienzo.addEventListener('webglcontextrestored', () => this.despierta())
  }

  private static promesa: Promise<Estudio> | null = null
  /** Se crea la primera vez que una pantalla lo necesita. Falla si no hay WebGL. */
  static abre(): Promise<Estudio> {
    return (this.promesa ??= fetch(`${RAIZ}figura/figura.bin`)
      .then((r) => {
        if (!r.ok) throw new Error(`No se pudo descargar la figura (${r.status})`)
        return r.arrayBuffer()
      })
      .then((b) => new Estudio(new Uint8Array(b)))
      .catch((e) => {
        this.promesa = null
        throw e
      }))
  }

  /** Píxeles por punto de pantalla para una vista de ese tamaño. */
  densidad(w: number, h: number) {
    const d = Math.min(window.devicePixelRatio || 1, 2) * this.calidad
    return Math.min(d, Math.sqrt(2_600_000 / Math.max(1, w * h)))
  }

  /** Las escenas se reutilizan: cambiar de pantalla no obliga a compilar materiales ni a crear figuras de nuevo. */
  presta(): Escena {
    return this.libres.pop() ?? new Escena(this.motor, this.horno, { sombra: this.motor.lento ? 512 : 1024 })
  }
  recoge(e: Escena) {
    if (this.libres.length < 8) this.libres.push(e)
    else e.liberar()
  }

  entra(v: Dibujable) {
    this.vistas.add(v)
    this.despierta()
  }
  sale(v: Dibujable) {
    this.vistas.delete(v)
  }
  despierta() {
    if (this.id || document.hidden) return
    this.previo = 0
    this.id = requestAnimationFrame(this.tic)
  }

  private tic = (ahora: number) => {
    this.id = 0
    const real = this.previo ? ahora - this.previo : 16
    this.previo = ahora
    const dt = Math.min(0.1, real / 1000)
    let sigue = false
    for (const v of this.vistas) if (v.visible && v.fotograma(dt, ahora)) sigue = true
    if (!sigue || document.hidden) return
    this.regula(real)
    this.id = requestAnimationFrame(this.tic)
  }

  private regula(ms: number) {
    if (ms > 250) return
    this.media += (ms - this.media) * 0.06
    if (++this.cuenta < 45) return
    if (this.media > 25 && this.calidad > 0.5) {
      this.calidad = Math.max(0.5, this.calidad - 0.15)
      this.cuenta = 0
    } else if (this.media < 17.6 && this.calidad < 1 && this.cuenta > 420 && this.subidas < 2 && !this.motor.lento) {
      this.calidad = Math.min(1, this.calidad + 0.15)
      this.cuenta = 0
      this.subidas++
    }
  }
}

function ayudante(figura: Uint8Array): Ayudante | null {
  try {
    const w = new Worker(new URL('./horno.worker.ts', import.meta.url), { type: 'module' })
    const espera = new Map<number, { si: (h: Horneado[]) => void; no: (e: Error) => void }>()
    let n = 0
    const falla = (e: Error) => {
      for (const p of espera.values()) p.no(e)
      espera.clear()
    }
    w.onmessage = ({ data }: MessageEvent<Entrega>) => {
      const p = espera.get(data.n)
      espera.delete(data.n)
      if ('h' in data) p?.si(data.h)
      else p?.no(new Error(data.error))
    }
    w.onerror = () => falla(new Error('El cálculo en segundo plano no está disponible'))
    const envia = (m: Encargo) => w.postMessage(m)
    envia({ figura })
    return {
      pide: (id) => new Promise((si, no) => {
        espera.set(++n, { si, no })
        envia({ n, id })
      }),
    }
  } catch {
    return null
  }
}

/** Instante de la fase que se está viendo. */
export function faseEn(clip: Clip, t: number): number {
  const x = ((t % clip.dur) + clip.dur) % clip.dur
  let i = clip.fases.length - 1
  while (i > 0 && clip.fases[i].t > x + 1e-6) i--
  return i
}
