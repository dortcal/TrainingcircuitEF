/** Prepara (y recuerda) las animaciones: se calculan la primera vez que se piden. */
import type { ArchivoFigura } from '../movimiento/esqueleto'
import { type Clip, type Horneado, hornear } from '../movimiento/clip'
import { Cuerpo } from '../movimiento/solver'
import { Sondas } from '../movimiento/sondas'
import { type RecursosFigura, recursosFigura } from './actor'

export class Horno {
  readonly rec: RecursosFigura
  readonly cuerpo: Cuerpo
  private memoria = new Map<Clip, Horneado[]>()
  private tope: number

  constructor(archivo: ArchivoFigura, tope = 40) {
    this.rec = recursosFigura(archivo)
    this.cuerpo = new Cuerpo(this.rec.esqueleto)
    this.cuerpo.sondas = new Sondas(archivo)
    this.tope = tope
  }

  preparar(clip: Clip): Horneado[] {
    let h = this.memoria.get(clip)
    if (h) this.memoria.delete(clip)
    else {
      h = []
      for (let i = 0; i < clip.actores.length; i++) h.push(hornear(clip, i, this.cuerpo, h[0]))
    }
    this.memoria.set(clip, h)
    if (this.memoria.size > this.tope) this.memoria.delete(this.memoria.keys().next().value!)
    return h
  }
}
