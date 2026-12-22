import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
const raiz = fileURLToPath(new URL('../../', import.meta.url))
export default defineConfig({ root: raiz, publicDir: 'public', server: { port: 5199, strictPort: true, watch: { usePolling: false } } })
