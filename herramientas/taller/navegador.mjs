/**
 * Abre Chrome para las herramientas del taller. Playwright no forma parte del proyecto porque solo hace falta aquí:
 *   npm install --no-save playwright
 * Usa el Chrome instalado en el equipo; con la variable CHROME se le indica otro.
 */
import { createRequire } from 'node:module'

export async function abreNavegador() {
  let playwright
  try {
    playwright = createRequire(import.meta.url)('playwright')
  } catch {
    console.error('Falta Playwright. Se instala sin añadirlo al proyecto con: npm install --no-save playwright')
    process.exit(1)
  }
  return playwright.chromium.launch({
    ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
    // dibujo por programa: las imágenes salen iguales en cualquier equipo
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
}
