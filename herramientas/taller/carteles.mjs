/**
 * Genera las miniaturas de la biblioteca (public/carteles) con el mismo motor que usa la aplicación y anota en
 * src/movimiento/carteles.json el instante de cada una, para que la animación arranque justo desde esa imagen.
 *   npx vite --config herramientas/taller/vite.config.ts
 *   node herramientas/taller/carteles.mjs [id ...]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abreNavegador } from './navegador.mjs'

const destino = fileURLToPath(new URL('../../public/carteles/', import.meta.url))
mkdirSync(destino, { recursive: true })
const indice = fileURLToPath(new URL('../../src/movimiento/carteles.json', import.meta.url))
const tiempos = existsSync(indice) ? JSON.parse(readFileSync(indice, 'utf8')) : {}
/** Instantes elegidos a mano cuando el más extremo no es el más claro. */
const ELEGIDOS = {
  almeja: 1.2,
  'aro-volador': 0.85,
  'balon-cintura': 1.2,
  'bota-gira': 0.6,
  'bote-carrera': 0,
  cobra: 2.32,
  'cruza-abre': 0,
  'giro-balon': 1.8,
  'grua-balon': 2,
  gusano: 2.04,
  junco: 1.5,
  lenador: 0,
  'letras-espalda': 0.8,
  'levanta-sin-manos': 1.4,
  'pase-pecho-medicinal': 0.56,
  percusion: 0,
  'roba-peto': 1.04,
  'salto-recepcion': 1.74,
  trono: 3,
  trueno: 0.8,
  'vallas-rodilla-alta': 1.24,
}
/** Encuadres más altos (metros) para lo que vuela o se sostiene por encima de la cabeza. */
const ALTOS = { 'aro-volador': 2.9, lenador: 2.5, 'orbita-balon': 2.5, 'pica-palma': 2.9, 'toque-dedos': 2.7 }
const nav = await abreNavegador()
const p = await nav.newPage()
p.on('pageerror', (e) => console.error(String(e)))
await p.goto('http://localhost:5199/herramientas/taller/index.html')
await p.waitForFunction('window.listo', null, { timeout: 60000 })
const ids = process.argv.length > 2 ? process.argv.slice(2) : await p.evaluate('clips')
let total = 0
for (const id of ids) {
  tiempos[id] = ELEGIDOS[id] ?? await p.evaluate((i) => window.instante(i), id)
  const url = await p.evaluate(([i, t, alto]) => window.cartel(i, t, alto), [id, tiempos[id], ALTOS[id]])
  const b = Buffer.from(url.split(',')[1], 'base64')
  total += b.length
  writeFileSync(`${destino}${id}.webp`, b)
}
writeFileSync(indice, JSON.stringify(Object.fromEntries(Object.entries(tiempos).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n')
console.log(`${ids.length} miniaturas, ${(total / 1024).toFixed(0)} KB`)
await nav.close()
