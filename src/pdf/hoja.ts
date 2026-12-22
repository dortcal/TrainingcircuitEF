/** Papel y tinta: una capa fina sobre jsPDF con las fuentes, los colores y las medidas de la aplicación. Todo en milímetros. */
import { jsPDF } from 'jspdf'

export const TINTA = '#0b1b4d'
export const SUAVE = '#4a5a86'
export const PISTA = '#1f49c8'
export const NOCHE = '#0d1a44'
export const CAL = '#f4f7ff'
export const CLARO = '#e9eef6'
export const SENAL = '#ffd21f'

export type Fuente = 'titulo' | 'normal' | 'negrita'
export interface Estilo {
  fuente?: Fuente
  /** En puntos. */
  cuerpo?: number
  color?: string
  ancho?: number
  alinea?: 'left' | 'center' | 'right'
  /** Separación entre líneas respecto al cuerpo. */
  inter?: number
}
const FUENTES: Record<Fuente, string> = { titulo: 'archivo-ancha', normal: 'atkinson', negrita: 'atkinson-negrita' }
const MM = 25.4 / 72
const ARRIBA = 16
const PIE = 17

async function base64(ruta: string): Promise<string> {
  const r = await fetch(ruta)
  if (!r.ok) throw new Error(`No se encuentra ${ruta}`)
  const b = new Uint8Array(await r.arrayBuffer())
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}
/** Quita lo que las fuentes del documento no saben dibujar (emojis y otros alfabetos). */
export const limpia = (t: string) => t.replace(/[\u2009\u202f]/g, '\u00a0').replace(/[^\n\x20-\x7e\xa0-\xff€–—‘’“”•…−→]/g, '').replace(/ +(?=[ .,;:!?)])/g, '').trim()

export const mezcla = (a: string, b: string, k: number) => {
  const [x, y] = [a, b].map((h) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)))
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`
}

export class Hoja {
  readonly doc: jsPDF
  /** Altura por la que va el texto corrido. Las secciones que no ocupan páginas enteras escriben desde aquí. */
  y = ARRIBA
  /** Con `seco` no se dibuja nada: sirve para medir un bloque antes de decidir en qué página va. */
  seco = false

  private constructor(orientacion: 'portrait' | 'landscape') {
    this.doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: orientacion, compress: true })
  }
  static async crea(orientacion: 'portrait' | 'landscape' = 'portrait') {
    const h = new Hoja(orientacion)
    await Promise.all(Object.entries(FUENTES).map(async ([id, archivo]) => {
      h.doc.addFileToVFS(`${archivo}.ttf`, await base64(`./fuentes/${archivo}.ttf`))
      h.doc.addFont(`${archivo}.ttf`, id, 'normal')
    }))
    h.doc.setLanguage('es-ES')
    return h
  }
  get W() { return this.doc.internal.pageSize.getWidth() }
  get H() { return this.doc.internal.pageSize.getHeight() }
  pagina() {
    this.doc.addPage()
    this.y = ARRIBA
  }
  /** Milímetros libres hasta el pie. */
  get queda() { return this.H - PIE - this.y }
  /** Pasa de página si lo que viene no cabe entero. */
  reserva(alto: number) {
    if (this.y > ARRIBA && alto > this.queda) this.pagina()
  }

  private elige({ fuente = 'normal', cuerpo = 10 }: Estilo) {
    this.doc.setFont(fuente, 'normal')
    this.doc.setFontSize(cuerpo)
  }
  lineas(t: string, o: Estilo): string[] {
    this.elige(o)
    const limpio = limpia(t)
    return o.ancho ? (this.doc.splitTextToSize(limpio, o.ancho) as string[]) : limpio.split('\n')
  }
  anchoDe(t: string, o: Estilo) {
    this.elige(o)
    return this.doc.getTextWidth(limpia(t))
  }
  /** Escribe a partir del borde superior `y` y devuelve dónde termina. */
  texto(t: string, x: number, y: number, o: Estilo = {}): number {
    const l = this.lineas(t, o)
    const c = (o.cuerpo ?? 10) * MM
    const salto = c * (o.inter ?? 1.36)
    if (!this.seco) {
      this.doc.setTextColor(o.color ?? TINTA)
      l.forEach((s, i) => this.doc.text(s, x, y + c * 0.82 + i * salto, { align: o.alinea ?? 'left' }))
    }
    return y + (l.length - 1) * salto + c * 1.12
  }
  /** El cuerpo más grande con el que un texto cabe en el ancho y el número de líneas dados. */
  ajustado(t: string, o: Estilo & { ancho: number }, max: number, min: number, lineas: number) {
    const palabras = t.split(/[ \n]+/)
    for (let cuerpo = max; cuerpo > min; cuerpo -= 1) {
      // Ninguna palabra debe partirse por la mitad.
      if (palabras.every((p) => this.anchoDe(p, { ...o, cuerpo }) <= o.ancho) && this.lineas(t, { ...o, cuerpo }).length <= lineas) return cuerpo
    }
    return min
  }
  caja(x: number, y: number, w: number, h: number, color: string, r = 0) {
    if (this.seco || w <= 0 || h <= 0) return
    this.doc.setFillColor(color)
    r ? this.doc.roundedRect(x, y, w, h, r, r, 'F') : this.doc.rect(x, y, w, h, 'F')
  }
  marco(x: number, y: number, w: number, h: number, borde: string, grosor: number, relleno: string, r: number) {
    if (this.seco) return
    this.doc.setDrawColor(borde)
    this.doc.setLineWidth(grosor)
    this.doc.setFillColor(relleno)
    this.doc.roundedRect(x, y, w, h, r, r, 'FD')
  }
  circulo(x: number, y: number, r: number, o: { relleno?: string; borde?: string; grosor?: number }) {
    if (this.seco) return
    if (o.relleno) this.doc.setFillColor(o.relleno)
    if (o.borde) this.doc.setDrawColor(o.borde)
    if (o.grosor) this.doc.setLineWidth(o.grosor)
    this.doc.circle(x, y, r, o.relleno && o.borde ? 'FD' : o.relleno ? 'F' : 'S')
  }
  quebrada(p: [number, number][], color: string, grosor: number) {
    if (this.seco || p.length < 2) return
    this.doc.setDrawColor(color)
    this.doc.setLineWidth(grosor)
    this.doc.setLineJoin('round')
    this.doc.lines(p.slice(1).map(([x, y], i) => [x - p[i][0], y - p[i][1]]), p[0][0], p[0][1])
  }
  foto(f: { url: string; alias: string } | undefined, x: number, y: number, w: number, h: number) {
    if (!this.seco && f) this.doc.addImage(f.url, f.url.startsWith('data:image/png') ? 'PNG' : 'JPEG', x, y, w, h, f.alias, 'FAST')
  }
  /** El signo de la aplicación. */
  marca(x: number, y: number, t: number, color: string) {
    if (this.seco) return
    const k = t / 48
    const g = 7 * k
    this.doc.setLineCap('butt')
    const arco: [number, number][] = [[x + 43 * k, y + 8.5 * k]]
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 - (Math.PI * i) / 24
      arco.push([x + (23 + 15.5 * Math.cos(a)) * k, y + (24 + 15.5 * Math.sin(a)) * k])
    }
    arco.push([x + 43 * k, y + 39.5 * k])
    this.quebrada(arco, color, g)
    this.quebrada([[x + 16.5 * k, y + 24 * k], [x + 41 * k, y + 24 * k]], SENAL, g)
  }
}
