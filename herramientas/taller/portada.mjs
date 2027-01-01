/**
 * Figuras fijas de la portada (src/recursos): lo que se ve mientras llega la escena en 3D. Hay que repetirlas si
 * cambian los accesos de la portada, sus ejercicios o el aspecto de la figura.
 *   npx vite --config herramientas/taller/vite.config.ts
 *   node herramientas/taller/portada.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abreNavegador } from './navegador.mjs'

const destino = fileURLToPath(new URL('../../src/recursos/', import.meta.url))
mkdirSync(destino, { recursive: true })
const nav = await abreNavegador()
for (const [nombre, viewport] of [['portada-alta', { width: 390, height: 760 }], ['portada-ancha', { width: 1366, height: 768 }]]) {
  // sin movimiento: la escena de la página no compite por el procesador
  const p = await nav.newPage({ viewport, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => console.error(String(e)))
  await p.goto('http://localhost:5199/')
  await p.waitForSelector('.portada')
  await p.evaluate(() => document.fonts.ready)
  const url = await p.evaluate(async () => (await import('/herramientas/taller/fijas.ts')).fijas(0.84))
  const b = Buffer.from(url.split(',')[1], 'base64')
  writeFileSync(`${destino}${nombre}.webp`, b)
  console.log(`${nombre}: ${(b.length / 1024).toFixed(0)} KB`)
  await p.close()
}
await nav.close()
