/** Marco común: barra superior con ratón y muelle inferior con el dedo, para que en la pantalla táctil del aula todo quede a mano. */
import { type ReactNode, useEffect, useState } from 'react'
import { AUTORIA, LEMA, LICENCIA, NOMBRE } from '../marca'
import { a, type Ruta } from '../nucleo/ruta'
import { Avisos, clase, Dialogo } from './controles'
import { Icono, Marca, type NombreIcono } from './iconos'
import { Volver } from './Volver'

interface Destino { ruta: string; pagina: string; tambien?: string[]; nombre: string; icono: NombreIcono; texto?: string }

export const DESTINOS: Destino[] = [
  { ruta: a('biblioteca'), pagina: 'biblioteca', tambien: ['ejercicio'], nombre: 'Biblioteca', icono: 'biblioteca', texto: '244 ejercicios con animación' },
  { ruta: a('capacidades'), pagina: 'capacidades', nombre: 'Capacidades', icono: 'capacidades', texto: 'Fuerza, resistencia, velocidad…' },
  { ruta: a('anatomia'), pagina: 'anatomia', nombre: 'Anatomía', icono: 'anatomia', texto: 'Qué músculo hace qué' },
  { ruta: a('apuntes'), pagina: 'apuntes', nombre: 'Apuntes', icono: 'apuntes', texto: 'Teoría por cursos, para repasar' },
  { ruta: a('ejemplos'), pagina: 'ejemplos', nombre: 'Ejemplos', icono: 'ejemplos', texto: 'Circuitos listos para cambiar' },
  { ruta: a('circuitos'), pagina: 'circuitos', nombre: 'Mis circuitos', icono: 'circuitos', texto: 'Los que has guardado' },
]
const CREAR = a('laboratorio', 'nuevo')

const activa = (d: Destino, r: Ruta) => d.pagina === r.pagina || !!d.tambien?.includes(r.pagina)

/** Pantallas que ocupan todo el alto sobre la pista: la barra se vuelve transparente. */
const SOBRE_AZUL = new Set(['', 'anatomia', 'capacidades', 'apuntes'])
/** Con su propia barra: diseñar y dirigir una sesión piden toda la pantalla. */
const LIMPIAS = new Set(['sesion', 'laboratorio'])

export function Marco({ ruta, children }: { ruta: Ruta; children: ReactNode }) {
  const [mas, setMas] = useState(false)
  useEffect(() => setMas(false), [ruta])
  if (LIMPIAS.has(ruta.pagina)) return <>{children}<Avisos /></>
  const azul = SOBRE_AZUL.has(ruta.pagina)
  const enlace = (d: Destino, nombre = d.nombre) => (
    <a key={d.ruta} href={d.ruta} aria-current={activa(d, ruta) ? 'page' : undefined}>
      <Icono nombre={d.icono} /><span>{nombre}</span>
    </a>
  )
  const [biblioteca] = DESTINOS
  const circuitos = DESTINOS.at(-1)!
  return (
    <div className={clase('marco', azul && 'marco-azul sobre-azul')}>
      <a className="salta" href="#contenido" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus() }}>Ir al contenido</a>
      <header className="barra">
        {ruta.pagina !== '' && <Volver />}
        <a className="marca" href="#/" aria-label={`${NOMBRE}, ${LEMA}: inicio`}>
          <Marca />
          <span><b>{NOMBRE}</b> <small>{LEMA}</small></span>
        </a>
        <nav className="barra-nav" aria-label="Principal">{DESTINOS.map((d) => enlace(d))}</nav>
        <a className="boton boton-principal boton-pequeno barra-crear" href={CREAR}><Icono nombre="crear" tamano={20} />Crear circuito</a>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <nav className="muelle" aria-label="Principal">
        <a href="#/" aria-current={ruta.pagina === '' ? 'page' : undefined}><Icono nombre="inicio" /><span>Inicio</span></a>
        {enlace(biblioteca)}
        <a className="muelle-crear" href={CREAR} aria-current={ruta.pagina === 'laboratorio' ? 'page' : undefined}><i><Icono nombre="crear" tamano={28} /></i><span>Crear</span></a>
        {enlace(circuitos, 'Circuitos')}
        <button type="button" aria-expanded={mas} aria-haspopup="dialog" onClick={() => setMas(true)}><Icono nombre="mas" /><span>Más</span></button>
      </nav>
      <Dialogo abierto={mas} alCerrar={() => setMas(false)} titulo="Más pantallas">
        <ul className="mas-lista">
          {[...DESTINOS.filter((d) => d !== biblioteca && d !== circuitos), { ruta: a('acerca'), pagina: 'acerca', nombre: 'Docentes y créditos', icono: 'docente', texto: 'Currículo, privacidad y fuentes' } satisfies Destino].map((d) => (
            <li key={d.ruta}><a href={d.ruta} onClick={() => setMas(false)}><Icono nombre={d.icono} tamano={28} /><span><b>{d.nombre}</b>{d.texto}</span></a></li>
          ))}
        </ul>
      </Dialogo>
      <Avisos />
    </div>
  )
}

/** Insignia oficial de Creative Commons, sin modificar, con enlace a la licencia. */
export const Insignia = () => (
  <a className="insignia" href={LICENCIA.url} target="_blank" rel="license noreferrer">
    <img src="./licencia/by-nc-nd.svg" width="120" height="42" alt={`Licencia Creative Commons ${LICENCIA.corta}: ${LICENCIA.condiciones}`} />
  </a>
)

/** Franja de autoría de la portada. */
export const Autoria = () => (
  <footer className="autoria">
    <Insignia />
    <div>
      <p><b>Diseñado por {AUTORIA}</b> <span>© David 2026. Uso gratuito en centros educativos.</span></p>
      <p>Licencia {LICENCIA.corta} ({LICENCIA.condiciones}). <a href={a('acerca', 'creditos')}>Créditos</a></p>
    </div>
  </footer>
)

/** Cierre de las páginas de lectura. */
export const Pie = () => (
  <footer className="pie">
    <p>Propuestas educativas para clases de Educación Física, no un plan de entrenamiento individual.</p>
    <nav aria-label="Información">
      <a className="enlace" href={a('acerca')}>Docentes, privacidad y créditos</a>
    </nav>
  </footer>
)
