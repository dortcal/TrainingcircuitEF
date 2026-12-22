/** Mis circuitos: recuperar, modificar, duplicar, exportar e importar lo que se ha diseñado en este dispositivo. */
import '../../estilos/circuitos.css'
import { type DragEvent, type ReactNode, useRef, useState } from 'react'
import { tiempos } from '../../dominio/circuitos/calculo'
import { nuevoCircuito } from '../../dominio/circuitos/operaciones'
import { nombreDe } from '../../dominio/circuitos/textos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { borra, borraDelTodo, copia, DIAS_PAPELERA, guarda, recupera, useCircuitos } from '../../estado/circuitos'
import { hace, minutos, plural } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { aArchivo, deArchivo, descarga, EXTENSION } from '../../persistencia/compartir'
import { BotonPdf } from '../BotonPdf'
import { Compartir } from '../Compartir'
import { avisa, clase } from '../controles'
import { Icono, type NombreIcono } from '../iconos'
import { Pie } from '../marco'
import { Maqueta } from '../Maqueta'

const VACIO = nuevoCircuito()

export default function Circuitos() {
  const { listo, permanente, lista, papelera } = useCircuitos()
  const [comparte, setComparte] = useState<Circuito | null>(null)
  const [encima, setEncima] = useState(false)
  const archivo = useRef<HTMLInputElement>(null)

  const abre = async (archivos: Iterable<File>) => {
    const leidos = (await Promise.all([...archivos].map(async (f) => (f.size < 5e6 ? deArchivo(await f.text().catch(() => '')) : [])))).flat()
    if (!leidos.length) return avisa(`Ese archivo no contiene circuitos. Busquen uno que termine en ${EXTENSION}.`)
    leidos.forEach((x) => guarda(x.circuito))
    const [aviso] = leidos.flatMap((x) => x.avisos)
    avisa(`${leidos.length === 1 ? `«${nombreDe(leidos[0].circuito)}» ya está aquí.` : `Se han añadido ${plural(leidos.length, 'circuito')}.`}${aviso ? ` ${aviso}` : ''}`)
  }
  const suelta = (e: DragEvent) => {
    e.preventDefault()
    setEncima(false)
    void abre(e.dataTransfer.files)
  }
  const conArchivos = (e: DragEvent) => e.dataTransfer.types.includes('Files')
  const guardaTodos = () => {
    descarga(new Blob([aArchivo(lista)], { type: 'application/json' }), `mis-circuitos-${new Date().toISOString().slice(0, 10)}${EXTENSION}`)
    avisa('Copia guardada en la carpeta de descargas.')
  }

  const Abrir = <button type="button" className="boton boton-linea" onClick={() => archivo.current?.click()}><Icono nombre="subir" />Abrir un archivo</button>
  return (
    <div
      onDragOver={(e) => { if (conArchivos(e)) { e.preventDefault(); setEncima(true) } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setEncima(false) }}
      onDrop={suelta} className={clase('mios', encima && 'mios-suelta')}
    >
      <input ref={archivo} type="file" accept=".json,application/json" multiple hidden onChange={(e) => { void abre(e.target.files ?? []); e.target.value = '' }} />
      <div className="pagina">
        <h1>Mis circuitos</h1>
        {!listo ? <div className="cargando"><div className="vuelta" /></div> : lista.length ? (
          <>
            <p className="mios-entrada">{permanente
              ? 'Se guardan solos en este navegador. Para llevarlos a otro equipo, compártanlos o guárdenlos en un archivo.'
              : 'Este navegador no deja guardar datos: al cerrar la página, los circuitos se perderán. Guárdenlos en un archivo antes de salir.'}</p>
            <div className="mios-botones">
              <a className="boton boton-principal" href={a('laboratorio', 'nuevo')}><Icono nombre="crear" tamano={22} />Crear circuito</a>
              {Abrir}
              <button type="button" className="boton boton-linea" onClick={guardaTodos}><Icono nombre="descargar" />{lista.length > 1 ? 'Guardar todos en un archivo' : 'Guardar en un archivo'}</button>
            </div>
            <ul className="mios-lista">{lista.map((c) => <Mio key={c.id} c={c} alCompartir={() => setComparte(c)} />)}</ul>
          </>
        ) : (
          <div className="mios-vacio">
            <Maqueta c={VACIO} />
            <div>
              <h2>La pista está libre</h2>
              <p>Aquí aparecerán los circuitos que diseñen. Se guardan solos en este navegador mientras trabajan.</p>
              <div className="mios-botones">
                <a className="boton boton-principal" href={a('laboratorio', 'nuevo')}><Icono nombre="crear" tamano={22} />Crear el primero</a>
                <a className="boton boton-linea" href={a('ejemplos')}><Icono nombre="ejemplos" />Partir de un ejemplo</a>
                {Abrir}
              </div>
            </div>
          </div>
        )}
        {papelera.length > 0 && (
          <details className="papelera">
            <summary>{papelera.length === 1 ? 'Un circuito borrado' : `${papelera.length} circuitos borrados`} que aún se {papelera.length === 1 ? 'puede' : 'pueden'} recuperar</summary>
            <p>Se eliminan definitivamente a los {DIAS_PAPELERA} días.</p>
            <ul>
              {papelera.map(({ circuito: c, cuando }) => (
                <li key={c.id}>
                  <span><b>{nombreDe(c)}</b>Borrado {hace(cuando)}</span>
                  <button type="button" className="boton boton-suave boton-pequeno" onClick={() => { recupera(c.id); avisa(`«${nombreDe(c)}» vuelve a estar en la lista.`) }}>Recuperar</button>
                  <button type="button" className="boton boton-suave boton-pequeno" onClick={() => borraDelTodo(c.id)}>Borrar del todo</button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      <Pie />
      {comparte && <Compartir c={comparte} abierto alCerrar={() => setComparte(null)} />}
    </div>
  )
}

function Mio({ c, alCompartir }: { c: Circuito; alCompartir: () => void }) {
  const n = c.estaciones.length
  const quita = () => {
    borra(c.id)
    avisa(`«${nombreDe(c)}» se ha borrado.`, { texto: 'Recuperar', haz: () => recupera(c.id) })
  }
  return (
    <li className="mio">
      <a href={a('laboratorio', c.id)}>
        <Maqueta c={c} />
        <b>{nombreDe(c)}</b>
        <span>{c.equipo.trim() && `Equipo ${c.equipo.trim()}. `}{n ? `${plural(n, 'estación', 'estaciones')} en ${minutos(tiempos(c).total)}` : 'Todavía sin estaciones'}, cambiado {hace(c.modificado)}</span>
      </a>
      <div className="mio-acciones">
        <Accion icono="lapiz" href={a('laboratorio', c.id)}>Cambiar</Accion>
        <Accion icono="silbato" href={a('sesion', c.id)} apagado={!n}>Sesión</Accion>
        <BotonPdf c={c} className="mio-accion" texto="PDF" preparando="" />
        <Accion icono="compartir" alPulsar={alCompartir} apagado={!n}>Compartir</Accion>
        <Accion icono="duplicar" alPulsar={() => { const d = copia(c); avisa(`Copia creada: «${nombreDe(d)}».`) }}>Duplicar</Accion>
        <Accion icono="borrar" alPulsar={quita}>Borrar</Accion>
      </div>
    </li>
  )
}

function Accion({ icono, href, alPulsar, apagado, children }: { icono: NombreIcono; href?: string; alPulsar?: () => void; apagado?: boolean; children: ReactNode }) {
  const dentro = <><Icono nombre={icono} /><span>{children}</span></>
  return href && !apagado
    ? <a className="mio-accion" href={href}>{dentro}</a>
    : <button type="button" className="mio-accion" disabled={apagado} onClick={alPulsar}>{dentro}</button>
}
