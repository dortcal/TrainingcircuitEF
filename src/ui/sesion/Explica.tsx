/** Explicar el circuito a la clase: estación por estación, con la demostración grande y lo justo para entenderla. */
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe } from '../../dominio/circuitos/calculo'
import { materialTexto, medidaDe, nombreDe, personasDe } from '../../dominio/circuitos/textos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { lista } from '../../nucleo/formato'
import { usePantallaCompleta } from '../../nucleo/pantalla'
import { a, regresa } from '../../nucleo/ruta'
import { BotonIcono, Capacidad } from '../controles'
import { Escenario } from '../Escenario'
import { cartel } from '../Figura'
import { Icono } from '../iconos'

export function Explica({ c }: { c: Circuito }) {
  const [i, setI] = useState(0)
  const completa = usePantallaCompleta()
  const riel = useRef<HTMLOListElement>(null)
  const n = c.estaciones.length
  const s = c.estaciones[Math.min(i, n - 1)]
  const e = ejercicioDe(s)
  const m = medidaDe(s)
  const material = materialTexto(c, s)
  const va = (d: number) => setI((x) => Math.min(n - 1, Math.max(0, x + d)))

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).closest('input, textarea, dialog')) return
      if (['ArrowRight', 'PageDown'].includes(ev.key)) ev.preventDefault(), va(1)
      if (['ArrowLeft', 'PageUp'].includes(ev.key)) ev.preventDefault(), va(-1)
    }
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [n])

  useEffect(() => {
    const r = riel.current
    const b = r?.children[i] as HTMLElement | undefined
    if (r && b) r.scrollTo({ left: b.offsetLeft - r.offsetLeft - (r.clientWidth - b.clientWidth) / 2, behavior: 'smooth' })
  }, [i])

  return (
    <div className="sesion explica sobre-azul">
      <header className="sesion-barra">
        <a className="boton-icono" href={a('sesion', c.id)} onClick={regresa(a('sesion', c.id))} aria-label="Volver a la sesión" title="Volver a la sesión"><Icono nombre="cerrar" /></a>
        <p className="sesion-titulo">{nombreDe(c)}</p>
        {completa && <BotonIcono icono="completa" texto={completa.completa ? 'Salir de pantalla completa' : 'Pantalla completa'} aria-pressed={completa.completa} onClick={completa.cambia} />}
      </header>
      <main className="explica-cuerpo">
        <Escenario key={e.id} e={e} className="explica-escena" />
        <section className="explica-texto" aria-live="polite" aria-label={`Estación ${i + 1}`} tabIndex={0}>
          <p className="explica-n"><b className="cifra">{i + 1}</b><Capacidad id={e.capacidad} sobre="azul" /></p>
          <h1>{e.nombre}</h1>
          <p className="explica-medida"><b className="cifra">{m.cifra}</b> {m.nota}</p>
          <ol>{e.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
          <ul>{e.claves.slice(0, 3).map((x) => <li key={x}><Icono nombre="hecho" tamano={24} />{x}</li>)}</ul>
          {s.notas && <p className="explica-nota">{s.notas}</p>}
          <p className="explica-dato">{personasDe(s)}{material.length ? `, con ${lista(material)}` : ', sin material'}.</p>
          <p className="explica-dato"><Icono nombre="seguridad" tamano={24} />{e.seguridad[0]}</p>
        </section>
      </main>
      <footer className="sesion-mandos">
        <button type="button" className="boton boton-linea" aria-label="Anterior" disabled={!i} onClick={() => va(-1)}><Icono nombre="izquierda" /><span>Anterior</span></button>
        <ol ref={riel} className="explica-riel" aria-label="Estaciones">
          {c.estaciones.map((x, k) => {
            const y = ejercicioDe(x)
            return <li key={x.id} style={{ '--c': CAP[y.capacidad].pintura } as CSSProperties}><button type="button" aria-current={k === i ? 'step' : undefined} aria-label={`Estación ${k + 1}: ${y.nombre}`} onClick={() => setI(k)}><img src={cartel(y.id)} alt="" /><i className="cifra">{k + 1}</i></button></li>
          })}
        </ol>
        {i < n - 1
          ? <button type="button" className="boton boton-principal" aria-label="Siguiente" onClick={() => va(1)}><span>Siguiente</span><Icono nombre="derecha" /></button>
          : <a className="boton boton-principal" href={a('sesion', c.id)} onClick={regresa(a('sesion', c.id))} aria-label="Todo claro"><Icono nombre="silbato" /><span>Todo claro</span></a>}
      </footer>
    </div>
  )
}
