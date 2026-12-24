/**
 * Láminas mudas de los apuntes: una de frente y otra de espalda por curso, con sus músculos en color (public/teoria).
 *   npx vite --config herramientas/taller/vite.config.ts
 *   node herramientas/taller/laminas.mjs
 *   node herramientas/taller/laminas.mjs puntos   además, vuelve a medir dónde queda cada músculo (unos 10 minutos)
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { abreNavegador } from './navegador.mjs'

const CARAS = { frente: 0, espalda: 180 }
const destino = fileURLToPath(new URL('../../public/teoria/', import.meta.url))
mkdirSync(destino, { recursive: true })
const nav = await abreNavegador()
const p = await nav.newPage()
p.setDefaultTimeout(0)
p.on('pageerror', (e) => console.error(String(e)))
await p.goto('http://localhost:5199/herramientas/taller/index.html')
await p.waitForFunction('window.listo', null, { timeout: 60000 })
let total = 0
for (const [curso, ids] of Object.entries(await p.evaluate('cursos'))) for (const [cara, az] of Object.entries(CARAS)) {
  const url = await p.evaluate(([a, l]) => window.lamina(a, l), [az, ids])
  const b = Buffer.from(url.split(',')[1], 'base64')
  total += b.length
  writeFileSync(`${destino}${curso}-${cara}.webp`, b)
}
console.log(`${(total / 1024).toFixed(0)} KB`)
if (process.argv[2] === 'puntos') {
  const puntos = {}
  for (const [cara, az] of Object.entries(CARAS)) {
    const r = await p.evaluate((a) => window.puntosLamina(a), az)
    puntos[cara] = Object.fromEntries(Object.entries(r).map(([id, l]) => [id, l.map((q) => q.map((v) => Math.round(v * 1000) / 1000))]))
  }
  writeFileSync(fileURLToPath(new URL('../../src/dominio/teoria/lamina.json', import.meta.url)), JSON.stringify(puntos, null, 1) + '\n')
}
await nav.close()
