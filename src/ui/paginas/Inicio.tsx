import '../../estilos/inicio.css'
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EJ } from '../../dominio/ejercicios'
import type { Marca, Portada, Puesto } from '../../escena/portada'
import type { Clip } from '../../movimiento/clip'
import { abiertaPortada } from '../../nucleo/arranque'
import { movimientoReducido } from '../../nucleo/medios'
import { a, ve } from '../../nucleo/ruta'
import { CURSOS } from '../../dominio/teoria'
import { clase } from '../controles'
import { Icono } from '../iconos'
import { Autoria } from '../marco'

interface Acceso { ruta: string; nombre: string; texto: string; ejercicio?: string; musculos?: boolean; az?: number; crear?: boolean }

const ACCESOS: Acceso[] = [
  { ruta: a('biblioteca'), nombre: 'Biblioteca', texto: '344 ejercicios en movimiento', ejercicio: 'comba-basica', az: 24 },
  { ruta: a('capacidades'), nombre: 'Capacidades físicas', texto: 'Qué son y cómo se notan', ejercicio: 'saltos-tijera', az: 0 },
  { ruta: a('anatomia'), nombre: 'Anatomía muscular', texto: 'Qué músculo hace qué', ejercicio: 'sentadilla', musculos: true, az: 32 },
  { ruta: a('ejemplos'), nombre: 'Circuitos de ejemplo', texto: '14 listos para cambiar', ejercicio: 'sentadilla-pareja', az: 52 },
  { ruta: a('laboratorio', 'nuevo'), nombre: 'Crear circuito', texto: 'Tu equipo diseña la sesión', crear: true },
  { ruta: a('circuitos'), nombre: 'Mis circuitos', texto: 'Sigue donde lo dejaste', ejercicio: 'perro-pajaro', az: 90 },
]

/** Ejercicio, giro y músculos de cada estación de la pista. */
export const puestos = (clips: Record<string, Clip>): Puesto[] => ACCESOS.map((x) => {
  const e = x.ejercicio ? EJ.get(x.ejercicio) : undefined
  return e ? { clip: clips[e.id], az: x.az, papeles: x.musculos ? { principales: e.principales, secundarios: e.secundarios, estira: [] } : undefined } : {}
})

/** Dónde pisa cada estación, medido en la página. Lo usan la escena y las figuras fijas, que por eso coinciden. */
export function marcasDe(m: HTMLElement): Marca[] {
  const r = m.getBoundingClientRect()
  return [...m.querySelectorAll<HTMLElement>('.acceso-sitio')].map((s) => {
    const b = s.getBoundingClientRect()
    const alto = Math.min(b.height * 0.73, b.width * 0.98)
    // cuanto más abajo, más cerca de la cámara: el círculo se abre y necesita más hueco antes del rótulo
    const cerca = (b.bottom - r.top) / r.height
    return { x: b.left + b.width / 2 - r.left, y: b.bottom - r.top - alto * (s.parentElement!.matches('.acceso-crear') ? 0.37 : 0.24 + 0.1 * cerca), alto }
  })
}

export function Inicio() {
  const marco = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const escena = useRef<Portada | null>(null)
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [estado, setEstado] = useState<'espera' | 'viva' | 'fija'>('espera')

  useLayoutEffect(() => {
    const m = marco.current!
    const ro = new ResizeObserver(() => setMarcas(marcasDe(m)))
    setMarcas(marcasDe(m))
    ro.observe(m)
    // al llegar la tipografía un rótulo puede ocupar otra línea: cambia el hueco de la figura, no el de la portada
    for (const s of m.querySelectorAll('.acceso-sitio')) ro.observe(s)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { if (estado !== 'espera') abiertaPortada() }, [estado])
  useEffect(() => abiertaPortada, [])

  useEffect(() => {
    let fuera = false
    let limpia = () => {}
    ;(async () => {
      const [{ Estudio }, { Portada }, { CLIPS }] = await Promise.all([import('../../escena/estudio'), import('../../escena/portada'), import('../../movimiento/clips')])
      const estudio = await Estudio.abre()
      if (fuera) return
      const p = new Portada(estudio, lienzo.current!, puestos(CLIPS), { quieta: movimientoReducido() })
      const mide = () => {
        const m = marco.current!
        const r = m.getBoundingClientRect()
        const trozos = [...titulo.current!.querySelectorAll('span')]
        const c = trozos.map((l) => l.getBoundingClientRect())
        const x = Math.min(...c.map((b) => b.left))
        const y = c[0].top
        const textos = trozos.map((l) => l.textContent!)
        p.coloca(m.clientWidth, m.clientHeight, marcasDe(m), {
          x: x - r.left, y: y - r.top, w: Math.max(...c.map((b) => b.right)) - x, h: c.at(-1)!.bottom - y,
          lineas: c.at(-1)!.top - y > c[0].height / 2 ? textos : [textos.join(' ')],
        })
      }
      await p.prepara()
      if (fuera) return p.libera()
      p.alMostrar = () => setEstado('viva')
      mide()
      escena.current = p
      const ro = new ResizeObserver(mide)
      ro.observe(marco.current!)
      limpia = () => { ro.disconnect(); p.libera(); escena.current = null }
    })().catch(() => !fuera && setEstado('fija'))
    return () => { fuera = true; limpia() }
  }, [])

  const senala = (i: number | null) => escena.current?.senala(i)
  const entra = async (e: React.MouseEvent, i: number, ruta: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !escena.current) return
    e.preventDefault()
    senala(i)
    await escena.current.baja(i)
    ve(ruta)
  }

  return (
    <>
      <div
        ref={marco} className={clase('portada', `portada-${estado}`)}
        onPointerMove={(e) => e.pointerType === 'mouse' && escena.current?.asoma((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)}
      >
        {/* Las mismas figuras, quietas, mientras llega la escena: la portada nunca se ve vacía. */}
        <div className="portada-fijas" aria-hidden>
          {marcas.map((m, i) => <i key={i} style={{ left: m.x, top: m.y, '--alto': `${m.alto}px`, '--i': i } as CSSProperties} />)}
        </div>
        <canvas ref={lienzo} aria-hidden />
        <h1 ref={titulo}><span>¿Qué entrenamos</span> <span>hoy?</span></h1>
        <nav aria-label="Accesos principales">
          {ACCESOS.map((x, i) => (
            <a
              key={x.ruta} href={x.ruta} className={clase('acceso', x.crear && 'acceso-crear')}
              onPointerEnter={() => senala(i)} onPointerLeave={() => senala(null)} onFocus={() => senala(i)} onBlur={() => senala(null)}
              onClick={(e) => entra(e, i, x.ruta)}
            >
              <span className="acceso-sitio" />
              <b>{x.nombre}</b>
              <span>{x.texto}</span>
            </a>
          ))}
        </nav>
      </div>
      <nav className="repasa" aria-label="Apuntes por cursos">
        <a href={a('apuntes')}><Icono nombre="apuntes" /><b>Apuntes por cursos</b></a>
        {[true, false].map((primaria) => (
          <ul key={String(primaria)} aria-label={primaria ? 'Primaria' : 'ESO'}>
            {CURSOS.filter((c) => c.id.startsWith('primaria') === primaria).map((c) => <li key={c.id}><a href={a('apuntes', c.id)} aria-label={c.nombre}>{c.numero}</a></li>)}
            <li aria-hidden>{primaria ? 'Primaria' : 'ESO'}</li>
          </ul>
        ))}
      </nav>
      <Autoria />
    </>
  )
}
