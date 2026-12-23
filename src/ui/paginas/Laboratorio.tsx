/** Laboratorio: el circuito de principio a fin, en cuatro pasos sobre los mismos datos. */
import '../../estilos/laboratorio.css'
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef } from 'react'
import type { PropsPagina } from '../../App'
import { analiza } from '../../dominio/circuitos/analisis'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { deshace, edita, puede, rehace, useCircuitos } from '../../estado/circuitos'
import { NOMBRE } from '../../marca'
import { a } from '../../nucleo/ruta'
import { exporta } from '../../persistencia/compartir'
import { BotonIcono, clase } from '../controles'
import { Icono, Marca, type NombreIcono } from '../iconos'
import { Comienzo } from '../laboratorio/Comienzo'
import { Volver } from '../Volver'
import { Disena } from '../laboratorio/Disena'

const Coloca = lazy(() => import('../laboratorio/Coloca'))
const Revisa = lazy(() => import('../laboratorio/Revisa'))
const Presenta = lazy(() => import('../laboratorio/Presenta'))

const PASOS: { id: string; nombre: string; icono: NombreIcono; titulo: string }[] = [
  { id: '', nombre: 'Diseña', icono: 'circuitos', titulo: 'Elegir ejercicios y tiempos' },
  { id: 'pista', nombre: 'Coloca', icono: 'pista', titulo: 'Colocar las estaciones en la pista' },
  { id: 'revisa', nombre: 'Revisa', icono: 'revisa', titulo: 'Analizar el circuito y justificar decisiones' },
  { id: 'presenta', nombre: 'Presenta', icono: 'presenta', titulo: 'Presentar, imprimir y dirigir la sesión' },
]

export default function Laboratorio({ ruta }: PropsPagina) {
  const { listo, lista } = useCircuitos()
  const [id = 'nuevo', paso = ''] = ruta.partes
  if (id === 'nuevo') return <Comienzo consulta={ruta.consulta} />
  const c = lista.find((x) => x.id === id)
  if (c) return <Taller key={id} c={c} paso={PASOS.some((p) => p.id === paso) ? paso : ''} />
  if (!listo) return <div className="cargando"><div className="vuelta" /></div>
  return (
    <div className="pagina">
      <h1>Ese circuito no está en este dispositivo</h1>
      <p style={{ margin: '16px 0 24px' }}>Los circuitos se guardan en el navegador donde se crean. Si lo hicieron en otro equipo, pidan que lo compartan con un enlace, un código QR o un archivo.</p>
      <p><a className="boton boton-principal" href={a('circuitos')}>Ver los circuitos guardados</a> <a className="boton boton-linea" href={a('laboratorio', 'nuevo')}>Crear uno nuevo</a></p>
    </div>
  )
}

function Taller({ c, paso }: { c: Circuito; paso: string }) {
  const { guardado, permanente } = useCircuitos()
  const contenido = useRef<HTMLElement>(null)
  const tardio = useDeferredValue(c)
  const pendientes = useMemo(() => analiza(tardio).filter((o) => (o.tono === 'seguridad' || o.tono === 'revisa') && !tardio.razones[o.id]?.trim()).length, [tardio])
  const { deshacer, rehacer } = puede(c.id)

  useEffect(() => { contenido.current?.scrollTo(0, 0); scrollTo(0, 0) }, [paso])
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest('input:not([type=checkbox], [type=radio]), textarea')) return
      const k = e.key.toLowerCase()
      if (k !== 'z' && k !== 'y') return
      e.preventDefault()
      k === 'y' || e.shiftKey ? rehace(c.id) : deshace(c.id)
    }
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [c.id])

  const Paso = paso === 'pista' ? Coloca : paso === 'revisa' ? Revisa : paso === 'presenta' ? Presenta : Disena
  return (
    <div className="lab">
      <header className="lab-barra sobre-azul">
        <Volver soloIcono />
        <a className="lab-inicio" href="#/" aria-label={`${NOMBRE}, inicio`} title="Ir al inicio"><Marca /></a>
        <label className="lab-nombre">
          <span className="solo-lector">Nombre del circuito</span>
          <input
            value={c.nombre} placeholder="Ponle nombre al circuito" maxLength={70} autoComplete="off" spellCheck
            onChange={(e) => { const nombre = e.target.value; edita(c.id, (x) => ({ ...x, nombre }), 'nombre') }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <Icono nombre="lapiz" tamano={20} />
        </label>
        <nav className="lab-pasos" aria-label="Pasos del laboratorio">
          {PASOS.map((p) => (
            <a key={p.id} href={p.id ? a('laboratorio', c.id, p.id) : a('laboratorio', c.id)} aria-current={p.id === paso ? 'step' : undefined} title={p.titulo}>
              <Icono nombre={p.icono} />
              <span>{p.nombre}</span>
              {p.id === 'revisa' && pendientes > 0 && <i className="cifra" aria-label={`${pendientes} por revisar`}>{pendientes}</i>}
            </a>
          ))}
        </nav>
        <div className="lab-historia">
          <BotonIcono icono="deshacer" texto="Deshacer" disabled={!deshacer} onClick={() => deshace(c.id)} />
          <BotonIcono icono="rehacer" texto="Rehacer" disabled={!rehacer} onClick={() => rehace(c.id)} />
        </div>
        <p className={clase('lab-guardado', (guardado === 'error' || !permanente) && 'lab-guardado-mal')} role="status">
          {guardado === 'error' || !permanente
            ? <button type="button" onClick={() => exporta(c)} title="Este navegador no deja guardar. Descarga una copia para no perder el trabajo."><Icono nombre="aviso" tamano={20} />Descargar copia</button>
            : <><Icono nombre={guardado === 'guardado' ? 'hecho' : 'reloj'} tamano={18} /><span>{guardado === 'guardado' ? 'Guardado' : 'Guardando'}</span></>}
        </p>
      </header>
      <main ref={contenido} id="contenido" tabIndex={-1} className="lab-contenido">
        <Suspense fallback={<div className="cargando"><div className="vuelta" /></div>}><Paso c={c} /></Suspense>
      </main>
    </div>
  )
}
