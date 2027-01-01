/**
 * Portada: la pista vista desde la grada. La página decide dónde va cada acceso y la escena coloca allí, sobre el
 * suelo, a cada demostrador, el titular pintado y la línea que une las estaciones.
 */
import * as THREE from 'three'
import { type Clip, type Horneado, leer } from '../movimiento/clip'
import { Actor } from './actor'
import { PISTA, type Papeles } from './escena'
import type { Dibujable, Estudio } from './estudio'
import { crear, liberar, type Pieza } from './material3d'

export interface Puesto {
  /** Sin ejercicio, la estación queda vacía, esperando: es el acceso para crear un circuito. */
  clip?: Clip
  /** Musculatura a la vista, con sus papeles. */
  papeles?: Papeles
  /** Giro del ejercicio respecto a la grada, en grados. */
  az?: number
}
/** Punto de la página, en puntos, donde pisa la estación y altura a la que debe verse una persona de pie. */
export interface Marca { x: number; y: number; alto: number }
export interface Titular { x: number; y: number; w: number; h: number; lineas: string[] }

const FOV = 21
const ELEVACION = (33 * Math.PI) / 180
const TAN = Math.tan((FOV * Math.PI) / 360)
const ALTURA = 1.66
const RADIO = 0.64

interface Estacion {
  puesto: Puesto
  grupo: THREE.Group
  actores: Actor[]
  piezas: Pieza[]
  horneados: Horneado[]
  aro: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  relleno: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  t: number
  brillo: number
}

export class Portada implements Dibujable {
  visible = true
  /** Al pintar el primer fotograma. */
  alMostrar: (() => void) | null = null
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90)
  private estudio: Estudio
  private lienzo: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private estaciones: Estacion[] = []
  private luz = new THREE.DirectionalLight('#fff4e2', 2.7)
  private contra = new THREE.DirectionalLight('#a9c6ff', 1.4)
  private suelo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private recorrido: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null
  private titular: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private trazo = { uAvance: { value: 0 }, uPulso: { value: -1 }, uLargo: { value: 1 } }
  private w = 0
  private h = 0
  private activa: number | null = null
  private quieta: boolean
  private recorte: boolean
  private sucia = true
  private lista = false
  private mirada = { x: 0, y: 0, mx: 0, my: 0 }
  private viaje: { de: number; meta: THREE.Vector3; mira: THREE.Vector3; k: number; fin: () => void } | null = null
  private base = { pos: new THREE.Vector3(), mira: new THREE.Vector3() }

  constructor(estudio: Estudio, lienzo: HTMLCanvasElement, puestos: Puesto[], opciones: { quieta?: boolean; recorte?: boolean } = {}) {
    this.estudio = estudio
    this.lienzo = lienzo
    this.ctx = lienzo.getContext('2d')!
    this.quieta = !!opciones.quieta || estudio.motor.lento
    // solo estaciones y sombras, sin fondo: así se generan las figuras fijas de la espera (herramientas/taller)
    this.recorte = !!opciones.recorte
    const s = this.scene
    s.environment = estudio.motor.entorno
    s.environmentIntensity = 0.62
    if (!this.recorte) s.background = new THREE.Color(PISTA.fondo)
    this.luz.castShadow = true
    this.luz.shadow.mapSize.setScalar(estudio.motor.lento ? 1024 : 2048)
    this.luz.shadow.bias = -0.0006
    this.luz.shadow.normalBias = 0.02
    this.luz.shadow.radius = 5
    s.add(this.luz, this.luz.target, this.contra)

    this.suelo = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), (this.recorte ? new THREE.ShadowMaterial({ color: '#0a1c6e', opacity: 0.5 }) : suelo()) as THREE.MeshStandardMaterial)
    this.suelo.receiveShadow = true
    s.add(this.suelo)

    this.titular = new THREE.Mesh(new THREE.BufferGeometry(), pintura('#f4f7ff', { transparent: true, opacity: 0.96 }))
    this.titular.receiveShadow = true
    this.titular.visible = false
    s.add(this.titular)

    for (const puesto of puestos) {
      const grupo = new THREE.Group()
      const vacia = !puesto.clip
      const aro = new THREE.Mesh(vacia ? discontinuo(RADIO, 0.075, 14) : new THREE.RingGeometry(RADIO - 0.03, RADIO + 0.03, 72).rotateX(-Math.PI / 2), pintura(vacia ? '#ffd21f' : '#f4f7ff'))
      const relleno = new THREE.Mesh(new THREE.CircleGeometry(RADIO - 0.03, 56).rotateX(-Math.PI / 2), pintura(vacia ? '#ffd21f' : '#f4f7ff', { transparent: true, opacity: 0 }))
      aro.receiveShadow = relleno.receiveShadow = true
      aro.position.y = 0.002
      relleno.position.y = 0.0015
      const marco = new THREE.Group()
      marco.add(aro, relleno)
      if (vacia) {
        const cruz = pintura('#ffd21f')
        for (const [a, b] of [[0.62, 0.17], [0.17, 0.62]]) {
          const q = new THREE.Mesh(new THREE.PlaneGeometry(a, b).rotateX(-Math.PI / 2), cruz)
          q.position.y = 0.002
          q.receiveShadow = true
          marco.add(q)
        }
      }
      // sobre la colchoneta, el cuerpo queda tres centímetros por encima de la pista
      marco.position.y = enColchoneta(puesto) ? -0.03 : 0
      grupo.add(marco)
      s.add(grupo)
      this.estaciones.push({ puesto, grupo, actores: [], piezas: [], horneados: [], aro, relleno, t: 0, brillo: 0 })
    }
  }

  /** Calcula las animaciones y crea a los demostradores. */
  async prepara() {
    await Promise.all(this.estaciones.map(async (e, i) => {
      const c = e.puesto.clip
      if (!c) {
        for (const k of [0, 1, 2, 3]) {
          const g = (k * Math.PI) / 2 + Math.PI / 4
          const p = crear({ tipo: 'cono', en: [Math.cos(g) * 0.86, 0, Math.sin(g) * 0.86], color: k % 2 ? 'naranja' : 'amarillo' })
          e.piezas.push(p)
          e.grupo.add(p.obj)
        }
        return
      }
      e.horneados = await this.estudio.horno.pedir(c)
      e.actores = c.actores.map((x) => new Actor(this.estudio.horno.rec, x.quien))
      e.piezas = (c.utileria ?? []).map(crear)
      for (const p of e.piezas) e.grupo.add(p.obj)
      for (const a of e.actores) {
        e.grupo.add(a)
        a.transicion(e.puesto.papeles ? 1 : 0)
        if (e.puesto.papeles) tine(a, this.estudio, e.puesto.papeles)
      }
      e.t = c.poses?.[1] ?? i * 0.37
    }))
    await document.fonts.load('870 expanded 80px "Archivo Variable"', '¿Qué?').catch(() => {})
    this.lista = true
    this.sucia = true
    if (this.quieta) this.trazo.uAvance.value = 1
    this.estudio.entra(this)
  }

  // ---------------------------------------------------------------- colocación

  /** Recta que sale de la cámara por un punto de la página y corta el suelo. */
  private suelta(x: number, y: number, destino = new THREE.Vector3()) {
    const r = new THREE.Vector3((x / this.w) * 2 - 1, 1 - (y / this.h) * 2, 0.5).unproject(this.camera).sub(this.camera.position)
    return destino.copy(this.camera.position).addScaledVector(r, -this.camera.position.y / r.y)
  }

  coloca(w: number, h: number, marcas: Marca[], titular: Titular | null) {
    if (!w || !h) return
    this.w = w
    this.h = h
    // La estación más cercana fija la distancia de la cámara.
    const cerca = marcas.reduce((a, b) => (b.y > a.y ? b : a))
    const hondo = (ALTURA * Math.cos(ELEVACION) * (h / 2)) / (TAN * cerca.alto)
    const v = 1 - (cerca.y / h) * 2
    const angulo = ELEVACION - Math.atan(v * TAN)
    const alto = (hondo * Math.sin(angulo)) / Math.cos(angulo - ELEVACION)
    this.camera.aspect = w / h
    this.camera.position.set(0, alto, 0)
    this.base.mira.set(0, 0, -alto / Math.tan(ELEVACION))
    this.base.pos.copy(this.camera.position)
    this.camera.lookAt(this.base.mira)
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld(true)

    const d = new THREE.Vector3(0, -Math.sin(ELEVACION), -Math.cos(ELEVACION))
    this.estaciones.forEach((e, i) => {
      const m = marcas[i]
      this.suelta(m.x, m.y, e.grupo.position)
      // Las filas del fondo se agrandan un poco: la perspectiva se nota, pero nadie queda diminuto.
      const z = e.grupo.position.clone().sub(this.camera.position).dot(d)
      const pide = (m.alto * z * TAN) / (ALTURA * Math.cos(ELEVACION) * (h / 2))
      const escala = Math.min(1.3, Math.max(0.7, pide))
      e.grupo.scale.setScalar(escala)
      if (enColchoneta(e.puesto)) e.grupo.position.y = 0.03 * escala
      e.grupo.rotation.y = (-(e.puesto.az ?? e.puesto.clip?.camara?.azimut ?? 0) * Math.PI) / 180
      e.grupo.updateMatrixWorld(true)
    })

    if (!this.recorte) this.trazaRecorrido(marcas)
    this.pintaTitular(titular)
    this.ilumina()
    this.sucia = true
    this.estudio.despierta()
  }

  private ilumina() {
    const caja = new THREE.Box3()
    for (const e of this.estaciones) caja.expandByPoint(e.grupo.position)
    const c = caja.getCenter(new THREE.Vector3())
    const r = Math.max(caja.max.x - caja.min.x, caja.max.z - caja.min.z) / 2 + 2.2
    this.luz.position.set(c.x - 7, 11, c.z + 6)
    this.luz.target.position.copy(c)
    this.contra.position.set(c.x + 6, 5, c.z - 8)
    const s = this.luz.shadow.camera
    s.left = s.bottom = -r
    s.right = s.top = r
    s.near = 1
    s.far = 40
    s.updateProjectionMatrix()
  }

  /** Línea que recorre las filas en zigzag, con curvas de pista en los extremos. */
  private trazaRecorrido(marcas: Marca[]) {
    const filas: THREE.Vector3[][] = []
    this.estaciones.forEach((e, i) => {
      const f = filas.at(-1)
      if (f && Math.abs(marcas[i].y - marcas[i - 1].y) < marcas[i].alto * 0.6) f.push(e.grupo.position)
      else filas.push([e.grupo.position])
    })
    const puntos: THREE.Vector3[] = []
    const fuera = 1.2
    filas.forEach((f, i) => {
      const x0 = Math.min(...f.map((p) => p.x)) - fuera
      const x1 = Math.max(...f.map((p) => p.x)) + fuera
      const z = f[0].z
      puntos.push(...(i % 2 ? [x1, x0] : [x0, x1]).map((x) => new THREE.Vector3(x, 0, z)))
    })
    const cerrado = filas.length === 2
    const camino = new THREE.CurvePath<THREE.Vector3>()
    for (let i = 0; i < filas.length; i++) {
      const a = puntos[2 * i]
      const b = puntos[2 * i + 1]
      camino.add(new THREE.LineCurve3(a, b))
      const sig = i < filas.length - 1 ? puntos[2 * i + 2] : cerrado ? puntos[0] : null
      if (sig) {
        const dir = Math.sign(b.x - a.x)
        const r = Math.abs(sig.z - b.z) * 0.62
        camino.add(new THREE.CubicBezierCurve3(b, b.clone().setX(b.x + dir * r), sig.clone().setX(sig.x + dir * r), sig))
      }
    }
    const n = 260
    const P = camino.getSpacedPoints(n)
    const pos: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    const largo = camino.getLength()
    P.forEach((p, i) => {
      const t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()
      for (const l of [-1, 1]) {
        pos.push(p.x - t.z * 0.052 * l, 0.001, p.z + t.x * 0.052 * l)
        uv.push((i / n) * largo, l)
      }
      if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
    g.setIndex(idx)
    this.trazo.uLargo.value = largo
    if (!this.recorrido) {
      const m = pintura('#f4f7ff')
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, this.trazo)
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nout vec2 vTramo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTramo = uv;')
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nin vec2 vTramo; uniform float uAvance, uPulso, uLargo;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            if (vTramo.x > uAvance * uLargo) discard;
            float cola = mod(uPulso * uLargo - vTramo.x + uLargo, uLargo);
            float luz = uPulso < 0. ? 0. : exp(-cola * 1.5) + smoothstep(.12, 0., cola);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .64, .013), min(1., luz));`)
      }
      this.recorrido = new THREE.Mesh(g, m)
      this.recorrido.receiveShadow = true
      this.scene.add(this.recorrido)
    } else {
      this.recorrido.geometry.dispose()
      this.recorrido.geometry = g
    }
  }

  /** El titular de la página, trasladado al suelo con el mismo tamaño y en el mismo sitio. */
  private pintaTitular(t: Titular | null) {
    const m = this.titular
    m.visible = !!t
    if (!t) return
    const K = Math.min(3, 2600 / t.w)
    const c = document.createElement('canvas')
    c.width = Math.ceil(t.w * K)
    c.height = Math.ceil(t.h * K)
    const x = c.getContext('2d')!
    const alto = c.height / t.lineas.length
    x.fillStyle = '#fff'
    x.textAlign = 'center'
    x.textBaseline = 'alphabetic'
    let cuerpo = alto * 1.02
    x.font = `870 expanded ${cuerpo}px "Archivo Variable"`
    x.letterSpacing = `${-0.025 * cuerpo}px`
    const ancho = Math.max(...t.lineas.map((l) => x.measureText(l).width))
    cuerpo *= Math.min(1, (c.width * 0.995) / ancho)
    x.font = `870 expanded ${cuerpo}px "Archivo Variable"`
    x.letterSpacing = `${-0.025 * cuerpo}px`
    t.lineas.forEach((l, i) => x.fillText(l, c.width / 2, alto * i + alto / 2 + cuerpo * 0.345))
    const tx = new THREE.CanvasTexture(c)
    tx.colorSpace = THREE.SRGBColorSpace
    tx.anisotropy = 8
    m.material.map?.dispose()
    m.material.map = tx
    m.material.needsUpdate = true
    // Rectángulo en el suelo: el borde cercano coincide con el pie del titular.
    const a = this.suelta(t.x, t.y + t.h)
    const b = this.suelta(t.x + t.w, t.y + t.h)
    const lejos = this.suelta(t.x + t.w / 2, t.y).z
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, 0.0012, a.z, b.x, 0.0012, a.z, b.x, 0.0012, lejos, a.x, 0.0012, lejos], 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
    g.setIndex([0, 1, 2, 0, 2, 3])
    m.geometry.dispose()
    m.geometry = g
  }

  // ---------------------------------------------------------------- vida

  senala(i: number | null) {
    this.activa = i
    this.sucia = true
    this.estudio.despierta()
  }
  /** Ligero cambio de punto de vista al mover el ratón. */
  asoma(x: number, y: number) {
    if (this.quieta) return
    this.mirada.mx = x
    this.mirada.my = y
    this.estudio.despierta()
  }
  /** La cámara baja a la estación elegida antes de cambiar de pantalla. */
  baja(i: number): Promise<void> {
    if (this.quieta || !this.lista) return Promise.resolve()
    const p = this.estaciones[i].grupo.position
    return new Promise((fin) => {
      this.viaje = { de: i, k: 0, fin, meta: new THREE.Vector3(p.x * 0.96, 1.5, p.z + 6), mira: new THREE.Vector3(p.x, 0.75, p.z) }
      this.estudio.despierta()
    })
  }

  fotograma(dt: number, ahora: number): boolean {
    if (!this.lista || !this.w) return false
    if (this.quieta && !this.sucia) return false
    this.sucia = false
    if (this.trazo.uAvance.value < 1) this.trazo.uAvance.value = Math.min(1, this.trazo.uAvance.value + dt / 1.7)
    else if (!this.quieta) this.trazo.uPulso.value = ((ahora / 1000) * 2.6 / this.trazo.uLargo.value) % 1

    this.estaciones.forEach((e, i) => {
      const meta = i === this.activa ? 1 : 0
      e.brillo += (meta - e.brillo) * (this.quieta ? 1 : 1 - Math.exp(-dt * 12))
      e.relleno.material.opacity = (e.puesto.clip ? 0.2 : 0.14) * e.brillo + (e.puesto.clip ? 0 : 0.1)
      if (e.puesto.clip) e.aro.material.color.set('#f4f7ff').lerp(AMARILLO, e.brillo)
      const s = 1 + 0.07 * e.brillo
      e.aro.scale.set(s, 1, s)
      e.relleno.scale.set(s, 1, s)
      const c = e.puesto.clip
      if (!c) return
      if (!this.quieta) e.t += dt
      // El material se calcula con la estación en el origen; después se lleva a su sitio.
      e.grupo.matrixWorld.identity()
      e.actores.forEach((a, k) => {
        a.poner(leer(e.horneados[k], e.t, !c.corte))
        a.updateMatrixWorld(true)
        const u = (ahora / 1000 + i * 1.3 + k) % 4.1
        a.parpadeo(u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0)
      })
      for (const p of e.piezas) p.mover?.(((e.t % c.dur) + c.dur) % c.dur, c.dur, e.actores)
      e.grupo.updateMatrixWorld(true)
    })

    const m = this.mirada
    const q = 1 - Math.exp(-dt * 5)
    m.x += (m.mx - m.x) * q
    m.y += (m.my - m.y) * q
    const cam = this.camera
    cam.position.set(this.base.pos.x + m.x * 0.5, this.base.pos.y - m.y * 0.3, this.base.pos.z)
    const mira = this.base.mira.clone()
    if (this.viaje) {
      const v = this.viaje
      v.k = Math.min(1, v.k + dt / 0.52)
      const k = v.k * v.k * (3 - 2 * v.k)
      cam.position.lerp(v.meta, k * 0.72)
      mira.lerp(v.mira, k)
      if (v.k >= 1) {
        const { fin } = v
        this.viaje = null
        fin()
      }
    }
    cam.lookAt(mira)

    const d = this.estudio.densidad(this.w, this.h)
    const W = Math.round(this.w * d)
    const H = Math.round(this.h * d)
    if (this.lienzo.width !== W || this.lienzo.height !== H) this.lienzo.width = W, this.lienzo.height = H
    this.estudio.motor.dibuja(this.scene, cam, W, H)
    this.estudio.motor.copia(this.ctx, W, H)
    this.alMostrar?.()
    this.alMostrar = null
    return !this.quieta
  }

  libera() {
    this.estudio.sale(this)
    for (const e of this.estaciones) {
      for (const p of e.piezas) liberar(p.obj)
      for (const a of e.actores) a.liberar()
    }
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.geometry && !(o as THREE.SkinnedMesh).isSkinnedMesh) m.geometry.dispose()
    })
    this.titular.material.map?.dispose()
    this.luz.shadow.map?.dispose()
  }
}

const AMARILLO = new THREE.Color('#ffd21f')
const enColchoneta = (p: Puesto) => !!p.clip?.utileria?.length && p.clip.utileria.every((u) => u.tipo === 'colchoneta')

function tine(a: Actor, estudio: Estudio, p: Papeles) {
  const es = (refs: readonly string[], pieza: string) => refs.some((r) => pieza === r || pieza.startsWith(r + '.'))
  estudio.horno.rec.archivo.cab.partes.forEach((x, i) => {
    const v = a.musculo.uParte.value[i]
    v.x = x.neutra ? 0 : es(p.principales, x.id) ? 1 : es(p.secundarios, x.id) ? 2 : 0
    v.y = 0.95
  })
}

const pintura = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...extra })

/** Circunferencia pintada a trazos. */
function discontinuo(r: number, ancho: number, trazos: number) {
  const g = new THREE.BufferGeometry()
  const pos: number[] = []
  const idx: number[] = []
  const paso = (Math.PI * 2) / trazos
  for (let i = 0; i < trazos; i++) for (let j = 0; j < 8; j++) {
    const n = pos.length / 3
    for (const k of [j, j + 1]) for (const l of [-0.5, 0.5]) {
      const a = i * paso + (k / 8) * paso * 0.6
      pos.push(Math.cos(a) * (r + l * ancho), 0, Math.sin(a) * (r + l * ancho))
    }
    idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  g.setIndex(idx)
  return g
}

/** Suelo deportivo: azul con zonas gastadas y las líneas de otros juegos, más tenues. */
function suelo() {
  const m = new THREE.MeshStandardMaterial({ color: PISTA.suelo, roughness: 0.74, metalness: 0 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nout vec3 vSuelo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuelo = (modelMatrix * vec4(position, 1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      in vec3 vSuelo;
      float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y); }
      float raya(float d, float g) { float w = fwidth(d); return 1. - smoothstep(g - w, g + w, abs(d)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vSuelo.xz;
        float uso = ruido(q * .35) * .6 + ruido(q * 1.3 + 7.) * .3 + ruido(q * 5.) * .1;
        diffuseColor.rgb *= .9 + .2 * uso;
        float l = max(raya(q.x + 5.9, .03), raya(length(q - vec2(5.2, -17.)) - 3.6, .03));
        l = max(l, raya(q.y + 24., .03));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .55, .95), l * .3);`)
  }
  return m
}
