/** Material escolar en 3D. Cada pieza sabe actualizarse en el tiempo a partir de los actores. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { type V3, acotar, escalar, largo, mezclar, restar, sumar, unidad } from '../movimiento/mat'
import type { ClavePieza, ColorMaterial, Mano, SujecionBalon, Utileria } from '../movimiento/utileria'
import { PALMA } from '../movimiento/solver'
import type { Actor } from './actor'

export const COLORES: Record<ColorMaterial, string> = {
  amarillo: '#ffd21f', rojo: '#f0412c', azul: '#2f6bff', verde: '#12a870', naranja: '#ff7a1a', blanco: '#f4f6fb',
}

const estandar = (color: string, rugosidad = 0.6, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: rugosidad, metalness: 0, ...extra })

function caja(x: number, y: number, z: number, en: V3 = [0, 0, 0], r = 0.006) {
  // caja con canto redondeado barato: extrusión con bisel
  const f = new THREE.Shape()
  const w = x / 2 - r, h = z / 2 - r
  f.moveTo(-w, -h), f.lineTo(w, -h), f.lineTo(w, h), f.lineTo(-w, h), f.closePath()
  const g = new THREE.ExtrudeGeometry(f, { depth: Math.max(1e-4, y - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 2 })
  g.rotateX(-Math.PI / 2)
  g.translate(en[0], en[1] + r - y / 2, en[2])
  return g
}
const tubo = (r: number, l: number, seg = 14) => new THREE.CylinderGeometry(r, r, l, seg, 1)

/** Veta de madera pintada por código. */
function madera(color = '#d9a566') {
  const m = estandar(color, 0.48)
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nout vec3 vMad;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMad = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
in vec3 vMad;
float h1(float x){return fract(sin(x*91.7)*4375.5);} float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float ve = n1(vMad.z * 60. + n1(vMad.x * 2.2) * 5. + vMad.y * 40.) * .6 + n1(vMad.z * 190. + vMad.x * 3.) * .4;
diffuseColor.rgb *= mix(.80, 1.08, ve);`)
  }
  m.customProgramCacheKey = () => 'madera'
  return m
}

const malla = (g: THREE.BufferGeometry, m: THREE.Material) => {
  const x = new THREE.Mesh(g, m)
  x.castShadow = x.receiveShadow = true
  return x
}

export interface Pieza {
  obj: THREE.Object3D
  /** Se llama en cada fotograma, después de colocar a los actores. */
  mover?: (t: number, dur: number, actores: Actor[]) => void
}

/** Centro de la palma en el mundo. */
export function palma(a: Actor, lado: 'I' | 'D', fuera = 0): V3 {
  const b = a.huesos.find((h) => h.name === `mano${lado}`)!
  b.updateWorldMatrix(true, false)
  const v = new THREE.Vector3(PALMA[0], PALMA[1], PALMA[2] + fuera).applyMatrix4(b.matrixWorld)
  return [v.x, v.y, v.z]
}
/** Eje del puño: dirección transversal de la palma (del meñique al índice). */
export function ejePuno(a: Actor, lado: 'I' | 'D'): V3 {
  const b = a.huesos.find((h) => h.name === `mano${lado}`)!
  b.updateWorldMatrix(true, false)
  const v = new THREE.Vector3(lado === 'I' ? 1 : -1, 0, 0).transformDirection(b.matrixWorld)
  return [v.x, v.y, v.z]
}

const deMano = (m: Mano, A: Actor[], fuera = 0.012): V3 => palma(A[m.endsWith('2') ? 1 : 0], m.includes('I') ? 'I' : 'D', fuera)
const ARRIBA = new THREE.Vector3(0, 1, 0)

/** Lleva una pieza por sus claves. La malla está construida con su eje hacia arriba y el centro en el origen. */
function porClaves(obj: THREE.Object3D, K: ClavePieza[]): Pieza['mover'] {
  const hueso = (a: Actor, n: string) => {
    const b = a.huesos.find((h) => h.name === n)!
    b.updateWorldMatrix(true, false)
    return b.matrixWorld
  }
  const donde = (c: ClavePieza, A: Actor[]) => {
    const p = new THREE.Vector3(...c.p), q = new THREE.Quaternion().setFromUnitVectors(ARRIBA, new THREE.Vector3(...unidad(c.eje ?? [0, 1, 0])))
    if (c.en === 'cabeza') {
      const M = hueso(A[0], 'cabeza')
      return { p: p.applyMatrix4(M), q: new THREE.Quaternion().setFromRotationMatrix(M).multiply(q) }
    }
    if (c.en === 'pelvis') p.add(new THREE.Vector3().setFromMatrixPosition(hueso(A[0], 'pelvis')))
    else if (c.en) p.add(new THREE.Vector3(...deMano(c.en, A)))
    return { p, q }
  }
  return (t, dur, A) => {
    let i = K.length - 1
    while (i > 0 && t < K[i].t) i--
    const a = K[i], b = K[(i + 1) % K.length], t1 = i + 1 < K.length ? b.t : dur
    const T = t1 - a.t, s = acotar((t - a.t) / Math.max(1e-3, t1 - a.t), 0, 1)
    const x = donde(a, A), y = donde(b, A)
    obj.position.lerpVectors(x.p, y.p, s)
    if (a.vuela) obj.position.y += (9.81 * T * T * s * (1 - s)) / 2
    obj.quaternion.slerpQuaternions(x.q, y.q, s)
    if (a.voltea) obj.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a.voltea * Math.PI * s))
  }
}

export function crear(u: Utileria): Pieza {
  const girar = (o: THREE.Object3D, en: V3, giro = 0) => {
    o.position.set(...en)
    o.rotation.y = (giro * Math.PI) / 180
    return o
  }
  switch (u.tipo) {
    case 'banco': {
      const L = u.largo ?? 2.4, g = new THREE.Group()
      const w = madera()
      if (u.invertido) {
        // banco sueco invertido: se camina sobre el listón inferior
        g.add(malla(mergeGeometries([caja(L, 0.035, 0.24, [0, 0.0175, 0]), caja(L - 0.1, 0.1, 0.085, [0, 0.25, 0]), caja(0.05, 0.2, 0.2, [-L / 2 + 0.3, 0.13, 0]), caja(0.05, 0.2, 0.2, [L / 2 - 0.3, 0.13, 0])])!, w))
      } else {
        g.add(malla(caja(L, 0.035, 0.24, [0, 0.2825, 0], 0.012), w))
        g.add(malla(mergeGeometries([caja(L - 0.1, 0.085, 0.035, [0, 0.12, 0]), caja(0.045, 0.265, 0.2, [-L / 2 + 0.3, 0.1325, 0]), caja(0.045, 0.265, 0.2, [L / 2 - 0.3, 0.1325, 0])])!, madera('#c18d52')))
        g.add(malla(mergeGeometries([caja(0.07, 0.02, 0.26, [-L / 2 + 0.3, 0.01, 0]), caja(0.07, 0.02, 0.26, [L / 2 - 0.3, 0.01, 0])])!, estandar('#26304a', 0.8)))
      }
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'colchoneta': {
      const L = u.largo ?? 1.9, A = u.ancho ?? 0.95, g = new THREE.Group()
      g.add(malla(caja(A, 0.03, L, [0, -0.0148, 0], 0.012), estandar('#0b8f86', 0.85)))
      const b = malla(mergeGeometries([caja(A - 0.06, 0.002, 0.012, [0, 0.0009, L / 2 - 0.05], 0.0008), caja(A - 0.06, 0.002, 0.012, [0, 0.0009, -L / 2 + 0.05], 0.0008)])!, estandar('#8fded2', 0.8))
      b.castShadow = false
      g.add(b)
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'cono': {
      const h = u.alto ?? 0.3, g = new THREE.Group(), c = COLORES[u.color ?? 'naranja']
      const pr = [[0.115, 0], [0.11, 0.02], [0.026, h - 0.012], [0.018, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y))
      g.add(malla(new THREE.LatheGeometry(pr, 28), estandar(c, 0.5)))
      g.add(malla(caja(0.27, 0.018, 0.27, [0, 0.009, 0], 0.006), estandar(c, 0.55)))
      const r = (y: number) => 0.11 + (0.026 - 0.11) * ((y - 0.02) / (h - 0.032))
      const y0 = h * 0.52, y1 = h * 0.74
      const an = malla(new THREE.CylinderGeometry(r(y1) + 0.0015, r(y0) + 0.0015, y1 - y0, 28, 1, true), estandar('#ffffff', 0.4))
      an.position.y = (y0 + y1) / 2
      g.add(an)
      return { obj: girar(g, u.en), mover: u.mueve && porClaves(g, u.mueve) }
    }
    case 'aro': {
      const d = u.diametro ?? 0.6
      const m = malla(new THREE.TorusGeometry(d / 2, 0.0105, 10, 56).rotateX(Math.PI / 2), estandar(COLORES[u.color ?? 'amarillo'], 0.35))
      return { obj: girar(m, [u.en[0], u.en[1] + 0.0105, u.en[2]]), mover: u.mueve && porClaves(m, u.mueve) }
    }
    case 'pica': {
      const { de, a } = u, color = estandar(COLORES[u.color ?? 'rojo'], 0.35)
      const coloca = (m: THREE.Mesh, p: V3, q: V3) => {
        m.position.set(...mezclar(p, q, 0.5))
        m.quaternion.setFromUnitVectors(ARRIBA, new THREE.Vector3(...unidad(restar(q, p))))
      }
      if (typeof de !== 'string' && typeof a !== 'string') {
        const m = malla(tubo(0.0125, largo(restar(a, de))), color)
        coloca(m, de, a)
        return { obj: m, mover: u.mueve && porClaves(m, u.mueve) }
      }
      const m = malla(tubo(0.0125, 1), color)
      return {
        obj: m,
        mover: (_t, _d, A) => {
          const p = typeof de === 'string' ? deMano(de, A) : de, q = typeof a === 'string' ? deMano(a, A) : a
          coloca(m, p, q)
          m.scale.y = largo(restar(q, p)) + 2 * (u.sobra ?? 0.08)
        },
      }
    }
    case 'pica-suelo': {
      const m = malla(tubo(0.0125, u.largo ?? 1).rotateZ(Math.PI / 2), estandar(COLORES[u.color ?? 'rojo'], 0.35))
      return { obj: girar(m, [u.en[0], u.en[1] + 0.0125, u.en[2]], u.giro) }
    }
    case 'pica-manos': {
      const m = malla(tubo(0.0125, u.largo ?? 1), estandar(COLORES[u.color ?? 'rojo'], 0.35))
      return {
        obj: m,
        mover: (_t, _d, A) => {
          const a = A[u.actor ?? 0], i = palma(a, 'I', 0.012), d = palma(a, 'D', 0.012)
          m.position.set(...mezclar(i, d, 0.5))
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...unidad(restar(i, d))))
        },
      }
    }
    case 'valla': {
      const h = u.alto ?? 0.2, w = u.ancho ?? 0.62, r = 0.0135
      const barra = malla(tubo(r, w).rotateZ(Math.PI / 2).translate(0, h - r, 0), estandar(COLORES[u.color ?? 'amarillo'], 0.35))
      const pies = mergeGeometries([
        tubo(r, h - r).translate(-w / 2, (h - r) / 2, 0), tubo(r, h - r).translate(w / 2, (h - r) / 2, 0),
        tubo(r, 0.26).rotateX(Math.PI / 2).translate(-w / 2, r, 0), tubo(r, 0.26).rotateX(Math.PI / 2).translate(w / 2, r, 0),
        new THREE.SphereGeometry(r * 1.25, 10, 8).translate(-w / 2, h - r, 0), new THREE.SphereGeometry(r * 1.25, 10, 8).translate(w / 2, h - r, 0),
      ])!
      const g = new THREE.Group()
      g.add(barra, malla(pies, estandar('#f4f6fb', 0.4)))
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'escalera': {
      const p = u.paso ?? 0.4, w = u.ancho ?? 0.44, L = p * u.peldanos, g = new THREE.Group()
      const pel: THREE.BufferGeometry[] = []
      for (let i = 0; i <= u.peldanos; i++) pel.push(caja(w, 0.006, 0.032, [0, 0.005, i * p], 0.002))
      g.add(malla(mergeGeometries(pel)!, estandar('#ffd21f', 0.45)))
      g.add(malla(mergeGeometries([caja(0.026, 0.003, L, [-w / 2 + 0.02, 0.0025, L / 2], 0.001), caja(0.026, 0.003, L, [w / 2 - 0.02, 0.0025, L / 2], 0.001)])!, estandar('#1b2440', 0.85)))
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'espaldera': {
      // cara útil hacia +Z; barrotes ovalados cada 14 cm
      const A = 0.9, H = 2.4, g = new THREE.Group(), w = madera('#dfae72')
      g.add(malla(mergeGeometries([caja(0.04, H, 0.13, [-A / 2, H / 2, -0.065]), caja(0.04, H, 0.13, [A / 2, H / 2, -0.065])])!, w))
      const b: THREE.BufferGeometry[] = []
      for (let y = 0.14; y < H - 0.05; y += 0.14) b.push(tubo(0.019, A - 0.02, 12).rotateZ(Math.PI / 2).translate(0, y, y > H - 0.2 ? 0.02 : -0.035))
      g.add(malla(mergeGeometries(b)!, w))
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'pared': {
      const A = u.ancho ?? 1.6, H = u.alto ?? 1.9, g = new THREE.Group()
      const p = malla(caja(A, H, 0.06, [0, H / 2, -0.03], 0.012), estandar('#e8eef8', 0.9, { emissive: '#8f9dbd', emissiveIntensity: 0.32 }))
      const z = malla(caja(A, 0.34, 0.012, [0, 0.17, 0.004], 0.003), estandar('#2c5fe0', 0.7))
      g.add(p, z)
      return { obj: girar(g, u.en, u.giro) }
    }
    case 'linea': {
      const d = restar(u.a, u.de), L = largo(d)
      const g = new THREE.PlaneGeometry(u.ancho ?? 0.05, L).rotateX(-Math.PI / 2)
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: COLORES[u.color ?? 'blanco'], roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))
      m.receiveShadow = true
      const c = mezclar(u.de, u.a, 0.5)
      m.position.set(c[0], 0.002, c[2])
      m.rotation.y = Math.atan2(d[0], d[2])
      return { obj: m }
    }
    case 'balon':
      return balon(u)
    case 'comba':
      return comba(u)
    case 'cuerda':
      return cuerda(u)
    case 'peto-manos':
    case 'peto-cola':
      return peto(u)
  }
}

function balon(u: Extract<Utileria, { tipo: 'balon' }>): Pieza {
  const m = estandar(u.color ? COLORES[u.color] : u.medicinal ? '#1c2550' : COLORES.naranja, u.medicinal ? 0.7 : 0.5)
  const med = u.medicinal
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nout vec3 vBal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBal = normalize(position);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nin vec3 vBal;').replace('#include <color_fragment>', med
      ? `#include <color_fragment>
float cos1 = abs(vBal.y), cos2 = abs(vBal.x), cos3 = abs(vBal.z);
float w = .02; float cost = min(min(abs(cos1 - .58), abs(cos2 - .58)), abs(cos3 - .58));
diffuseColor.rgb = mix(diffuseColor.rgb * .45, diffuseColor.rgb * 1.25, smoothstep(w, w * 1.8, cost));
diffuseColor.rgb = mix(vec3(1., .64, .014), diffuseColor.rgb, smoothstep(.17, .185, abs(vBal.y + .06 * vBal.x)));`
      : `#include <color_fragment>
float a1 = abs(vBal.x), a2 = abs(vBal.y), a3 = abs(length(vec2(vBal.x, vBal.z - 1.15)) - .82), a4 = abs(length(vec2(vBal.x, vBal.z + 1.15)) - .82);
float cost = min(min(a1, a2), min(a3, a4));
diffuseColor.rgb = mix(vec3(.02, .02, .03), diffuseColor.rgb, smoothstep(.018, .03, cost));`)
  }
  m.customProgramCacheKey = () => (med ? 'balon-med' : 'balon')
  const o = malla(new THREE.SphereGeometry(u.radio, 40, 28), m)
  const V = u.vida
  const punto = (s: SujecionBalon, A: Actor[]): V3 => {
    if (s.en === 'libre' || s.en === 'suelo') return s.p
    if (s.en === 'rodillas' || s.en === 'pieI' || s.en === 'pieD') {
      const v = (n: string) => {
        const b = A[0].huesos.find((h) => h.name === n)!
        b.updateWorldMatrix(true, false)
        return b.matrixWorld
      }
      if (s.en === 'rodillas') return new THREE.Vector3().setFromMatrixPosition(v('piernaI')).add(new THREE.Vector3().setFromMatrixPosition(v('piernaD'))).multiplyScalar(0.5).toArray() as V3
      return new THREE.Vector3(0, -0.04 - u.radio - (s.fuera ?? 0), 0.0).applyMatrix4(v(`puntera${s.en.endsWith('I') ? 'I' : 'D'}`)).toArray() as V3
    }
    const a = A[s.en.endsWith('2') ? 1 : 0]
    const f = u.radio + (s.fuera ?? 0)
    if (s.en.startsWith('manos')) return mezclar(palma(a, 'I'), palma(a, 'D'), 0.5)
    return palma(a, s.en.includes('I') ? 'I' : 'D', f - PALMA[2])
  }
  return {
    obj: o,
    mover: (t, dur, A) => {
      let i = V.length - 1
      while (i > 0 && t < V[i].t) i--
      const s = V[i], n = V[(i + 1) % V.length]
      const t1 = i + 1 < V.length ? n.t : dur
      const k = acotar((t - s.t) / Math.max(1e-3, t1 - s.t), 0, 1)
      let p = punto(s, A)
      if (s.en === 'libre') {
        // vuelo parabólico hasta el siguiente punto
        const b = punto(n, A), T = t1 - s.t
        p = mezclar(s.p, b, k)
        p[1] += (9.81 * T * T * k * (1 - k)) / 2
      } else if (s.en === 'suelo') p = mezclar(s.p, punto(n, A), k)
      const ant = o.position.clone()
      o.position.set(...p)
      // rueda o gira según se desplaza
      const d = new THREE.Vector3(p[0] - ant.x, 0, p[2] - ant.z), l = d.length()
      if ((s.en === 'suelo' || s.en === 'libre') && l > 1e-5 && l < 0.3) {
        o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(d.z, 0, -d.x).normalize(), (l / u.radio) * (s.en === 'suelo' ? 1 : 0.35)))
      }
    },
  }
}

/** Tubo que se redibuja sobre una lista de puntos. */
class TuboVivo {
  readonly malla: THREE.Mesh
  private n: number
  private k = 7
  private r: number
  private g: THREE.BufferGeometry
  constructor(n: number, r: number, m: THREE.Material) {
    this.n = n
    this.r = r
    this.g = new THREE.BufferGeometry()
    this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * this.k * 3), 3))
    this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * this.k * 3), 3))
    const ix: number[] = []
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < this.k; j++) {
      const a = i * this.k + j, b = i * this.k + ((j + 1) % this.k)
      ix.push(a, b, a + this.k, b, b + this.k, a + this.k)
    }
    this.g.setIndex(ix)
    this.malla = malla(this.g, m)
    this.malla.frustumCulled = false
  }
  trazar(P: V3[]) {
    const pos = this.g.attributes.position as THREE.BufferAttribute, nor = this.g.attributes.normal as THREE.BufferAttribute
    let ref: V3 = [0, 0, 1]
    for (let i = 0; i < this.n; i++) {
      const d = unidad(restar(P[Math.min(this.n - 1, i + 1)], P[Math.max(0, i - 1)]))
      let a: V3 = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]]
      if (largo(a) < 1e-3) a = [1, 0, 0]
      a = unidad(a)
      const b: V3 = [a[1] * d[2] - a[2] * d[1], a[2] * d[0] - a[0] * d[2], a[0] * d[1] - a[1] * d[0]]
      ref = escalar(b, 1)
      for (let j = 0; j < this.k; j++) {
        const w = (j / this.k) * Math.PI * 2
        const v = sumar(escalar(a, Math.cos(w)), escalar(b, Math.sin(w)))
        nor.setXYZ(i * this.k + j, v[0], v[1], v[2])
        pos.setXYZ(i * this.k + j, P[i][0] + v[0] * this.r, P[i][1] + v[1] * this.r, P[i][2] + v[2] * this.r)
      }
    }
    pos.needsUpdate = nor.needsUpdate = true
  }
}

function comba(u: Extract<Utileria, { tipo: 'comba' }>): Pieza {
  const N = 44
  const t3 = new TuboVivo(N, 0.0042, estandar('#ffd21f', 0.4))
  const g = new THREE.Group()
  const mg = [0, 1].map(() => malla(tubo(0.0115, 0.13, 12), estandar('#f0412c', 0.45)))
  g.add(t3.malla, ...mg)
  return {
    obj: g,
    mover: (t, dur, A) => {
      const a = A[u.actor ?? 0]
      const manos = (['I', 'D'] as const).map((l) => {
        const p = palma(a, l, 0.01)
        return { p, e: unidad(sumar(ejePuno(a, l), [0, 0, 0])) }
      })
      // extremo exterior de cada empuñadura
      const cab = manos.map((m, i) => {
        // con los brazos cruzados las empuñaduras apuntan hacia el lado contrario
        const abre = acotar((manos[0].p[0] - manos[1].p[0]) / 0.15, -1, 1)
        const fuera: V3 = [i === 0 ? abre : -abre, -0.25, 0.12]
        const e = unidad(fuera)
        mg[i].position.set(...sumar(m.p, escalar(e, 0.035)))
        mg[i].quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...e))
        return sumar(m.p, escalar(e, 0.1))
      })
      const w = 2 * Math.PI * ((t / dur) * u.vueltas + u.fase)
      // con w = 0 la cuerda pasa bajo los pies; gira de atrás hacia delante por encima de la cabeza
      const c = mezclar(cab[0], cab[1], 0.5)
      const R0 = c[1] - 0.008, R = R0 + (Math.max(0.94, 1) - 1) * R0
      const dir: V3 = [0, -Math.cos(w), -Math.sin(w)]
      const P: V3[] = []
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1)
        const x = mezclar(cab[0], cab[1], s)
        const pan = Math.pow(Math.sin(Math.PI * s), 0.62)
        const ab = Math.sin(2 * Math.PI * s) * 0.1
        const q = sumar(x, escalar(dir, R * pan))
        P.push([q[0] + ab, Math.max(0.006, q[1]), q[2]])
      }
      t3.trazar(P)
    },
  }
}

function cuerda(u: Extract<Utileria, { tipo: 'cuerda' }>): Pieza {
  const por = u.onda ? 40 : 10, N = (u.puntos.length - 1) * por + 1
  const t3 = new TuboVivo(N, u.radio ?? 0.011, estandar('#e9ddc4', 0.9))
  return {
    obj: t3.malla,
    mover: (t, dur, A) => {
      const Q = u.puntos.map((p): V3 => {
        if (typeof p !== 'string') return p
        const a = A[p.endsWith('2') ? 1 : 0]
        const l = p.includes('I') ? 'I' : 'D'
        if (p.startsWith('pie')) {
          const b = a.huesos.find((h) => h.name === `puntera${l}`)!
          b.updateWorldMatrix(true, false)
          const v = new THREE.Vector3(0, -0.045, 0.0).applyMatrix4(b.matrixWorld)
          return [v.x, v.y, v.z]
        }
        return palma(a, l, 0.01)
      })
      const P: V3[] = []
      for (let i = 0; i < Q.length - 1; i++) for (let k = 0; k < por; k++) P.push(mezclar(Q[i], Q[i + 1], k / por))
      P.push(Q[Q.length - 1])
      if (u.onda) {
        // la onda nace en la primera mano y se apaga al llegar al extremo fijo
        const { alto, crestas, vueltas } = u.onda
        P.forEach((p, i) => {
          const s = i / (N - 1)
          p[1] = Math.max(0.012, p[1] + alto * Math.sin(Math.PI * Math.pow(s, 0.7)) * Math.sin(2 * Math.PI * (crestas * s - (vueltas * t) / dur)))
        })
      }
      t3.trazar(P)
    },
  }
}

/** Tela del peto: una banda ancha con la caída y el pliegue justos para leerse como tejido. */
function peto(u: Extract<Utileria, { tipo: 'peto-manos' | 'peto-cola' }>): Pieza {
  const N = 15, M = 5, g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * M * 3), 3))
  const ix: number[] = []
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) {
    const a = i * M + j
    ix.push(a, a + M, a + 1, a + 1, a + M, a + M + 1)
  }
  g.setIndex(ix)
  const m = malla(g, estandar(COLORES[u.color ?? 'verde'], 0.85, { side: THREE.DoubleSide }))
  m.frustumCulled = false
  const pos = g.attributes.position as THREE.BufferAttribute
  const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const tender = (P: V3[], ancho: (s: number) => number, lateral: V3, onda: number) => {
    for (let i = 0; i < N; i++) {
      const d = unidad(restar(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)]))
      let l = restar(lateral, escalar(d, lateral[0] * d[0] + lateral[1] * d[1] + lateral[2] * d[2]))
      l = largo(l) < 1e-3 ? [1, 0, 0] : unidad(l)
      const no = cruz(d, l), s = i / (N - 1), w = ancho(s)
      for (let j = 0; j < M; j++) {
        const x = j / (M - 1) - 0.5
        const q = sumar(P[i], sumar(escalar(l, x * w), escalar(no, onda * Math.cos(j * 2.4 + i * 0.5) * Math.min(1, s * 3))))
        pos.setXYZ(i * M + j, q[0], q[1], q[2])
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  }
  return {
    obj: m,
    mover: (t, _d, A) => {
      const P: V3[] = []
      if (u.tipo === 'peto-manos') {
        const a = A[u.actor ?? 0], p = palma(a, 'I', 0.01), q = palma(a, 'D', 0.01)
        for (let i = 0; i < N; i++) {
          const s = i / (N - 1), c = mezclar(p, q, s)
          P.push([c[0], c[1] - 0.05 * 4 * s * (1 - s) * Math.max(0, 0.75 - largo(restar(p, q))), c[2]])
        }
        tender(P, (s) => 0.045 + 0.1 * Math.sin(Math.PI * s), [0, 1, 0.2], 0.006)
        return
      }
      const r = u.roba && t >= u.roba.t ? u.roba : null
      const a = A[r ? r.actor : u.actor]
      let o: V3, lat: V3, atras: V3 = [0, 0, 0]
      if (r) (o = palma(a, r.mano, 0.01)), (lat = [1, 0, 0])
      else {
        const b = a.huesos.find((h) => h.name === 'pelvis')!
        b.updateWorldMatrix(true, false)
        const v = new THREE.Vector3(-0.135, 0.045, -0.02).applyMatrix4(b.matrixWorld), z = new THREE.Vector3(0, 0, 1).transformDirection(b.matrixWorld), x = new THREE.Vector3(-1, 0, 0).transformDirection(b.matrixWorld)
        o = [v.x, v.y, v.z], (lat = [z.x, 0, z.z]), (atras = [x.x, 0, x.z])
      }
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1), vaiven = 0.02 * s * Math.sin(t * 5.5 - s * 2)
        P.push([o[0] + atras[0] * 0.05 * Math.sin(Math.min(1, s * 2.4) * Math.PI * 0.5) + vaiven, Math.max(0.02, o[1] - 0.36 * s), o[2] + atras[2] * 0.05 * Math.sin(Math.min(1, s * 2.4) * Math.PI * 0.5) + vaiven * 0.6])
      }
      tender(P, (s) => 0.05 + 0.13 * Math.min(1, s * 1.8), lat, 0.007)
    },
  }
}

export function liberar(o: THREE.Object3D) {
  o.traverse((x) => {
    const m = x as THREE.Mesh
    m.geometry?.dispose()
    if (m.material) for (const y of Array.isArray(m.material) ? m.material : [m.material]) y.dispose()
  })
}
