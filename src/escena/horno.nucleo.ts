import { type Clip, type Horneado, hornear } from '../movimiento/clip'
import type { Cuerpo } from '../movimiento/solver'

export function hornearTodo(clip: Clip, cuerpo: Cuerpo): Horneado[] {
  const h: Horneado[] = []
  for (let i = 0; i < clip.actores.length; i++) h.push(hornear(clip, i, cuerpo, h[0]))
  return h
}
