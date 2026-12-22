/** Un demostrador en la escena: figura vestida y figura anatómica sobre el mismo esqueleto. */
import * as THREE from 'three'
import type { ArchivoFigura } from '../movimiento/esqueleto'
import { Esqueleto } from '../movimiento/esqueleto'
import type { Solucion } from '../movimiento/solver'
import type { Demostrador } from '../movimiento/clip'
import { type GeometriasFigura, geometrias } from './geometria'
import { type Aspecto, type Escaner, type UniformesMusculo, escaner, materialAtleta, materialManiqui, materialMusculos, materialProfundos, uniformesMusculo } from './materiales'

export const ASPECTOS: Record<Demostrador, Aspecto & { peinado: 'coleta' | 'rizos'; nombre: string }> = {
  yaiza: {
    nombre: 'Yaiza', peinado: 'coleta',
    piel: '#c98a63', labio: '#a4513f', pelo: '#2a1712', peloLuz: '#7a4a30', iris: '#5b3418',
    camiseta: '#ffd21f', franja: '#ffffff', pantalon: '#17265e', vivo: '#ffffff', calcetin: '#f5f7fb',
    zapatilla: '#f7f8fb', suela: '#ff5a36', goma: '#dfe5f0',
  },
  airam: {
    nombre: 'Airam', peinado: 'rizos',
    piel: '#8a5438', labio: '#7a3a2e', pelo: '#17100e', peloLuz: '#4a2f24', iris: '#3b2213',
    camiseta: '#ff5a36', franja: '#ffffff', pantalon: '#17265e', vivo: '#ffd21f', calcetin: '#f5f7fb',
    zapatilla: '#f7f8fb', suela: '#ffd21f', goma: '#dfe5f0',
  },
}

export interface RecursosFigura {
  archivo: ArchivoFigura
  esqueleto: Esqueleto
  geo: GeometriasFigura
}
export function recursosFigura(archivo: ArchivoFigura): RecursosFigura {
  return { archivo, esqueleto: new Esqueleto(archivo.cab), geo: geometrias(archivo) }
}

export type Vista = 'tecnica' | 'musculos'

export class Actor extends THREE.Group {
  readonly huesos: THREE.Bone[]
  readonly musculo: UniformesMusculo
  private r: RecursosFigura
  private raiz: THREE.Bone
  private corteVestido: Escaner
  private corteAnatomia: Escaner
  private vestido: THREE.SkinnedMesh[] = []
  private anatomia: THREE.SkinnedMesh[] = []
  private cara = { uParpado: { value: 0 }, uMirada: { value: new THREE.Vector2(0, 0) } }
  readonly quien: Demostrador

  constructor(r: RecursosFigura, quien: Demostrador) {
    super()
    this.r = r
    this.quien = quien
    const H = r.esqueleto.huesos
    this.huesos = H.map((h) => {
      const b = new THREE.Bone()
      b.name = h.nombre
      b.position.set(...h.rel)
      return b
    })
    H.forEach((h, i) => h.padre >= 0 && this.huesos[h.padre].add(this.huesos[i]))
    this.raiz = this.huesos[0]
    const inversas = H.map((h) => new THREE.Matrix4().compose(new THREE.Vector3(...h.pr), new THREE.Quaternion(...h.qr), new THREE.Vector3(1, 1, 1)).invert())
    const esq = new THREE.Skeleton(this.huesos, inversas)
    this.add(this.raiz)

    const a = ASPECTOS[quien]
    const n = r.archivo.cab.partes.length
    this.corteVestido = escaner()
    this.corteAnatomia = escaner()
    this.corteAnatomia.uSentido.value = -1
    this.musculo = uniformesMusculo(n)
    r.archivo.cab.partes.forEach((p, i) => (this.musculo.uParte.value[i].w = p.neutra ? 1 : 0))
    const malla = (g: THREE.BufferGeometry, m: THREE.Material, sombra = true) => {
      const s = new THREE.SkinnedMesh(g, m)
      s.bind(esq, new THREE.Matrix4())
      s.castShadow = sombra
      s.receiveShadow = sombra
      s.frustumCulled = false
      this.add(s)
      return s
    }
    const ma = materialAtleta(r.archivo.cab, a, this.corteVestido, this.cara)
    this.vestido = [malla(r.geo.cuerpo, ma), malla(r.geo.pelo[a.peinado], ma)]
    const pr = malla(r.geo.profundos, materialProfundos(this.musculo, this.corteAnatomia, n), false)
    pr.renderOrder = 3
    this.anatomia = [malla(r.geo.maniqui, materialManiqui(this.corteAnatomia)), malla(r.geo.musculos, materialMusculos(this.musculo, this.corteAnatomia, n)), pr]
    this.transicion(0)
  }

  poner(s: Solucion) {
    this.raiz.position.set(s.p[0], s.p[1], s.p[2])
    for (let i = 0; i < this.huesos.length; i++) {
      const q = s.q[i]
      this.huesos[i].quaternion.set(q[0], q[1], q[2], q[3])
    }
  }

  get maniqui() { return this.anatomia[0] }
  get musculos() { return this.anatomia[1] }

  /** 0 = figura vestida, 1 = anatomía; los valores intermedios barren el cuerpo de pies a cabeza. */
  transicion(k: number) {
    const y = k <= 0 ? -1 : k >= 1 ? 9 : -0.04 + k * (this.r.esqueleto.altura + 0.1)
    // vestido: visible por encima del corte; anatomía: por debajo
    this.corteVestido.uCorte.value = y
    this.corteVestido.uSentido.value = -1
    this.corteAnatomia.uCorte.value = y
    this.corteAnatomia.uSentido.value = 1
    this.vestido.forEach((m) => (m.visible = k < 1))
    this.anatomia.forEach((m) => (m.visible = k > 0))
  }

  parpadeo(x: number) {
    this.cara.uParpado.value = x
  }
  mirada(x: number, y: number) {
    this.cara.uMirada.value.set(x, y)
  }

  liberar() {
    for (const m of [...this.vestido, ...this.anatomia]) (m.material as THREE.Material).dispose()
    this.vestido[0].skeleton.dispose()
  }
}
