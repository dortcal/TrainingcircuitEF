/**
 * Genera las miniaturas de la biblioteca (public/carteles) con el mismo motor que usa la aplicación y anota en
 * src/movimiento/carteles.json el instante de cada una, para que la animación arranque justo desde esa imagen.
 *   npx vite --config herramientas/taller/vite.config.ts
 *   node herramientas/taller/carteles.mjs [id ...]
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
let pw
try { pw = require('playwright') } catch { pw = require('/opt/node22/lib/node_modules/playwright') }
const destino = fileURLToPath(new URL('../../public/carteles/', import.meta.url))
mkdirSync(destino, { recursive: true })
const indice = fileURLToPath(new URL('../../src/movimiento/carteles.json', import.meta.url))
const tiempos = existsSync(indice) ? JSON.parse(readFileSync(indice, 'utf8')) : {}
/** Instantes elegidos a mano cuando el más extremo no es el más claro. */
const ELEGIDOS = {
  'balon-cintura': 1.2,
  'bote-carrera': 0,
  cobra: 2.32,
  'giro-balon': 1.8,
  gusano: 2.04,
  'pase-pecho-medicinal': 0.56,
  'roba-peto': 1.04,
  'salto-recepcion': 1.74,
  'vallas-rodilla-alta': 1.24,
}
const nav = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const p = await nav.newPage()
p.on('pageerror', (e) => console.error(String(e)))
await p.goto('http://localhost:5199/herramientas/taller/index.html')
await p.waitForFunction('window.listo', null, { timeout: 60000 })
const ids = process.argv.length > 2 ? process.argv.slice(2) : await p.evaluate('clips')
let total = 0
for (const id of ids) {
  tiempos[id] = ELEGIDOS[id] ?? await p.evaluate((i) => window.instante(i), id)
  const url = await p.evaluate(([i, t]) => window.cartel(i, t), [id, tiempos[id]])
  const b = Buffer.from(url.split(',')[1], 'base64')
  total += b.length
  writeFileSync(`${destino}${id}.webp`, b)
}
writeFileSync(indice, JSON.stringify(Object.fromEntries(Object.entries(tiempos).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n')
console.log(`${ids.length} miniaturas, ${(total / 1024).toFixed(0)} KB`)
await nav.close()
