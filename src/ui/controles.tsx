/** Controles compartidos: pensados para el dedo, el ratón y el teclado. */
import { type CSSProperties, type ReactNode, useEffect, useId, useRef } from 'react'
import { CAP, type CapacidadId } from '../dominio/capacidades'
import { almacen, useAlmacen } from '../nucleo/almacen'
import { Icono, type NombreIcono } from './iconos'

export const clase = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** Botón de solo icono: el texto se lee en voz alta y aparece al pasar por encima. */
export function BotonIcono({ icono, texto, tamano, className, ...r }: { icono: NombreIcono; texto: string; tamano?: number } & React.ComponentProps<'button'>) {
  return (
    <button type="button" className={clase('boton-icono', className)} aria-label={texto} title={texto} {...r}>
      <Icono nombre={icono} tamano={tamano} />
    </button>
  )
}

export function Segmento<T extends string>({ etiqueta, valor, opciones, alCambiar, className }: {
  etiqueta: string
  valor: T
  opciones: { id: T; nombre: ReactNode }[]
  alCambiar: (v: T) => void
  className?: string
}) {
  const nombre = useId()
  return (
    <fieldset className={clase('segmento', className)}>
      <legend className="solo-lector">{etiqueta}</legend>
      {opciones.map((o) => (
        <label key={o.id}>
          <input type="radio" name={nombre} checked={o.id === valor} onChange={() => alCambiar(o.id)} />
          <span>{o.nombre}</span>
        </label>
      ))}
    </fieldset>
  )
}

/** Opción que se marca y desmarca. Con `nombre` se comporta como una elección única. */
export function Opcion({ marcada, alCambiar, children, nombre, style }: { marcada: boolean; alCambiar: (v: boolean) => void; children: ReactNode; nombre?: string; style?: CSSProperties }) {
  return (
    <label className="ficha-opcion" style={style}>
      <input type={nombre ? 'radio' : 'checkbox'} name={nombre} checked={marcada} onChange={(e) => alCambiar(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

/** Menos y más, con repetición al mantener pulsado. */
export function Contador({ etiqueta, valor, min, max, paso = 1, alCambiar, texto = String }: {
  etiqueta: string
  valor: number
  min: number
  max: number
  paso?: number
  alCambiar: (v: number) => void
  texto?: (v: number) => string
}) {
  const reloj = useRef(0)
  const actual = useRef(valor)
  actual.current = valor
  const para = () => clearTimeout(reloj.current)
  useEffect(() => para, [])
  const suma = (d: number) => {
    const v = Math.min(max, Math.max(min, actual.current + d))
    if (v === actual.current) return para()
    actual.current = v
    alCambiar(v)
  }
  const empieza = (d: number) => {
    para()
    let espera = 420
    const sigue = () => {
      suma(d)
      espera = Math.max(70, espera * 0.82)
      reloj.current = window.setTimeout(sigue, espera)
    }
    reloj.current = window.setTimeout(sigue, espera)
  }
  const boton = (d: number, icono: ReactNode, verbo: string, tope: boolean) => (
    <button
      type="button" aria-label={`${verbo}: ${etiqueta}`} disabled={tope}
      onClick={() => suma(d)} onPointerDown={() => empieza(d)} onPointerUp={para} onPointerLeave={para} onPointerCancel={para}
      onContextMenu={(e) => e.preventDefault()}
    >{icono}</button>
  )
  return (
    <div className="contador" role="group" aria-label={etiqueta}>
      {boton(-paso, <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden><path d="M5 12h14" /></svg>, 'Menos', valor <= min)}
      <output className="cifra" aria-live="polite">{texto(valor)}</output>
      {boton(paso, <Icono nombre="crear" tamano={20} />, 'Más', valor >= max)}
    </div>
  )
}

export function Dialogo({ abierto, alCerrar, titulo, children, pie, className }: {
  abierto: boolean
  alCerrar: () => void
  titulo: string
  children: ReactNode
  pie?: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current!
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])
  return (
    <dialog
      ref={ref} className={clase('dialogo', className)} aria-labelledby={id}
      onClose={alCerrar} onPointerDown={(e) => e.target === e.currentTarget && alCerrar()}
    >
      {abierto && (
        <>
          <header className="dialogo-cabecera">
            <h2 id={id}>{titulo}</h2>
            <BotonIcono icono="cerrar" texto="Cerrar" onClick={alCerrar} />
          </header>
          <div className="dialogo-cuerpo">{children}</div>
          {pie && <footer className="dialogo-pie">{pie}</footer>}
        </>
      )}
    </dialog>
  )
}

// ---------------------------------------------------------------- avisos breves

interface Aviso { n: number; cuando: number; texto: string; accion?: { texto: string; haz: () => void } }
const avisos = almacen<Aviso[]>([])
let cuenta = 0

/** Mensaje breve al pie, con una acción opcional («Deshacer»). */
export function avisa(texto: string, accion?: Aviso['accion']) {
  const n = ++cuenta
  avisos.pon((l) => [...l.slice(-1), { n, cuando: Date.now(), texto, accion }])
  setTimeout(() => avisos.pon((l) => l.filter((x) => x.n !== n)), accion ? 8000 : 4500)
}

/** Al cambiar de pantalla sobran los avisos de la anterior, pero no el que acaba de salir por ese mismo gesto. */
export const olvidaAvisos = () => avisos.pon((l) => l.filter((x) => Date.now() - x.cuando < 1000))

export function Avisos() {
  const l = useAlmacen(avisos)
  const quita = (n: number) => avisos.pon((x) => x.filter((v) => v.n !== n))
  return (
    <div className="avisos" role="status" aria-live="polite">
      {l.map((v) => (
        <div key={v.n} className="aviso">
          <p>{v.texto}</p>
          {v.accion && <button type="button" className="boton boton-principal boton-pequeno" onClick={() => { v.accion!.haz(); quita(v.n) }}>{v.accion.texto}</button>}
          <BotonIcono icono="cerrar" texto="Cerrar aviso" tamano={20} onClick={() => quita(v.n)} />
        </div>
      ))}
    </div>
  )
}

/** Nombre de una capacidad con su línea de color. `sobre` elige el tono con contraste suficiente. */
export function Capacidad({ id, sobre = 'claro' }: { id: CapacidadId; sobre?: 'claro' | 'azul' }) {
  const c = CAP[id]
  return <span className="capacidad" style={{ '--c': sobre === 'azul' ? c.pintura : c.tinta } as CSSProperties}>{c.nombre}</span>
}
