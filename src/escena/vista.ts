/** Una vista: lienzo 2D en la página que muestra una demostración, con su tiempo, su cámara y sus gestos. */
import type { Clip, Contraccion } from '../movimiento/clip'
import { AIRE, type Comun, type Escena, LABORATORIO, type Papeles, PISTA, type Util } from './escena'
import { type Dibujable, type Estudio, faseEn } from './estudio'
import { piezaEn } from './seleccion'

export type Modo = 'pista' | 'laboratorio' | 'aire'

export interface AjustesVista {
  modo: Modo
  /** Color de la línea pintada en el suelo. */
  linea?: string
  margen: number
  /** Cámara propia en lugar de la del ejercicio. */
  az?: number
  el?: number
  comun?: Comun
  /** Ver la musculatura en lugar de la figura vestida. */
  musculos: boolean
  papeles?: Papeles
  anda: boolean
  velocidad: number
  /** Márgenes tapados por paneles, en puntos: arriba, derecha, abajo, izquierda. */
  tapado?: [number, number, number, number]
  /** Fotogramas por segundo como máximo. */
  fps?: number
}
const BASE: AjustesVista = { modo: 'pista', margen: 1.15, musculos: false, anda: true, velocidad: 1 }

const TRABAJO: Record<Contraccion, number> = { concentrica: 1, excentrica: 0.82, isometrica: 0.92, ciclica: 0.92, transicion: 0.5 }
const NADA: Papeles = { principales: [], secundarios: [], estira: [] }
const suave = (k: number) => k * k * (3 - 2 * k)

export class Vista implements Dibujable {
  readonly escena: Escena
  readonly lienzo: HTMLCanvasElement
  readonly estudio: Estudio
  visible = true
  clip: Clip | null = null
  t = 0
  a: AjustesVista
  alTiempo: ((t: number, dur: number) => void) | null = null
  /** Al pintar el primer fotograma de una demostración: hasta entonces, la página conserva su imagen fija. */
  alMostrar: ((clip: Clip) => void) | null = null
  /** Tras cada dibujo, para colocar rótulos sobre la figura. */
  alPintar: (() => void) | null = null
  private ctx: CanvasRenderingContext2D
  private sucia = true
  private reencuadra = true
  private pedido = 0
  private estreno = false
  /** 0 vestida, 1 musculatura. */
  private k: number
  private fuerza = 0.9
  /** Giro y acercamiento de la persona sobre la cámara propuesta. */
  private giro = { az: 0, el: 0, zoom: 1, sube: 0 }
  private meta = { az: 0, el: 0, zoom: 1, sube: 0 }
  private inercia = 0
  private acumulado = 0
  private fantasma: HTMLCanvasElement | null = null
  private util: Util | undefined
  private ro: ResizeObserver
  private io: IntersectionObserver
  private w = 0
  private h = 0
  private punteros = new Map<number, { x: number; y: number }>()

  constructor(estudio: Estudio, lienzo: HTMLCanvasElement, ajustes: Partial<AjustesVista> = {}) {
    this.estudio = estudio
    this.lienzo = lienzo
    this.a = { ...BASE, ...ajustes }
    this.k = this.a.musculos ? 1 : 0
    this.ctx = lienzo.getContext('2d')!
    this.escena = estudio.presta()
    this.escena.resalta(null)
    this.pintaAmbiente()
    this.ro = new ResizeObserver(() => this.mide())
    this.ro.observe(lienzo)
    this.io = new IntersectionObserver((e) => {
      this.visible = e[e.length - 1].isIntersecting
      if (this.visible) this.despierta()
    }, { rootMargin: '80px' })
    this.io.observe(lienzo)
    this.mide()
    estudio.entra(this)
  }

  private mide() {
    const w = this.lienzo.clientWidth
    const h = this.lienzo.clientHeight
    if (!w || !h || (w === this.w && h === this.h)) return
    this.w = w
    this.h = h
    this.reencuadra = true
    this.despierta()
  }
  despierta() {
    this.sucia = true
    this.estudio.despierta()
  }
  private pintaAmbiente() {
    this.escena.ambiente(this.a.modo === 'aire' ? AIRE : this.a.modo === 'laboratorio' ? LABORATORIO : PISTA)
    if (this.a.modo === 'pista') this.escena.mezclaAmbiente(this.k)
    this.escena.colorLinea(this.a.linea ?? '#ffd21f')
  }

  /** Carga una demostración. `desde` permite arrancar justo en el instante de su miniatura. */
  async muestra(clip: Clip, desde?: number) {
    if (clip === this.clip) return
    const n = ++this.pedido
    await this.estudio.horno.pedir(clip)
    if (n !== this.pedido) return
    this.clip = clip
    this.escena.cargar(clip)
    this.t = desde ?? (this.a.anda ? 0 : (clip.poses?.[0] ?? 0))
    this.escena.papeles(this.a.papeles ?? NADA)
    for (const x of this.escena.actores) x.transicion(this.k)
    this.fantasma = null
    this.giro = { az: 0, el: 0, zoom: 1, sube: 0 }
    this.meta = { ...this.giro }
    this.reencuadra = true
    this.estreno = true
    this.despierta()
  }

  ajusta(cambio: Partial<AjustesVista>) {
    const antes = this.a
    this.a = { ...antes, ...cambio }
    if (cambio.modo !== undefined && cambio.modo !== antes.modo || cambio.linea !== undefined && cambio.linea !== antes.linea) this.pintaAmbiente()
    if (cambio.papeles && cambio.papeles !== antes.papeles) this.escena.papeles(cambio.papeles)
    if (['margen', 'az', 'el', 'comun', 'tapado'].some((k) => k in cambio && cambio[k as keyof AjustesVista] !== antes[k as keyof AjustesVista])) this.reencuadra = true
    this.despierta()
  }

  /** Va a un instante concreto. */
  pon(t: number) {
    this.t = t
    this.fantasma = null
    this.despierta()
    this.alTiempo?.(t, this.clip?.dur ?? 1)
  }

  // ---------------------------------------------------------------- gestos

  /** Arrastrar gira la figura; dos dedos acercan; doble toque vuelve a la vista propuesta. */
  escucha(opciones: { alTocar?: (x: number, y: number) => void } = {}) {
    const l = this.lienzo
    l.style.touchAction = 'pan-y'
    let movido = 0
    let separa = 0
    const baja = (e: PointerEvent) => {
      l.setPointerCapture(e.pointerId)
      this.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY })
      movido = 0
      this.inercia = 0
      if (this.punteros.size === 2) separa = this.separacion()
    }
    const mueve = (e: PointerEvent) => {
      const p = this.punteros.get(e.pointerId)
      if (!p) return
      const dx = e.clientX - p.x
      const dy = e.clientY - p.y
      this.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (this.punteros.size === 2) {
        const s = this.separacion()
        this.acerca(s / separa)
        separa = s
      } else {
        movido += Math.abs(dx) + Math.abs(dy)
        this.gira(-dx * 0.45, e.pointerType === 'touch' ? 0 : dy * 0.28)
        this.inercia = -dx * 0.45
      }
    }
    const sube = (e: PointerEvent) => {
      const toque = this.punteros.size === 1 && movido < 6 && e.type === 'pointerup'
      this.punteros.delete(e.pointerId)
      if (toque) {
        const r = l.getBoundingClientRect()
        opciones.alTocar?.(e.clientX - r.left, e.clientY - r.top)
      }
      this.despierta()
    }
    const vuelve = () => this.recoloca()
    const rueda = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      this.acerca(Math.exp(-e.deltaY * 0.01))
    }
    l.addEventListener('pointerdown', baja)
    l.addEventListener('pointermove', mueve)
    l.addEventListener('pointerup', sube)
    l.addEventListener('pointercancel', sube)
    l.addEventListener('dblclick', vuelve)
    l.addEventListener('wheel', rueda, { passive: false })
  }
  private separacion() {
    const [a, b] = [...this.punteros.values()]
    return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))
  }
  gira(az: number, el = 0) {
    this.meta.az += az
    const base = this.a.el ?? this.clip?.camara?.elevacion ?? 9
    this.meta.el = Math.min(62 - base, Math.max(-6 - base, this.meta.el + el))
    this.despierta()
  }
  acerca(f: number) {
    this.meta.zoom = Math.min(2.6, Math.max(0.75, this.meta.zoom * f))
    this.despierta()
  }
  /** Lleva la cámara a un azimut absoluto por el camino más corto. `alto` es la altura a la que se mira. */
  mira(az: number, el?: number, zoom = 1, alto?: number) {
    const base = this.a.az ?? this.clip?.camara?.azimut ?? 35
    let d = az - base - this.meta.az
    d = ((((d + 180) % 360) + 360) % 360) - 180
    this.meta.az += d
    if (el !== undefined) this.meta.el = el - (this.a.el ?? this.clip?.camara?.elevacion ?? 9)
    this.meta.zoom = zoom
    this.meta.sube = alto === undefined ? 0 : alto - this.escena.objetivo.y
    this.despierta()
  }
  recoloca() {
    this.meta = { az: Math.round(this.meta.az / 360) * 360, el: 0, zoom: 1, sube: 0 }
    this.inercia = 0
    this.despierta()
  }

  // ---------------------------------------------------------------- fotograma

  fotograma(dt: number, ahora: number): boolean {
    const c = this.clip
    if (!c || !this.w) return false
    const viva = this.a.anda
    const kMeta = this.a.musculos ? 1 : 0
    const mueve = Math.abs(this.k - kMeta) > 1e-3
    const g = this.giro
    const m = this.meta
    if (this.inercia && !this.punteros.size) {
      m.az += this.inercia
      this.inercia *= Math.exp(-dt * 5)
      if (Math.abs(this.inercia) < 0.02) this.inercia = 0
    }
    const camara = Math.abs(g.az - m.az) + Math.abs(g.el - m.el) + (Math.abs(g.zoom - m.zoom) + Math.abs(g.sube - m.sube)) * 40 > 0.02 || this.inercia !== 0
    if (!viva && !mueve && !camara && !this.sucia && !this.reencuadra) return false

    const fps = this.a.fps ?? (this.estudio.motor.lento ? 20 : 0)
    this.acumulado += dt
    if (fps && this.acumulado < 1 / fps - 0.004 && !this.sucia) return true
    const paso = this.acumulado
    this.acumulado = 0
    this.sucia = false

    if (viva) {
      const antes = Math.floor(this.t / c.dur)
      this.t += paso * this.a.velocidad
      if (c.corte && Math.floor(this.t / c.dur) !== antes) this.guardaFantasma()
      this.alTiempo?.(this.t, c.dur)
    }
    if (mueve) {
      // El «escáner» recorre el cuerpo de pies a cabeza en algo menos de un segundo.
      this.k = kMeta > this.k ? Math.min(1, this.k + paso / 0.85) : Math.max(0, this.k - paso / 0.85)
      const v = suave(this.k)
      for (const x of this.escena.actores) x.transicion(this.k <= 0 ? 0 : this.k >= 1 ? 1 : v)
      if (this.a.modo === 'pista') this.escena.mezclaAmbiente(v)
    }
    const q = 1 - Math.exp(-paso * 11)
    g.az += (m.az - g.az) * q
    g.el += (m.el - g.el) * q
    g.zoom += (m.zoom - g.zoom) * q
    g.sube += (m.sube - g.sube) * q

    const d = this.estudio.densidad(this.w, this.h)
    const W = Math.max(1, Math.round(this.w * d))
    const H = Math.max(1, Math.round(this.h * d))
    if (this.lienzo.width !== W || this.lienzo.height !== H) this.lienzo.width = W, this.lienzo.height = H
    const tp = this.a.tapado
    this.util = tp ? { x: tp[3] * d, y: tp[0] * d, w: W - (tp[1] + tp[3]) * d, h: H - (tp[0] + tp[2]) * d } : undefined
    if (this.util && (this.util.w < 60 || this.util.h < 60)) this.util = undefined
    if (this.reencuadra) {
      const u = this.util ?? { w: W, h: H }
      this.escena.encuadrar(u.w / u.h, this.a.margen, this.a.az ?? c.camara?.azimut ?? 35, this.a.el ?? c.camara?.elevacion ?? 9, this.a.comun)
      this.reencuadra = false
    }
    this.escena.poner(this.t)
    this.vida(ahora)
    if (this.k > 0) {
      const f = c.fases[faseEn(c, this.t)]
      this.fuerza += (TRABAJO[f?.tipo ?? 'ciclica'] - this.fuerza) * (viva ? 1 - Math.exp(-paso * 9) : 1)
      this.escena.intensidad(this.fuerza)
    }
    this.escena.colocarCamara(this.escena.azimut + g.az, this.escena.elevacion + g.el, 1 / g.zoom, g.sube)
    this.pinta(W, H, paso)
    if (this.estreno) {
      this.estreno = false
      this.alMostrar?.(c)
    }
    this.alPintar?.()
    return viva || camara || mueve || !!this.fantasma
  }

  private desvanece = 0
  private guardaFantasma() {
    const f = document.createElement('canvas')
    f.width = this.lienzo.width
    f.height = this.lienzo.height
    if (!f.width) return
    f.getContext('2d')!.drawImage(this.lienzo, 0, 0)
    this.fantasma = f
    this.desvanece = 1
  }
  private pinta(W: number, H: number, dt: number) {
    this.escena.dibuja(W, H, this.util)
    this.estudio.motor.copia(this.ctx, W, H)
    if (!this.fantasma) return
    this.desvanece -= dt / 0.32
    if (this.desvanece <= 0) return void (this.fantasma = null)
    this.ctx.globalAlpha = suave(this.desvanece)
    this.ctx.drawImage(this.fantasma, 0, 0, W, H)
    this.ctx.globalAlpha = 1
  }

  /** Parpadeo y mirada: pequeños gestos que hacen que la figura no parezca un muñeco. */
  private vida(ahora: number) {
    this.escena.actores.forEach((x, i) => {
      const s = ahora / 1000 + i * 1.7
      const ciclo = 3.4 + 1.3 * Math.sin(Math.floor(s / 4) * 12.9)
      const u = s % ciclo
      x.parpadeo(u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0)
      x.mirada(0.05 * Math.sin(s * 0.7), 0.03 * Math.sin(s * 0.43))
    })
  }

  /** Una imagen fija del instante pedido, sin alterar la reproducción. */
  imagen(t: number, w: number, h: number, destino: CanvasRenderingContext2D, opciones: { margen?: number; az?: number; el?: number; sombra?: boolean } = {}) {
    const c = this.clip
    if (!c) return
    this.escena.encuadrar(w / h, opciones.margen ?? this.a.margen, opciones.az ?? this.a.az ?? c.camara?.azimut ?? 35, opciones.el ?? this.a.el ?? c.camara?.elevacion ?? 9, this.a.comun)
    this.escena.poner(t)
    this.escena.actores.forEach((x) => x.parpadeo(0))
    this.escena.colocarCamara()
    this.escena.dibuja(w, h, undefined, opciones.sombra)
    this.estudio.motor.copia(destino, w, h)
    this.reencuadra = true
    this.sucia = true
  }

  // ---------------------------------------------------------------- anatomía

  /** Pieza muscular bajo un punto del lienzo. */
  pieza(x: number, y: number) {
    const { width: W, height: H } = this.lienzo
    return this.w && this.clip ? piezaEn(this.escena, Math.floor((x / this.w) * W), Math.floor((y / this.h) * H), W, H, this.util) : Promise.resolve(null)
  }
  /** Dónde queda un músculo en el lienzo. */
  sitio(ref: string, azimut: number): { x: number; y: number } | null {
    const v = this.escena.ancla(ref, azimut)?.project(this.escena.camera)
    return v ? { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h } : null
  }

  libera() {
    this.pedido++
    this.ro.disconnect()
    this.io.disconnect()
    this.estudio.sale(this)
    this.estudio.recoge(this.escena)
  }
}
