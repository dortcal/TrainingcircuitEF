/** Piezas compartidas por la segunda colección de animaciones. */
import type { V3 } from '../../mat'
import type { Brazo, FormaMano, Pierna, Postura, Referencia } from '../../postura'
import type { Cuadro } from '../../clip'
import { ang, espejo, k, pisa } from '../base'

export const RAD = Math.PI / 180

export const mano = (en: V3, palma: V3, dedos: V3, codoHacia: V3, rel: Referencia = 'mundo', forma: FormaMano = 'plana'): Brazo => ({ en, rel, palma, dedos, codoHacia, mano: forma })
export const colcha = (z = 0, largo = 1.9, x = 0, giro = 0) => ({ tipo: 'colchoneta' as const, en: [x, 0, z] as V3, largo, giro })
/** Brazo o pierna descritos para la izquierda y pasados a la derecha. */
export const bD = (b: Brazo): Brazo => espejo({ brazoI: b }).brazoD!
export const pD = (p: Pierna): Pierna => espejo({ piernaI: p }).piernaD!
export const dos = (b: Brazo): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: b, brazoD: bD(b) })
export const en = (p: Postura, z: number, rumbo = 0, x = 0): Postura => ({ ...p, sitio: { x, z, rumbo } })
export const enTodos = (c: Cuadro[], z: number, rumbo = 0, x = 0): Cuadro[] => c.map((q) => ({ ...q, p: en(q.p, z, rumbo, x) }))
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t

/** Apoyos de una marcha a cuatro patas: posición y altura de cada mano o pie en la fase x. */
export function pata(x: number, desfase: number, viaje: number, apoyo = 0.62) {
  const u = (((x + desfase) % 1) + 1) % 1
  if (u <= apoyo) return { d: viaje * (0.5 - u / apoyo), y: 0 }
  const s = (u - apoyo) / (1 - apoyo)
  return { d: viaje * (s * s * (3 - 2 * s) - 0.5), y: Math.sin(Math.PI * s) }
}

/** De rodillas; `cae` son los grados que el cuerpo, en bloque, se inclina hacia delante. */
export const rodillas = (cae = 0, abre = 0.0): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.056 + 0.3685 * Math.cos(cae * RAD), z: 0.3685 * Math.sin(cae * RAD), inclina: cae },
  pierna: ang([0, abre, 0], 90 - cae, -46), cabeza: [-cae * 0.2],
})
/** Sentado sobre los talones (0 = de rodillas, 1 = sobre los talones). */
export const talones = (t: number, inclina = 0): Postura => {
  const h = 62 * t
  return { apoyo: 'libre', pelvis: { x: 0, y: 0.054 + 0.37 * Math.cos(h * RAD), z: -0.37 * Math.sin(h * RAD), inclina }, pierna: ang([inclina + h, 4, 0], 90 + h, -56) }
}
export { k }

/** Pelvis tumbada con la cabeza hacia -Z y rodada `r` grados: 0 boca arriba, 90 sobre el costado izquierdo, 180 boca abajo. */
export const tendido = (r: number) => {
  const s = r < 0 ? -1 : 1
  return { x: 0, z: 0, gira: 90 * s, inclina: Math.abs(r) - 90, ladea: 90 * s }
}
/** Sentado en el borde de un banco colocado en z = -0,42. */
export const enBanco = (inclina = 2): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: 0.395, z: -0.36, inclina }, pierna: pisa(0.12, 0.1, { giro: 6 }) })
