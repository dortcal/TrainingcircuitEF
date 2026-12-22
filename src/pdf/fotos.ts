/** Fotogramas del movimiento para imprimir: salen del mismo motor que las animaciones de la pantalla. */
import type { Circuito } from '../dominio/circuitos/tipos'
import { cargaPiezas } from '../dominio/circuitos/calculo'
import type { Ejercicio } from '../dominio/ejercicios'
import { Estudio } from '../escena/estudio'
import { Vista } from '../escena/vista'
import type { Clip } from '../movimiento/clip'
import { CLIPS } from '../movimiento/clips'
import { POSES } from '../movimiento/clips/poses'

export interface Foto { url: string; alias: string }
export interface Instante {
  t: number
  /** Vacío cuando el fotograma pertenece a la misma fase que el anterior. */
  nombre: string
}

/** Momentos clave de cada ejercicio, con la fase a la que pertenecen. */
export function instantes(id: string): Instante[] {
  const c = CLIPS[id]
  const l = (c.poses ?? [0]).slice(0, 3).map((t) => ({ t, fase: c.fases.findLast((f) => f.t <= t + 1e-3) ?? c.fases[0] }))
  const variasFases = l.some((x) => x.fase !== l[0].fase)
  return l.map(({ t, fase }, k) => ({
    t,
    nombre: k && fase === l[k - 1].fase ? '' : variasFases && t < 0.05 ? 'Posición inicial' : fase.nombre,
  }))
}

/** Parte de la altura de un cartel que queda por debajo de los pies. */
export const SUELO_CARTEL = 0.12
/** La miniatura de la biblioteca, sin fondo. Todas comparten escala y suelo, y no necesita gráficos 3D. */
export async function cartel(id: string, fondo?: string): Promise<Foto | undefined> {
  const i = new Image()
  i.src = `./carteles/${id}.webp`
  try { await i.decode() } catch { return }
  const l = document.createElement('canvas')
  l.width = l.height = 512
  const x = l.getContext('2d')!
  if (fondo) x.fillStyle = fondo, x.fillRect(0, 0, 512, 512)
  x.drawImage(i, 0, 0)
  return { url: fondo ? l.toDataURL('image/jpeg', 0.88) : l.toDataURL('image/png'), alias: `cartel-${id}-${fondo}` }
}

export class Fotos {
  private tecnica: Vista
  private musculos: Vista
  private nota = document.createElement('canvas')
  private papel = document.createElement('canvas')

  private constructor(estudio: Estudio) {
    this.tecnica = new Vista(estudio, document.createElement('canvas'), { modo: 'aire', anda: false, margen: 1.1 })
    this.musculos = new Vista(estudio, document.createElement('canvas'), { modo: 'aire', anda: false, margen: 1.1, musculos: true })
  }
  /** `null` si el equipo no puede dibujar en 3D: el documento sale igualmente, con las miniaturas. */
  static async prepara(): Promise<Fotos | null> {
    try { return new Fotos(await Estudio.abre()) } catch { return null }
  }
  /** Con `fondo` nulo la imagen conserva la transparencia (PNG); con color, pesa mucho menos (JPEG). */
  private revela(v: Vista, t: number, w: number, h: number, fondo: string | null, radio: number, o: { margen?: number; az?: number; el?: number; sombra?: boolean }) {
    for (const l of [this.nota, this.papel]) l.width = w, (l.height = h)
    v.imagen(t, w, h, this.nota.getContext('2d')!, o)
    if (!fondo) return this.nota.toDataURL('image/png')
    const x = this.papel.getContext('2d')!
    x.fillStyle = '#fff'
    x.fillRect(0, 0, w, h)
    x.fillStyle = fondo
    x.beginPath()
    x.roundRect(0, 0, w, h, radio)
    x.fill()
    x.drawImage(this.nota, 0, 0)
    return this.papel.toDataURL('image/jpeg', 0.88)
  }
  async movimiento(id: string, t: number, w: number, h: number, fondo: string | null, radio = 14, margen = 1.12): Promise<Foto> {
    await this.tecnica.muestra(CLIPS[id])
    return { url: this.revela(this.tecnica, t, w, h, fondo, radio, { margen }), alias: `${id}-${t}-${w}-${fondo}` }
  }
  async anatomia(e: Ejercicio, t: number, w: number, h: number, fondo: string): Promise<Foto> {
    this.musculos.ajusta({ papeles: { principales: e.principales, secundarios: e.secundarios, estira: e.estira } })
    await this.musculos.muestra(CLIPS[e.id])
    return { url: this.revela(this.musculos, t, w, h, fondo, 14, { margen: 1.12 }), alias: `m-${e.id}-${w}` }
  }
  async carga(c: Circuito, az: number, w: number, h: number, fondo: string): Promise<Foto> {
    const pose: Clip = POSES.anatomica
    await this.musculos.muestra(pose)
    this.musculos.escena.carga(cargaPiezas(c))
    return { url: this.revela(this.musculos, 0, w, h, fondo, 0, { margen: 1.04, az, el: 3, sombra: false }), alias: `carga-${az}` }
  }
  libera() {
    this.tecnica.libera()
    this.musculos.libera()
  }
}
