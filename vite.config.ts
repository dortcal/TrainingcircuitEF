/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Rutas relativas: la misma compilación funciona en GitHub Pages, en un subdirectorio o en local.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { principal: 'index.html' } },
  },
  test: { include: ['pruebas/**/*.test.ts'], environment: 'node' },
})
