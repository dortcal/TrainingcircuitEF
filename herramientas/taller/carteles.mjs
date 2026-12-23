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
  'batida-valla': 1.5,
  'bota-gira': 0.6,
  'bote-carrera': 0,
  'burpee-salto': 3.06,
  'caida-largo': 1.55,
  charcos: 2.25,
  'choque-palmas': 1.05,
  cobra: 2.32,
  'comba-doble': 0.3,
  'cruza-abre': 0,
  'empuje-banco': 1.05,
  'flexion-despegue': 1.38,
  'giro-balon': 1.8,
  'grua-balon': 2,
  gusano: 2.04,
  junco: 1.5,
  'lateral-banco': 0.95,
  lenador: 0,
  'letras-espalda': 0.8,
  'levanta-sin-manos': 1.4,
  'pase-pecho-medicinal': 0.56,
  'pata-coja-aros': 1.45,
  percusion: 0,
  'plancha-saltarina': 0.62,
  pogos: 0.32,
  'rebote-pared': 1.0,
  'roba-peto': 1.04,
  'salto-banco': 1.04,
  'salto-estrella': 1.03,
  'salto-profundidad': 1.6,
  'salto-recepcion': 1.74,
  'salto-rodillas': 1.06,
  'salto-sentado': 1.3,
  'termometro-saltos': 2.1,
  'toca-marca': 1.02,
  'triple-salto': 2.31,
  trono: 3,
  trueno: 0.8,
  'valla-lateral': 0.51,
  'vallas-rodilla-alta': 1.24,
  'zancada-salto': 0.4,
  'zigzag-cuerda': 1.12,
}
/** Encuadres más altos (metros) para lo que vuela o se sostiene por encima de la cabeza. */
const ALTOS = { 'aro-volador': 2.9, 'burpee-salto': 2.4, 'choque-palmas': 2.4, 'comba-doble': 2.3, lenador: 2.5, 'orbita-balon': 2.5, 'pica-palma': 2.9, 'salto-estrella': 2.3, 'salto-profundidad': 2.6, 'termometro-saltos': 2.4, 'toca-marca': 2.7, 'toque-dedos': 2.7 }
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
