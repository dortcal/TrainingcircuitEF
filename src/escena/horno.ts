/** Prepara (y recuerda) las animaciones: se calculan la primera vez que se piden, si se puede en segundo plano. */
import type { ArchivoFigura } from '../movimiento/esqueleto'
import type { Clip, Horneado } from '../movimiento/clip'
import { Cuerpo } from '../movimiento/solver'
import { Sondas } from '../movimiento/sondas'
import { type RecursosFigura, recursosFigura } from './actor'
import { hornearTodo } from './horno.nucleo'

/** Quien calcula fuera del hilo principal. Si falla, el horno sigue por su cuenta. */
export interface Ayudante {
  pide: (id: string) => Promise<Horneado[]>
}

export class Horno {
  readonly rec: RecursosFigura
  readonly cuerpo: Cuerpo
  ayudante: Ayudante | null = null
  private memoria = new Map<Clip, Horneado[]>()
  private encargos = new Map<Clip, Promise<Horneado[]>>()
  private tope: number

  constructor(archivo: ArchivoFigura, tope = 48) {
    this.rec = recursosFigura(archivo)
    this.cuerpo = new Cuerpo(this.rec.esqueleto)
    this.cuerpo.sondas = new Sondas(archivo)
    this.tope = tope
  }

  private guarda(clip: Clip, h: Horneado[]) {
    this.memoria.delete(clip)
    this.memoria.set(clip, h)
    if (this.memoria.size > this.tope) this.memoria.delete(this.memoria.keys().next().value!)
    return h
  }
  /** Cálculo inmediato. */
  preparar(clip: Clip): Horneado[] {
    return this.guarda(clip, this.memoria.get(clip) ?? hornearTodo(clip, this.cuerpo))
  }
  /** Cálculo en segundo plano. */
  async pedir(clip: Clip): Promise<Horneado[]> {
    const listo = this.memoria.get(clip)
    if (listo || !this.ayudante) return this.preparar(clip)
    let e = this.encargos.get(clip)
    if (!e) {
      e = this.ayudante.pide(clip.id).catch(() => {
        this.ayudante = null
        return hornearTodo(clip, this.cuerpo)
      }).then((h) => {
        this.encargos.delete(clip)
        return this.guarda(clip, h)
      })
      this.encargos.set(clip, e)
    }
    return e
  }
}
