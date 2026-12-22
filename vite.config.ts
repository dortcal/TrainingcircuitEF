/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { sinConexion, soloEsteSitio } from './herramientas/compilacion/complementos.ts'

const vacio = fileURLToPath(new URL('./herramientas/compilacion/vacio.ts', import.meta.url))

export default defineConfig({
  // Rutas relativas: la misma compilación funciona en GitHub Pages, en un subdirectorio o en local.
  base: './',
  plugins: [react(), soloEsteSitio(), sinConexion()],
  resolve: { alias: { html2canvas: vacio, dompurify: vacio, canvg: vacio } },
  build: {
    // Los equipos de los centros no siempre están al día: se cubre lo que da 3D fluido desde finales de 2022.
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    chunkSizeWarningLimit: 900,
    license: { fileName: 'licencias-programas.md' },
  },
  test: { include: ['pruebas/**/*.test.ts'], environment: 'node' },
})
