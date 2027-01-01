/** Dibuja en una columna las estaciones de la portada, sin fondo. Se ejecuta dentro de la propia portada: ver portada.mjs. */
import { abrirFigura } from '../../src/movimiento/esqueleto'
import { Horno } from '../../src/escena/horno'
import { Motor } from '../../src/escena/motor'
import { Portada } from '../../src/escena/portada'
import type { Estudio } from '../../src/escena/estudio'
import { CLIPS } from '../../src/movimiento/clips'
import { marcasDe, puestos } from '../../src/ui/paginas/Inicio'

/** Proporciones del recorte respecto a la altura de la marca; las mismas que en `inicio.css`. */
const ANCHO = 2.4, ALTO = 1.9, PIE = 0.72

export async function fijas(calidad: number) {
  const marco = document.querySelector<HTMLElement>('.portada')!
  const marcas = marcasDe(marco)
  const motor = new Motor(undefined, { conservar: true })
  const horno = new Horno(abrirFigura(new Uint8Array(await (await fetch('/figura/figura.bin')).arrayBuffer())))
  // la máxima que usa la escena en pantalla (`Estudio.densidad`)
  const densidad = 2
  const ancho = Math.round(Math.max(...marcas.map((m) => m.alto)) * ANCHO * densidad)
  const estudio = { motor, horno, entra() {}, sale() {}, despierta() {}, densidad: () => densidad } as unknown as Estudio
  const lienzo = document.createElement('canvas')
  const p = new Portada(estudio, lienzo, puestos(CLIPS), { quieta: true, recorte: true })
  await p.prepara()
  p.coloca(marco.clientWidth, marco.clientHeight, marcas, null)
  p.fotograma(0, 2000)
  const alto = Math.round((ancho * ALTO) / ANCHO)
  const tira = document.createElement('canvas')
  tira.width = ancho
  tira.height = alto * marcas.length
  const x = tira.getContext('2d')!
  x.imageSmoothingQuality = 'high'
  marcas.forEach((m, i) => {
    const w = m.alto * ANCHO * densidad, h = m.alto * ALTO * densidad
    x.save()
    x.beginPath()
    x.rect(0, i * alto, ancho, alto)
    x.clip()
    x.drawImage(lienzo, m.x * densidad - w / 2, m.y * densidad - h * PIE, w, h, 0, i * alto, ancho, alto)
    x.restore()
  })
  return tira.toDataURL('image/webp', calidad)
}
