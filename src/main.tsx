import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './estilos/base.css'
import './estilos/marco.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { abre } from './estado/circuitos'

void abre()
createRoot(document.getElementById('raiz')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
