/** Láminas rotuladas: qué músculos se ven en cada cara del cuerpo y dónde va su nombre. Las usan la pantalla y el PDF. */
import { MUS, type MusculoId } from '../musculos'
import { MUSCULOS_DE } from './comun'
import PUNTOS from './lamina.json'

export type Cara = 'frente' | 'espalda'
export const CARAS: { id: Cara; nombre: string }[] = [{ id: 'frente', nombre: 'De frente' }, { id: 'espalda', nombre: 'De espaldas' }]
/** Ancho entre alto de las imágenes de `public/teoria`. */
export const PROPORCION = 632 / 1292

export interface Rotulo {
  id: MusculoId
  lado: 'izquierda' | 'derecha'
  /** Punto que señala, en partes del ancho y del alto de la imagen. */
  punto: [number, number]
  /** Altura del nombre, en partes del alto. */
  y: number
}

/** Imagen con los músculos de la lista en color. */
export const imagenDe = (ids: MusculoId[], cara: Cara) => {
  const curso = Object.entries(MUSCULOS_DE).find(([, l]) => l.length === ids.length && ids.every((id) => l.includes(id)))?.[0]
  return curso && `./teoria/${curso}-${cara}.webp`
}
/** Con muchos músculos la lámina alterna dos tonos para separarlos (igual que en `herramientas/taller`). */
export const dosTonos = (ids: MusculoId[]) => ids.length > 9

/** Reparte los nombres a los dos lados sin que se pisen: `hueco` es la distancia mínima entre dos, en partes del alto. */
export function rotulos(ids: MusculoId[], cara: Cara, hueco: number): Rotulo[] {
  const sitios = PUNTOS[cara] as unknown as Record<MusculoId, [number, number][]>
  const cuenta = { izquierda: 0, derecha: 0 }
  const l = ids.filter((id) => (MUS[id].vista > 110) === (cara === 'espalda'))
    .sort((a, b) => sitios[a][0][1] - sitios[b][0][1])
    .map((id): Rotulo => {
      const p = sitios[id]
      const lado = p.length === 1 ? (p[0][0] < 0.5 ? 'izquierda' : 'derecha') : cuenta.izquierda <= cuenta.derecha ? 'izquierda' : 'derecha'
      cuenta[lado]++
      const punto = p.length === 1 ? p[0] : p[lado === 'izquierda' ? 0 : 1]
      return { id, lado, punto, y: punto[1] }
    })
  for (const lado of ['izquierda', 'derecha'] as const) {
    const m = l.filter((r) => r.lado === lado).sort((a, b) => a.y - b.y)
    // se empujan hacia abajo y, si se salen, todos hacia arriba; varias pasadas los centran en su sitio
    for (let k = 0; k < 40; k++) {
      for (let i = 1; i < m.length; i++) {
        const falta = hueco - (m[i].y - m[i - 1].y)
        if (falta > 0) m[i - 1].y -= falta / 2, m[i].y += falta / 2
      }
      if (m.length) m[0].y = Math.max(hueco / 2, m[0].y), m[m.length - 1].y = Math.min(1 - hueco / 2, m[m.length - 1].y)
    }
  }
  return l
}
