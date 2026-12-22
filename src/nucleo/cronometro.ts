/**
 * Reloj de la sesión. Recorre los tramos de un guion contando con la hora real, no con el número de tics:
 * si el navegador se duerme un momento, al volver está donde debe.
 */
export interface TramoReloj {
  segundos: number
  /** Termina cuando alguien lo dice, no cuando se acaba el tiempo. */
  abierto?: boolean
}
export interface Lectura {
  paso: number
  /** Milisegundos dentro del tramo. */
  lleva: number
  anda: boolean
  fin: boolean
}

export class Cronometro {
  private paso: number
  /** Milisegundos acumulados hasta `desde`. */
  private base: number
  private desde: number | null = null
  private fin = false

  constructor(
    private readonly tramos: readonly TramoReloj[],
    private readonly ahora: () => number = () => performance.now(),
    inicio: { paso?: number; lleva?: number } = {},
  ) {
    this.paso = Math.min(Math.max(0, inicio.paso ?? 0), Math.max(0, tramos.length - 1))
    this.base = Math.max(0, inicio.lleva ?? 0)
    this.fin = !tramos.length
  }

  lee(): Lectura {
    let lleva = this.base + (this.desde === null ? 0 : this.ahora() - this.desde)
    while (this.desde !== null && !this.fin) {
      const t = this.tramos[this.paso]
      const dura = t.segundos * 1000
      if (t.abierto || lleva < dura) break
      if (this.paso === this.tramos.length - 1) {
        this.termina()
        return this.lee()
      }
      // Lo que sobra pasa al tramo siguiente: el error no se acumula.
      lleva -= dura
      this.paso++
      this.base = lleva
      this.desde = this.ahora()
    }
    return { paso: this.paso, lleva, anda: this.desde !== null, fin: this.fin }
  }
  sigue() {
    if (this.desde === null && !this.fin) this.desde = this.ahora()
  }
  para() {
    const { lleva } = this.lee()
    if (this.desde === null) return
    this.base = lleva
    this.desde = null
  }
  salta(paso: number) {
    if (!this.tramos.length) return
    if (paso >= this.tramos.length) return this.termina()
    this.fin = false
    this.paso = Math.max(0, paso)
    this.base = 0
    if (this.desde !== null) this.desde = this.ahora()
  }
  siguiente() { this.salta(this.lee().paso + 1) }
  /** Como en un reproductor: la primera vez vuelve al principio del tramo; si acaba de empezar, al anterior. */
  anterior() {
    const { paso, lleva, fin } = this.lee()
    if (fin) return this.salta(this.tramos.length - 1)
    this.salta(lleva > 2500 ? paso : paso - 1)
  }
  /** Segundos que quedan en total, contando lo previsto en los tramos abiertos. */
  restante(): number {
    const { paso, lleva, fin } = this.lee()
    if (fin) return 0
    return this.tramos.slice(paso).reduce((s, t) => s + t.segundos, 0) - Math.min(lleva / 1000, this.tramos[paso].segundos)
  }
  private termina() {
    this.fin = true
    this.paso = Math.max(0, this.tramos.length - 1)
    this.base = (this.tramos[this.paso]?.segundos ?? 0) * 1000
    this.desde = null
  }
}
