/**
 * Iconos de la aplicación en PNG a partir de `public/iconos/icono.svg`.
 *   node herramientas/taller/iconos.mjs
 * El recortable va a sangre y con la marca más pequeña: cada sistema le da su propia forma.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abreNavegador } from './navegador.mjs'

const carpeta = fileURLToPath(new URL('../../public/iconos/', import.meta.url))
const icono = readFileSync(`${carpeta}icono.svg`, 'utf8')
const sangre = icono.replace(' rx="21"', '')
const recortable = sangre.replace('translate(12.75 12) scale(1.5)', 'translate(17.45 16.8) scale(1.3)')

const navegador = await abreNavegador()
const pagina = await navegador.newPage()
for (const [nombre, svg, lado] of [['icono-180', sangre, 180], ['icono-192', icono, 192], ['icono-512', icono, 512], ['recortable-512', recortable, 512]]) {
  await pagina.setViewportSize({ width: lado, height: lado })
  await pagina.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`)
  await pagina.screenshot({ path: `${carpeta}${nombre}.png`, omitBackground: true })
}
await navegador.close()
