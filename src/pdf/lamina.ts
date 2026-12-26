/** El dibujo del cuerpo, sobre un fondo liso, listo para el papel. */
import type { Foto } from './fotos'

export async function lamina(url: string, fondo: string): Promise<Foto> {
  const i = new Image()
  i.src = url
  await i.decode()
  const l = document.createElement('canvas')
  l.width = i.naturalWidth, l.height = i.naturalHeight
  const x = l.getContext('2d')!
  x.fillStyle = fondo
  x.fillRect(0, 0, l.width, l.height)
  x.drawImage(i, 0, 0)
  return { url: l.toDataURL('image/jpeg', 0.9), alias: `${url}-${fondo}` }
}
