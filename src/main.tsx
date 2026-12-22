import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './estilos/base.css'
import './estilos/marco.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { abre } from './estado/circuitos'
import { preparaCopia } from './nucleo/sinconexion'
import { avisa } from './ui/controles'

void abre()
createRoot(document.getElementById('raiz')!).render(<App />)

preparaCopia((actualiza) => {
  // dirigiendo una sesión no se interrumpe: la versión nueva entra sola la próxima vez que se abra
  if (!location.hash.startsWith('#/sesion')) avisa('Hay una versión nueva de la aplicación.', { texto: 'Actualizar', haz: actualiza })
}).catch(() => { /* sin copia en el dispositivo la aplicación funciona igual, pero necesita conexión */ })
