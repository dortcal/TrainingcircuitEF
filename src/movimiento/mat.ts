/** Matemática mínima del motor de movimiento: vectores [x,y,z] y cuaterniones [x,y,z,w]. */
export type V3 = [number, number, number]
export type Q4 = [number, number, number, number]

export const RAD = Math.PI / 180
export const v3 = (x = 0, y = 0, z = 0): V3 => [x, y, z]
export const sumar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const restar = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const escalar = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const largo = (a: V3) => Math.hypot(a[0], a[1], a[2])
export const unidad = (a: V3): V3 => {
  const l = largo(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
export const mezclar = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const acotar = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const suave = (x: number, a = 0, b = 1) => {
  const t = acotar((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export const Q0: Q4 = [0, 0, 0, 1]
export const qmul = (a: Q4, b: Q4): Q4 => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
]
export const qconj = (q: Q4): Q4 => [-q[0], -q[1], -q[2], q[3]]
export const qnorm = (q: Q4): Q4 => {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]
}
export const qrot = (q: Q4, v: V3): V3 => {
  const [x, y, z, w] = q
  const tx = 2 * (y * v[2] - z * v[1])
  const ty = 2 * (z * v[0] - x * v[2])
  const tz = 2 * (x * v[1] - y * v[0])
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]
}
/** Giros elementales en grados. */
export const giroX = (g: number): Q4 => [Math.sin((g * RAD) / 2), 0, 0, Math.cos((g * RAD) / 2)]
export const giroY = (g: number): Q4 => [0, Math.sin((g * RAD) / 2), 0, Math.cos((g * RAD) / 2)]
export const giroZ = (g: number): Q4 => [0, 0, Math.sin((g * RAD) / 2), Math.cos((g * RAD) / 2)]

/** Cuaternión de una base ortonormal (columnas x, y, z). */
export function qbase(x: V3, y: V3, z: V3): Q4 {
  const m00 = x[0], m11 = y[1], m22 = z[2]
  const tr = m00 + m11 + m22
  if (tr > 0) {
    const s = 0.5 / Math.sqrt(tr + 1)
    return [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22)
    return [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22)
    return [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11)
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s]
}

/** Marco con +Y exacto y +Z lo más próximo posible a la dirección dada. */
export function marcoYZ(y: V3, z: V3): Q4 {
  const yy = unidad(y)
  let zz = restar(z, escalar(yy, punto(z, yy)))
  if (largo(zz) < 1e-6) {
    const alt: V3 = Math.abs(yy[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]
    zz = restar(alt, escalar(yy, punto(alt, yy)))
  }
  zz = unidad(zz)
  return qbase(cruz(yy, zz), yy, zz)
}

/** Rotación mínima que lleva a hasta b. */
export function arco(a: V3, b: V3): Q4 {
  const u = unidad(a), v = unidad(b)
  const d = punto(u, v)
  if (d < -0.999999) {
    const eje = unidad(Math.abs(u[0]) < 0.9 ? cruz(u, [1, 0, 0]) : cruz(u, [0, 1, 0]))
    return [eje[0], eje[1], eje[2], 0]
  }
  const c = cruz(u, v)
  return qnorm([c[0], c[1], c[2], 1 + d])
}

/** Ángulo (grados) de giro de q alrededor de +Y. */
export const torsionY = (q: Q4) => {
  const s = q[3] < 0 ? -1 : 1
  return (2 * Math.atan2(q[1] * s, q[3] * s)) / RAD
}

export function qlog(q: Q4): V3 {
  const s = q[3] < 0 ? -1 : 1
  const v: V3 = [q[0] * s, q[1] * s, q[2] * s]
  const l = largo(v)
  if (l < 1e-9) return [2 * v[0], 2 * v[1], 2 * v[2]]
  return escalar(v, (2 * Math.atan2(l, q[3] * s)) / l)
}
export function qexp(v: V3): Q4 {
  const a = largo(v)
  if (a < 1e-9) return [v[0] / 2, v[1] / 2, v[2] / 2, 1]
  const s = Math.sin(a / 2) / a
  return [v[0] * s, v[1] * s, v[2] * s, Math.cos(a / 2)]
}
export function qslerp(a: Q4, b: Q4, t: number): Q4 {
  const d = qlog(qmul(qconj(a), b))
  return qmul(a, qexp(escalar(d, t)))
}
export const anguloEntre = (a: V3, b: V3) => Math.acos(acotar(punto(unidad(a), unidad(b)), -1, 1)) / RAD
