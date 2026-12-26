import { type ComponentType, lazy, Suspense, useEffect, useRef } from 'react'
import { NOMBRE } from './marca'
import { recoloca } from './nucleo/recorrido'
import { a, CONTINUAS, type Ruta, useRuta } from './nucleo/ruta'
import { olvidaAvisos } from './ui/controles'
import { Fallo } from './ui/Fallo'
import { Marco } from './ui/marco'
import { Inicio } from './ui/paginas/Inicio'

export interface PropsPagina { ruta: Ruta }

/** Cada pantalla se descarga la primera vez que se visita. */
const PAGINAS: Record<string, { titulo: string; vista: ComponentType<PropsPagina> }> = {
  '': { titulo: '', vista: Inicio },
  biblioteca: { titulo: 'Biblioteca', vista: lazy(() => import('./ui/paginas/Biblioteca')) },
  capacidades: { titulo: 'Capacidades físicas', vista: lazy(() => import('./ui/paginas/Capacidades')) },
  anatomia: { titulo: 'Anatomía muscular', vista: lazy(() => import('./ui/paginas/Anatomia')) },
  apuntes: { titulo: 'Apuntes por cursos', vista: lazy(() => import('./ui/paginas/Apuntes')) },
  ejemplos: { titulo: 'Circuitos de ejemplo', vista: lazy(() => import('./ui/paginas/Ejemplos')) },
  circuitos: { titulo: 'Mis circuitos', vista: lazy(() => import('./ui/paginas/Circuitos')) },
  compartir: { titulo: 'Circuito compartido', vista: lazy(() => import('./ui/paginas/Compartido')) },
  docente: { titulo: 'Zona docente', vista: lazy(() => import('./ui/paginas/Docente')) },
  acerca: { titulo: 'Para docentes', vista: lazy(() => import('./ui/paginas/Acerca')) },
  laboratorio: { titulo: 'Laboratorio de circuitos', vista: lazy(() => import('./ui/paginas/Laboratorio')) },
  sesion: { titulo: 'Dirigir la sesión', vista: lazy(() => import('./ui/paginas/Sesion')) },
  ejercicio: { titulo: 'Ejercicio', vista: lazy(() => import('./ui/paginas/Ejercicio')) },
}

export function App() {
  const ruta = useRuta()
  const pagina = PAGINAS[ruta.pagina]
  const pantalla = CONTINUAS.has(ruta.pagina) ? ruta.pagina : ruta.clave
  const previa = useRef<string | null>(null)

  useEffect(() => {
    document.title = pagina?.titulo ? `${pagina.titulo} · ${NOMBRE}` : NOMBRE
    const antes = previa.current
    previa.current = pantalla
    const conocida = recoloca(ruta.parada.id)
    if (antes === null || antes === pantalla) return
    if (!conocida) scrollTo(0, 0)
    olvidaAvisos()
    // Con lector de pantalla o teclado se empieza la pantalla nueva por su principio; al volver, por el enlace que se abrió.
    ;(conocida?.enlace ?? document.getElementById('contenido'))?.focus({ preventScroll: true })
  }, [pantalla, ruta.parada.id])

  const Vista = pagina?.vista ?? NoEncontrada
  return (
    <Marco ruta={ruta}>
      <Fallo key={ruta.pagina}>
        <Suspense fallback={<div className="cargando" role="status"><div className="vuelta" /><span className="solo-lector">Cargando</span></div>}>
          <Vista ruta={ruta} />
        </Suspense>
      </Fallo>
    </Marco>
  )
}

function NoEncontrada() {
  return (
    <div className="pagina">
      <h1>Esta pantalla no existe</h1>
      <p style={{ margin: '16px 0 24px' }}>El enlace puede estar incompleto o ser de una versión anterior.</p>
      <a className="boton boton-principal" href="#/">Ir al inicio</a> <a className="boton boton-linea" href={a('biblioteca')}>Ver la biblioteca</a>
    </div>
  )
}
