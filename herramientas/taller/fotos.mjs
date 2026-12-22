/**
 * Hojas de contacto desde la terminal. Requiere el servidor del taller:
 *   npx vite --config herramientas/taller/vite.config.ts
 *   node herramientas/taller/fotos.mjs salida.png '[{"clip":"sentadilla","n":6}]' [ancho] [alto] [columnas]
 *   node herramientas/taller/fotos.mjs revisar [id ...]
 *   node herramientas/taller/fotos.mjs medir id [t] [actor]
 */
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
let pw
try { pw = require('playwright') } catch { pw = require('/opt/node22/lib/node_modules/playwright') }
const [, , salida, ...a] = process.argv
const nav = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const p = await nav.newPage()
const err = []
p.on('console', (m) => m.type() === 'error' && err.push(m.text().slice(0, 1500)))
p.on('pageerror', (e) => err.push(String(e).slice(0, 1500)))
await p.goto('http://localhost:5199/herramientas/taller/index.html')
await p.waitForFunction('window.listo', null, { timeout: 60000 }).catch(() => {})
if (err.length) console.log(err.slice(0, 4).join('\n'))
if (salida === 'revisar') {
  const ids = a.length ? a : await p.evaluate('clips')
  for (const id of ids) {
    const r = await p.evaluate((i) => window.revisar([i]).flat(), id)
    for (const x of r) if (a.length || x.hundido > 2 || x.flota > 2.5 || x.avisos.length) console.log(`${x.id}: hundido ${x.hundido} cm (${x.hueso} en ${x.cuando}) flota ${x.flota} cm ${x.avisos.join(' | ')}`)
  }
} else if (salida === 'medir') {
  const [id, t = 0, k = 0] = a
  console.log(await p.evaluate(([i, t, k]) => window.medir(i, t, k), [id, +t, +k]))
} else {
  const [tomas, w = 300, h = 300, cols = 6] = a
  const t0 = Date.now()
  await p.evaluate(([t, w, h, c]) => window.pintar(t, w, h, c), [JSON.parse(tomas), +w, +h, +cols])
  const url = await p.evaluate(() => document.getElementById('hoja').toDataURL('image/jpeg', 0.9))
  writeFileSync(salida, Buffer.from(url.split(',')[1], 'base64'))
  console.log(salida, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
}
if (err.length) console.log(err.slice(0, 4).join('\n'))
await nav.close()
