/** Escena de una demostración: pista, luces, demostradores, material y cámara. */
import * as THREE from 'three'
import { type Clip, type Horneado, leer } from '../movimiento/clip'
import { Actor } from './actor'
import type { Horno } from './horno'
import { type Pieza, crear, liberar } from './material3d'
import type { Motor } from './motor'

export interface Ambiente {
  suelo: string
  fondo: string
  linea: string
}
export const PISTA: Ambiente = { suelo: '#1f49c8', fondo: '#3a6bf0', linea: '#ffffff' }
export const LABORATORIO: Ambiente = { suelo: '#0d1a44', fondo: '#1a2c66', linea: '#8fb0ff' }
/** Sin fondo: la figura se apoya directamente en la página y solo deja su sombra. */
export const AIRE = null

export const FOV = 27
/** Zona del lienzo, en píxeles, en la que debe quedar la acción (el resto lo tapan paneles o rótulos). */
export interface Util { x: number; y: number; w: number; h: number }
/** Escala común para que varias figuras se vean al mismo tamaño y con los pies a la misma altura. */
export interface Comun { alto: number; suelo: number }
const mezclaColor = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k)
export type Papeles = { principales: readonly string[]; secundarios: readonly string[]; estira: readonly string[] }
const incluye = (refs: readonly string[], pieza: string) => refs.some((r) => pieza === r || pieza.startsWith(r + '.'))

/** Para cada lado del cuerpo, el vértice que mejor señala unas piezas: céntrico y a la vista desde `azimut`. */
function vertices(g: THREE.BufferGeometry, si: boolean[], azimut: number): number[] {
  const p = g.attributes.position
  const n = g.attributes.normal
  const d = g.attributes.aDatos
  const mitad = p.count / 2
  const a = (azimut * Math.PI) / 180
  return [1, -1].flatMap((lado, k) => {
    const l: number[] = []
    const c = new THREE.Vector3()
    const v = new THREE.Vector3()
    for (let i = k * mitad; i < (k + 1) * mitad; i++) if (si[d.getX(i)]) l.push(i), c.add(v.fromBufferAttribute(p, i))
    if (!l.length) return []
    c.divideScalar(l.length)
    let mejor = -1
    let nota = -Infinity
    for (const i of l) {
      const q = v.fromBufferAttribute(p, i).distanceToSquared(c) / 0.0025
      const x = 1.6 * (n.getX(i) * Math.sin(a) * lado + n.getZ(i) * Math.cos(a)) - q
      if (x > nota) nota = x, mejor = i
    }
    return [mejor]
  })
}

export class Escena {
  readonly motor: Motor
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  readonly horno: Horno
  actores: Actor[] = []
  private piezas: Pieza[] = []
  private suelo: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  private sombra: THREE.Mesh<THREE.BufferGeometry, THREE.ShadowMaterial>
  private lineas = new THREE.Group()
  private marcas = new THREE.Group()
  private lineaMat: THREE.MeshStandardMaterial
  private calMat: THREE.MeshStandardMaterial
  private marcaMat: THREE.MeshStandardMaterial
  /** Centro y radios en los que se desvanecen las marcas del suelo. */
  private funde = { value: new THREE.Vector4(0, 0, 90, 99) }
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

  constructor(motor: Motor, horno: Horno, opciones: { sombra?: number } = {}) {
    this.motor = motor
    this.horno = horno
    this.scene.environment = motor.entorno
    this.scene.environmentIntensity = 0.62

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
    this.sombra = new THREE.Mesh(g, new THREE.ShadowMaterial({ color: '#0b1b4d', opacity: 0.3 }))
    this.sombra.receiveShadow = true
    const plano = { roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }
    this.lineaMat = new THREE.MeshStandardMaterial({ ...plano, color: '#fff' })
    this.calMat = new THREE.MeshStandardMaterial({ ...plano, color: '#fff' })
    this.marcaMat = new THREE.MeshStandardMaterial({ ...plano, color: '#fff', transparent: true })
    this.marcaMat.onBeforeCompile = (s) => {
      s.uniforms.uFunde = this.funde
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nout vec3 vSuelo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuelo = (modelMatrix * vec4(position, 1.)).xyz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nin vec3 vSuelo; uniform vec4 uFunde;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= 1. - smoothstep(uFunde.z, uFunde.w, length(vSuelo.xz - uFunde.xy));')
    }
    this.scene.add(this.suelo, this.sombra, this.lineas, this.marcas)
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
    for (let i = -8; i <= 8; i++) this.marcas.add(tira(0, i * 1.2, 1.15, 0.035, this.marcaMat))
    this.marcas.visible = false
  }

  ambiente(a: Ambiente | null) {
    this.suelo.visible = this.lineas.visible = !!a
    this.sombra.visible = !a
    if (!a) {
      this.scene.background = this.scene.fog = null
      this.marcaMat.color.set('#8ea6df')
      this.funde.value.set(0, 0, 0.35, 1.25)
      return
    }
    this.funde.value.set(0, 0, 90, 99)
    this.marcaMat.color.set(a.linea)
    this.scene.background = new THREE.Color(a.fondo)
    this.scene.fog = new THREE.Fog(a.fondo, this.distancia + 1.6, this.distancia + 12)
    this.suelo.material.color.set(a.suelo)
    this.calMat.color.set(a.linea)
  }
  /** De la pista (0) al laboratorio (1). */
  mezclaAmbiente(k: number) {
    if (!this.scene.fog) return
    const f = mezclaColor(PISTA.fondo, LABORATORIO.fondo, k)
    ;(this.scene.background as THREE.Color).copy(f)
    this.scene.fog.color.copy(f)
    this.suelo.material.color.copy(mezclaColor(PISTA.suelo, LABORATORIO.suelo, k))
    this.calMat.color.copy(mezclaColor(PISTA.linea, LABORATORIO.linea, k))
    this.marcaMat.color.copy(this.calMat.color)
  }
  colorLinea(c: string) {
    this.lineaMat.color.set(c)
  }

  // ---------------------------------------------------------------- músculos

  private get partes() {
    return this.horno.rec.archivo.cab.partes
  }
  /** Colorea cada pieza según su papel en el ejercicio. */
  papeles(p: Papeles) {
    for (const a of this.actores) this.partes.forEach((x, i) => {
      const v = a.musculo.uParte.value[i]
      v.x = x.neutra ? 0 : incluye(p.principales, x.id) ? 1 : incluye(p.estira, x.id) ? 3 : incluye(p.secundarios, x.id) ? 2 : 0
      v.y = 0.85
    })
  }
  /** Mapa de carga de un circuito: intensidad de 0 a 1 por pieza. */
  carga(m: { ref: string; carga: number }[]) {
    const max = Math.max(1e-6, ...m.map((x) => x.carga))
    for (const a of this.actores) this.partes.forEach((x, i) => {
      const v = a.musculo.uParte.value[i]
      v.x = x.neutra ? 0 : 4
      v.y = x.neutra ? 0 : Math.min(1, m.reduce((s, k) => s + (incluye([k.ref], x.id) ? k.carga : 0), 0) / max)
    })
  }
  /** Intensidad común del trabajo, para acompañar las fases del movimiento. */
  intensidad(y: number) {
    for (const a of this.actores) for (const v of a.musculo.uParte.value) if (v.x > 0 && v.x < 3.5) v.y = v.x > 2.5 ? 0.6 + 0.4 * y : y
  }
  private anclas = new Map<string, number[]>()
  /** Punto de la superficie de un músculo, el del lado que mira a la cámara, en coordenadas de la escena. */
  ancla(ref: string, azimut: number): THREE.Vector3 | null {
    const malla = this.actores[0]?.musculos
    if (!malla) return null
    let i = this.anclas.get(ref)
    if (!i) this.anclas.set(ref, (i = vertices(malla.geometry, this.partes.map((x) => !x.neutra && incluye([ref], x.id)), azimut)))
    let mejor: THREE.Vector3 | null = null
    for (const j of i) {
      const v = malla.localToWorld(malla.getVertexPosition(j, new THREE.Vector3()))
      if (!mejor || v.distanceToSquared(this.camera.position) < mejor.distanceToSquared(this.camera.position)) mejor = v
    }
    return mejor
  }
  resalta(ref: string | null) {
    for (const a of this.actores) this.partes.forEach((x, i) => (a.musculo.uParte.value[i].z = ref && !x.neutra && incluye([ref], x.id) ? 1 : 0))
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
    const sinSuelo = ['colchoneta', 'balon', 'cuerda', 'pica-manos', 'peto-manos']
    const bajo = U.some((u) => u.tipo === 'colchoneta' && u.en[1] === 0) && U.every((u) => sinSuelo.includes(u.tipo)) ? -0.03 : 0
    this.suelo.position.y = this.sombra.position.y = this.lineas.position.y = this.marcas.position.y = bajo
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
      const cen = this.centro(new THREE.Vector3())
      this.funde.value.x = cen.x
      this.funde.value.y = cen.z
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
  encuadrar(aspecto: number, margen = 1.1, azimut = this.azimut, elevacion = this.elevacion, comun?: Comun) {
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
    this.distancia = comun ? D : D / (c.camara?.zoom ?? 1)
    if (c.camara?.mira && !comun) this.objetivo.set(...c.camara.mira)
    if (comun) this.igualarEscala(comun, P, o, d, y, el)
    if (sigue) this.objetivo.add(this.sigo.copy(this.centro(cen)))
    this.colocarCamara()
  }

  /**
   * Aleja hasta la escala común y baja los pies a la línea común. Si la acción es más ancha que el encuadre
   * común conserva su propia distancia, pero sigue apoyada en la misma línea que las demás.
   */
  private igualarEscala(comun: Comun, P: [THREE.Vector3, number][], o: THREE.Vector3, d: THREE.Vector3, y: THREE.Vector3, el: number) {
    const tan = Math.tan((FOV * Math.PI) / 360), D = Math.max(comun.alto / 2 / tan, this.distancia)
    const s = (1 - 2 * comun.suelo) * tan
    let alto = (s * D) / (Math.cos(el) - s * Math.sin(el))
    const w = new THREE.Vector3()
    for (let i = 0; i < 3; i++) {
      let abajo = Infinity, arriba = -Infinity
      for (const [p, q] of P) {
        w.copy(p).sub(o).setY(p.y - alto)
        const z = (D - w.dot(d)) * tan, v = w.dot(y)
        abajo = Math.min(abajo, (v - q) / z), arriba = Math.max(arriba, (v + q) / z)
      }
      if (arriba - abajo > 1.96) return
      const sobra = Math.min(0, abajo + 0.98) + Math.max(0, arriba - 0.98)
      if (!sobra) break
      alto += (sobra * D * tan) / Math.cos(el)
    }
    this.distancia = D
    this.objetivo.y = alto
  }

  /** `sube` desplaza en vertical el punto al que se mira, para acercarse a una zona del cuerpo. */
  colocarCamara(azimut = this.azimut, elevacion = this.elevacion, factor = 1, sube = 0) {
    const az = (azimut * Math.PI) / 180, el = (elevacion * Math.PI) / 180
    const D = this.distancia * factor
    this.camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D).add(this.objetivo)
    this.camera.position.y = Math.max(0.08, this.camera.position.y + sube)
    this.camera.lookAt(this.objetivo.x, this.objetivo.y + sube, this.objetivo.z)
    const f = this.scene.fog as THREE.Fog | null
    if (f) {
      f.near = D + 1.6
      f.far = D + 12
    }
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

  /** `ventana` limita el dibujo a un trozo del lienzo; por defecto, entero. */
  proporcion(w: number, h: number, util?: Util, ventana: [number, number] = [w, h]) {
    if (util) {
      this.camera.aspect = util.w / util.h
      this.camera.setViewOffset(util.w, util.h, -util.x, -util.y, ...ventana)
    } else {
      this.camera.clearViewOffset()
      this.camera.aspect = w / h
    }
    this.camera.updateProjectionMatrix()
  }

  /** Dibuja a tamaño real de píxel. El resultado queda en el lienzo del motor hasta el siguiente dibujo. */
  dibuja(w: number, h: number, util?: Util, sombra = true) {
    this.proporcion(w, h, util)
    const antes = this.sombra.visible
    this.sombra.visible = antes && sombra
    this.motor.dibuja(this.scene, this.camera, w, h)
    this.sombra.visible = antes
  }

  liberar() {
    for (const p of this.piezas) liberar(p.obj)
    for (const a of this.reserva.values()) a.liberar()
    this.luz.shadow.map?.dispose()
  }
}
