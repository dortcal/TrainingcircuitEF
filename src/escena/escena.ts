/** Escena de una demostración: pista, luces, demostradores, material y cámara. */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { type Clip, type Horneado, leer } from '../movimiento/clip'
import { Actor } from './actor'
import type { Horno } from './horno'
import { type Pieza, crear, liberar } from './material3d'

export interface Ambiente {
  suelo: string
  fondo: string
  linea: string
}
export const PISTA: Ambiente = { suelo: '#1f49c8', fondo: '#3a6bf0', linea: '#ffffff' }
export const LABORATORIO: Ambiente = { suelo: '#0d1a44', fondo: '#1a2c66', linea: '#8fb0ff' }

const FOV = 27

export class Escena {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  readonly horno: Horno
  actores: Actor[] = []
  private piezas: Pieza[] = []
  private suelo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private lineas = new THREE.Group()
  private marcas = new THREE.Group()
  private lineaMat: THREE.MeshStandardMaterial
  private calMat: THREE.MeshStandardMaterial
  private luz: THREE.DirectionalLight
  private contra: THREE.DirectionalLight
  private reserva = new Map<string, Actor>()
  clip: Clip | null = null
  horneados: Horneado[] = []
  t = 0
  /** Encuadre calculado. */
  objetivo = new THREE.Vector3(0, 0.8, 0)
  /** Desplazamiento de la cámara al acompañar al demostrador. */
  private sigo = new THREE.Vector3()
  distancia = 4
  azimut = 35
  elevacion = 9

  constructor(horno: Horno, canvas: HTMLCanvasElement | OffscreenCanvas, opciones: { sombra?: number; conservar?: boolean } = {}) {
    this.horno = horno
    this.renderer = new THREE.WebGLRenderer({ canvas: canvas as HTMLCanvasElement, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: opciones.conservar })
    const r = this.renderer
    r.toneMapping = THREE.NeutralToneMapping
    r.toneMappingExposure = 1.0
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap
    const pm = new THREE.PMREMGenerator(r)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture
    this.scene.environmentIntensity = 0.62
    pm.dispose()

    this.luz = new THREE.DirectionalLight('#fff4e2', 2.7)
    this.luz.castShadow = true
    this.luz.shadow.mapSize.setScalar(opciones.sombra ?? 1024)
    this.luz.shadow.bias = -0.0006
    this.luz.shadow.normalBias = 0.012
    this.luz.shadow.radius = 5
    this.contra = new THREE.DirectionalLight('#a9c6ff', 1.5)
    this.scene.add(this.luz, this.luz.target, this.contra)

    const g = new THREE.CircleGeometry(40, 64).rotateX(-Math.PI / 2)
    this.suelo = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0 }))
    this.suelo.receiveShadow = true
    const plano = { roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }
    this.lineaMat = new THREE.MeshStandardMaterial({ ...plano, color: '#fff' })
    this.calMat = new THREE.MeshStandardMaterial({ ...plano, color: '#fff' })
    this.scene.add(this.suelo, this.lineas, this.marcas)
    this.trazarPista()
    this.ambiente(PISTA)
  }

  /** Líneas de la pista: una larga del color de la capacidad y las blancas del polideportivo. */
  private trazarPista() {
    const tira = (x: number, z: number, w: number, l: number, m: THREE.Material) => {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), m)
      q.position.set(x, 0.0012, z)
      q.receiveShadow = true
      return q
    }
    this.lineas.add(tira(-0.72, 0, 0.09, 60, this.lineaMat), tira(0.95, 0, 0.05, 60, this.calMat))
    const arco = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.85, 96, 1).rotateX(-Math.PI / 2), this.calMat)
    arco.position.set(0.95, 0.0011, -1.4)
    arco.receiveShadow = true
    this.lineas.add(arco)
    for (let i = -8; i <= 8; i++) this.marcas.add(tira(0, i * 1.2, 1.15, 0.035, this.calMat))
    this.marcas.visible = false
  }

  ambiente(a: Ambiente) {
    this.scene.background = new THREE.Color(a.fondo)
    this.scene.fog = new THREE.Fog(a.fondo, 5.5, 17)
    this.suelo.material.color.set(a.suelo)
    this.calMat.color.set(a.linea)
  }
  colorLinea(c: string) {
    this.lineaMat.color.set(c)
  }

  cargar(clip: Clip) {
    if (this.clip === clip) return
    this.horneados = this.horno.preparar(clip)
    this.clip = clip
    for (const p of this.piezas) this.scene.remove(p.obj), liberar(p.obj)
    this.piezas = (clip.utileria ?? []).map(crear)
    for (const p of this.piezas) this.scene.add(p.obj)
    for (const a of this.actores) this.scene.remove(a)
    this.actores = clip.actores.map((x, i) => {
      const k = `${x.quien}${i}`
      let a = this.reserva.get(k)
      if (!a) this.reserva.set(k, (a = new Actor(this.horno.rec, x.quien)))
      this.scene.add(a)
      return a
    })
    this.marcas.visible = !!clip.cinta
    // con colchoneta, el cuerpo descansa sobre ella y la pista queda tres centímetros más abajo
    const U = clip.utileria ?? []
    const bajo = U.length > 0 && U.every((u) => u.tipo === 'colchoneta') ? -0.03 : 0
    this.suelo.position.y = this.lineas.position.y = this.marcas.position.y = bajo
    this.azimut = clip.camara?.azimut ?? 35
    this.elevacion = clip.camara?.elevacion ?? 9
    this.sigo.set(0, 0, 0)
    this.poner(0)
  }

  poner(t: number) {
    const c = this.clip
    if (!c) return
    this.t = t
    this.actores.forEach((a, i) => {
      a.poner(leer(this.horneados[i], t, !c.corte))
      a.updateMatrixWorld(true)
    })
    for (const p of this.piezas) p.mover?.(((t % c.dur) + c.dur) % c.dur, c.dur, this.actores)
    if (c.camara?.sigue) this.seguir()
    if (c.cinta) {
      const p = 1.2, z = c.cinta[1] * t
      this.marcas.position.z = ((z % p) + p) % p
    }
  }

  private centro(v: THREE.Vector3) {
    v.set(0, 0, 0)
    for (const a of this.actores) v.x += a.huesos[0].position.x / this.actores.length, v.z += a.huesos[0].position.z / this.actores.length
    return v
  }
  /** Mueve la cámara y las luces lo mismo que se ha movido el demostrador. */
  private seguir() {
    const c = this.centro(new THREE.Vector3()), d = c.clone().sub(this.sigo)
    this.sigo.copy(c)
    this.objetivo.add(d)
    this.camera.position.add(d)
    this.luz.position.add(d)
    this.luz.target.position.add(d)
    this.contra.position.add(d)
  }

  /** Distancia y punto de mira para que toda la acción quepa en un encuadre de proporción dada. */
  encuadrar(aspecto: number, margen = 1.1, azimut = this.azimut, elevacion = this.elevacion) {
    const c = this.clip
    if (!c) return
    this.azimut = azimut
    this.elevacion = elevacion
    const az = (azimut * Math.PI) / 180, el = (elevacion * Math.PI) / 180
    const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    const x = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az))
    const y = new THREE.Vector3().crossVectors(d, x)
    const P: [THREE.Vector3, number][] = []
    const w = new THREE.Vector3()
    const clave = ['cabeza', 'coleta3', 'manoI', 'manoD', 'medio3I', 'medio3D', 'antebrazoI', 'antebrazoD', 'piernaI', 'piernaD', 'pieI', 'pieD', 'punteraI', 'punteraD', 'pelvis', 'toraxAlto']
    const t0 = this.t, sigue = !!c.camara?.sigue, cen = new THREE.Vector3()
    const pasos = 14
    for (let k = 0; k < pasos; k++) {
      this.poner((k / pasos) * c.dur)
      for (const a of this.actores) for (const n of clave) {
        const b = a.huesos[this.horno.rec.esqueleto.indice[n]]
        w.setFromMatrixPosition(b.matrixWorld)
        if (n === 'coleta3' && a.quien !== 'yaiza') continue
        // la cabeza ocupa una esfera por encima de su articulación
        if (n === 'cabeza') w.add(new THREE.Vector3(0, 0.06, 0.01).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())))
        if (sigue) w.sub(this.centro(cen))
        P.push([w.clone(), n === 'cabeza' ? 0.15 : n === 'pelvis' || n === 'toraxAlto' ? 0.14 : n === 'coleta3' ? 0.03 : 0.07])
      }
    }
    if (!sigue) for (const p of this.piezas) {
      const caja = new THREE.Box3().setFromObject(p.obj)
      const tam = caja.getSize(w).length()
      if (!Number.isFinite(tam) || tam > 9) continue
      const alto = p.obj.userData.recorta ? 1.7 : 9
      for (const i of [0, 1]) for (const j of [0, 1]) for (const l of [0, 1]) {
        P.push([new THREE.Vector3(i ? caja.max.x : caja.min.x, Math.min(alto, j ? caja.max.y : caja.min.y), l ? caja.max.z : caja.min.z), 0.02])
      }
    }
    this.poner(t0)
    const tv = Math.tan((FOV * Math.PI) / 360) / margen, th = tv * aspecto
    // el punto de mira centra la extensión vista; dos pasadas bastan
    const o = new THREE.Vector3(0, 0.8, 0)
    let D = 4
    for (let it = 0; it < 6; it++) {
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity
      D = 0
      for (const [p, r] of P) {
        w.copy(p).sub(o)
        const px = w.dot(x), py = w.dot(y), pz = w.dot(d)
        D = Math.max(D, pz + (Math.abs(px) + r) / th, pz + (Math.abs(py) + r) / tv)
      }
      for (const [p, r] of P) {
        w.copy(p).sub(o)
        const z = D - w.dot(d), px = w.dot(x), py = w.dot(y)
        a0 = Math.min(a0, (px - r) / z), a1 = Math.max(a1, (px + r) / z)
        b0 = Math.min(b0, (py - r) / z), b1 = Math.max(b1, (py + r) / z)
      }
      o.addScaledVector(x, ((a0 + a1) / 2) * D).addScaledVector(y, ((b0 + b1) / 2) * D)
    }
    this.objetivo.copy(o)
    this.distancia = D / (c.camara?.zoom ?? 1)
    if (c.camara?.mira) this.objetivo.set(...c.camara.mira)
    if (sigue) this.objetivo.add(this.sigo.copy(this.centro(cen)))
    this.colocarCamara()
  }

  colocarCamara(azimut = this.azimut, elevacion = this.elevacion, factor = 1) {
    const az = (azimut * Math.PI) / 180, el = (elevacion * Math.PI) / 180
    const D = this.distancia * factor
    this.camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D).add(this.objetivo)
    this.camera.position.y = Math.max(0.08, this.camera.position.y)
    this.camera.lookAt(this.objetivo)
    const f = this.scene.fog as THREE.Fog
    f.near = D + 1.6
    f.far = D + 12
    this.iluminar(azimut)
  }

  /** La luz principal acompaña a la cámara: la figura siempre queda modelada desde un lado. */
  private iluminar(azimut: number) {
    const a = ((azimut - 48) * Math.PI) / 180, b = ((azimut + 150) * Math.PI) / 180
    const o = this.objetivo
    const R = Math.min(3.2, Math.max(1.5, this.distancia * 0.33))
    this.luz.position.set(o.x + Math.sin(a) * 3.2, o.y + 4.6, o.z + Math.cos(a) * 3.2)
    this.luz.target.position.copy(o)
    const s = this.luz.shadow.camera
    s.left = s.bottom = -R
    s.right = s.top = R
    s.near = 0.5
    s.far = 12
    s.updateProjectionMatrix()
    this.contra.position.set(Math.sin(b) * 4, 3, Math.cos(b) * 4)
  }

  tamano(w: number, h: number, dpr: number) {
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  render() {
    this.renderer.render(this.scene, this.camera)
  }

  liberar() {
    for (const p of this.piezas) liberar(p.obj)
    for (const a of this.reserva.values()) a.liberar()
    this.renderer.dispose()
  }
}
