/** Convierte el archivo de la figura en geometrías de three.js. La musculatura se guarda solo del lado izquierdo y se refleja aquí. */
import * as THREE from 'three'
import type { ArchivoFigura } from '../movimiento/esqueleto'
import { BOCA } from './materiales'

type Bruto = Uint8Array | Uint16Array | Int8Array

export interface GeometriasFigura {
  cuerpo: THREE.BufferGeometry
  pelo: Record<'coleta' | 'rizos', THREE.BufferGeometry>
  maniqui: THREE.BufferGeometry
  musculos: THREE.BufferGeometry
  /** Solo los músculos profundos: se ven por transparencia cuando trabajan. */
  profundos: THREE.BufferGeometry
}

function canal(f: ArchivoFigura, malla: string, nombre: string): Bruto {
  const [o, tipo, n] = f.cab.mallas[malla][nombre] as [number, string, number]
  const b = f.base + o
  if (tipo === 'uint16') return new Uint16Array(f.datos, b, n)
  if (tipo === 'int8') return new Int8Array(f.datos, b, n)
  return new Uint8Array(f.datos, b, n)
}

/** De planos por componente a datos entrelazados. */
function entrelazar<T extends Float32Array | Uint8Array | Int8Array>(a: Bruto, nv: number, k: number, salida: T, f = (x: number, _c: number) => x): T {
  for (let c = 0; c < k; c++) for (let i = 0; i < nv; i++) salida[i * k + c] = f(a[c * nv + i], c)
  return salida
}

interface Partes {
  pos: Float32Array
  nor: Float32Array
  hue: Uint8Array
  pes: Uint8Array
  ind: Uint16Array
  nv: number
}
function basicos(f: ArchivoFigura, malla: string): Partes {
  const m = f.cab.mallas[malla]
  const { nv, min, max } = m
  return {
    nv,
    pos: entrelazar(canal(f, malla, 'pos'), nv, 3, new Float32Array(nv * 3), (x, c) => min[c] + (x / 65535) * (max[c] - min[c])),
    nor: entrelazar(canal(f, malla, 'nor'), nv, 3, new Float32Array(nv * 3), (x) => x / 127),
    hue: entrelazar(canal(f, malla, 'hueso'), nv, 4, new Uint8Array(nv * 4)),
    pes: entrelazar(canal(f, malla, 'peso'), nv, 4, new Uint8Array(nv * 4)),
    ind: canal(f, malla, 'ind') as Uint16Array,
  }
}

function geometria(p: { pos: Float32Array; nor: Float32Array; hue: Uint8Array; pes: Uint8Array }, ind: Uint16Array | Uint32Array) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(p.nor, 3))
  g.setAttribute('skinIndex', new THREE.BufferAttribute(p.hue, 4))
  g.setAttribute('skinWeight', new THREE.BufferAttribute(p.pes, 4, true))
  g.setIndex(new THREE.BufferAttribute(ind, 1))
  // la figura se mueve mucho: se evita el descarte por caja calculada en reposo
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 4)
  return g
}

/** Cuatro canales de 8 bits en un solo atributo. */
function datos(f: ArchivoFigura, malla: string, nombres: (string | null)[]) {
  const nv = f.cab.mallas[malla].nv
  const r = new Uint8Array(nv * 4)
  nombres.forEach((n, c) => {
    if (!n) return
    const a = canal(f, malla, n)
    for (let i = 0; i < nv; i++) r[i * 4 + c] = a[i]
  })
  return r
}

/** Gesto amable en reposo: comisuras y pómulos ligeramente elevados. */
function sonrisa(pos: Float32Array, y: number) {
  for (let i = 0; i < pos.length; i += 3) {
    const x = Math.abs(pos[i]), s = Math.sign(pos[i])
    if (pos[i + 1] < 1.34 || pos[i + 2] < 0.06) continue
    const g = (cx: number, cy: number, r: number) => Math.exp(-((x - cx) ** 2 + (pos[i + 1] - cy) ** 2) / (r * r))
    const c = g(0.0225, y + 0.001, 0.0085), p = g(0.042, y + 0.036, 0.016)
    pos[i] += s * (c * 0.0026 + p * 0.0008)
    pos[i + 1] += c * 0.0042 + p * 0.0018
    pos[i + 2] += -c * 0.0012 + p * 0.0018
  }
}

export function geometrias(f: ArchivoFigura): GeometriasFigura {
  const simple = (malla: string, canales: (string | null)[]) => {
    const b = basicos(f, malla)
    if (malla === 'cuerpo') sonrisa(b.pos, BOCA[0])
    const g = geometria(b, b.ind)
    g.setAttribute('aDatos', new THREE.BufferAttribute(datos(f, malla, canales), 4))
    return g
  }

  // --- musculatura: lado izquierdo + reflejo
  const b = basicos(f, 'musculos')
  const nv = b.nv
  const espejo = f.cab.huesos.map((h) => {
    const n = h.n.endsWith('I') ? h.n.slice(0, -1) + 'D' : h.n.endsWith('D') ? h.n.slice(0, -1) + 'I' : h.n
    const i = f.cab.huesos.findIndex((x) => x.n === n)
    return i < 0 ? f.cab.huesos.indexOf(h) : i
  })
  const doble = <T extends Float32Array | Uint8Array>(a: T, T: new (n: number) => T, fn: (x: number, i: number) => number) => {
    const r = new T(a.length * 2)
    r.set(a as never)
    for (let i = 0; i < a.length; i++) r[a.length + i] = fn(a[i], i)
    return r
  }
  const pos = doble(b.pos, Float32Array, (x, i) => (i % 3 === 0 ? -x : x))
  const nor = doble(b.nor, Float32Array, (x, i) => (i % 3 === 0 ? -x : x))
  const hue = doble(b.hue, Uint8Array, (x) => espejo[x])
  const pes = doble(b.pes, Uint8Array, (x) => x)
  const da = datos(f, 'musculos', ['parte', 'u', 'p', 'q'])
  const d2 = datos(f, 'musculos', ['tendon', 'luz', null, null])
  const nt = b.ind.length
  const ind = new Uint32Array(nt * 2)
  ind.set(b.ind)
  for (let i = 0; i < nt; i += 3) {
    ind[nt + i] = b.ind[i] + nv
    ind[nt + i + 1] = b.ind[i + 2] + nv
    ind[nt + i + 2] = b.ind[i + 1] + nv
  }
  const comun = { pos, nor, hue, pes }
  const aD = new THREE.BufferAttribute(doble(da, Uint8Array, (x) => x), 4)
  const aE = new THREE.BufferAttribute(doble(d2, Uint8Array, (x) => x), 4)
  const parte = da.filter((_, i) => i % 4 === 0)
  const honda = f.cab.partes.map((p) => p.profunda)
  const sel = (q: boolean) => {
    const r: number[] = []
    for (let i = 0; i < ind.length; i += 3) if (honda[parte[ind[i] % nv]] === q) r.push(ind[i], ind[i + 1], ind[i + 2])
    return new Uint32Array(r)
  }
  const mus = (q: boolean) => {
    const g = geometria(comun, sel(q))
    g.setAttribute('aDatos', aD)
    g.setAttribute('aExtra', aE)
    return g
  }

  return {
    cuerpo: simple('cuerpo', ['zona', 'borde', 'tono', 'luz']),
    pelo: { coleta: simple('pelo-coleta', ['zona', 'borde', 'tono', 'luz']), rizos: simple('pelo-rizos', ['zona', 'borde', 'tono', 'luz']) },
    maniqui: simple('maniqui', ['zona', null, null, 'luz']),
    musculos: mus(false),
    profundos: mus(true),
  }
}
