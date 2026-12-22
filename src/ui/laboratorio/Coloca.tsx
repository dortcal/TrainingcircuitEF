/** Plano de la pista a escala: cada estación ocupa el sitio que necesita y se mueve con el dedo, el ratón o las flechas. */
import '../../estilos/coloca.css'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { carrilesDe, ejercicioDe, esRecorrido, materialTotal } from '../../dominio/circuitos/calculo'
import { colocaEstacion, colocaTodas, lineasDePista, PISTAS, plano, type Rect, revisaPista } from '../../dominio/circuitos/pista'
import { enBucle } from '../../dominio/circuitos/sugerencias'
import { personasDe } from '../../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../../dominio/circuitos/tipos'
import { MAT } from '../../dominio/materiales'
import { deshace, edita } from '../../estado/circuitos'
import { lista } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { avisa, clase, Contador } from '../controles'
import { cartel } from '../Figura'
import { Icono, IconoMaterial } from '../iconos'

const metros = (v: number) => `${String(Math.round(v * 10) / 10).replace('.', ',')}\u00a0m`

export default function Coloca({ c }: { c: Circuito }) {
  const [elegida, setElegida] = useState<string | null>(null)
  const [arrastre, setArrastre] = useState<{ id: string; x: number; y: number } | null>(null)
  // Mientras se arrastra, el plano ya se calcula con la posición nueva: los choques se ven antes de soltar.
  const vivo = useMemo(() => (arrastre ? colocaEstacion(c, arrastre.id, arrastre) : c), [c, arrastre])
  const puestos = plano(vivo)
  const problemas = revisaPista(vivo)
  const mal = new Set(problemas.flatMap((p) => p.estaciones))
  const numero = (id: string) => c.estaciones.findIndex((s) => s.id === id) + 1
  const actual = puestos.find((x) => x.s.id === elegida)
  const gira = (s: Estacion) => edita(c.id, (x) => colocaEstacion(x, s.id, { giro: (plano(x).find((y) => y.s.id === s.id)!.p.giro === 90 ? 0 : 90) }))
  const automatico = () => {
    edita(c.id, colocaTodas)
    avisa('Estaciones repartidas por la pista.', { texto: 'Deshacer', haz: () => deshace(c.id) })
  }

  if (!c.estaciones.length) return (
    <div className="pagina">
      <h1>Todavía no hay estaciones que colocar</h1>
      <p style={{ margin: '14px 0 24px' }}>Elijan primero los ejercicios del circuito. Después verán aquí cuánto sitio ocupa cada uno.</p>
      <p><a className="boton boton-principal" href={a('laboratorio', c.id)}>Elegir ejercicios</a></p>
    </div>
  )

  return (
    <div className="coloca">
      <h1 className="solo-lector">Colocar las estaciones en la pista</h1>
      <Plano
        c={vivo} puestos={puestos} mal={mal} elegida={elegida} arrastrando={arrastre?.id ?? null} alElegir={setElegida} alArrastrar={setArrastre}
        alSoltar={(m) => { edita(c.id, (x) => colocaEstacion(x, m.id, m)); setArrastre(null) }} alGirar={gira}
      >
        {actual && (
          <div className="coloca-mando sobre-azul">
            <p><b><span className="cifra">{numero(actual.s.id)}</span> {ejercicioDe(actual.s).nombre}</b> {metros(Math.max(actual.r.w, actual.r.h))} × {metros(Math.min(actual.r.w, actual.r.h))}, {personasDe(actual.s)}</p>
            <button type="button" className="boton boton-principal boton-pequeno" onClick={() => gira(actual.s)}><Icono nombre="girar" tamano={20} />Girar</button>
          </div>
        )}
      </Plano>

      <aside className="coloca-panel" aria-label="Pista y montaje">
        {problemas.length > 0
          ? <div className="coloca-aviso" role="status">
              <Icono nombre="aviso" />
              <div>
                {problemas.slice(0, 3).map((p) => <p key={p.tipo + p.estaciones}>{p.tipo === 'solape' ? <>Las estaciones <b>{numero(p.estaciones[0])}</b> y <b>{numero(p.estaciones[1])}</b> se pisan.</> : <>La estación <b>{numero(p.estaciones[0])}</b> no cabe en la pista.</>}</p>)}
                <p>Muévanlas, gírenlas o elijan una pista más grande.</p>
              </div>
            </div>
          : <p className="coloca-bien"><Icono nombre="hecho" />Todas las estaciones caben sin pisarse.</p>}
        <section>
          <h2>La pista</h2>
          <ul className="coloca-pistas">
            {PISTAS.map((p) => {
              const esta = p.largo === c.pista.largo && p.ancho === c.pista.ancho
              return (
                <li key={p.id}>
                  <button type="button" aria-pressed={esta} onClick={() => !esta && edita(c.id, (x) => colocaTodas({ ...x, pista: { largo: p.largo, ancho: p.ancho } }))}>
                    <span style={{ width: p.largo * 1.05, height: p.ancho * 1.05 }} />{p.nombre} <small>{p.largo} × {p.ancho} m</small>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="panel-pareja">
            {(['largo', 'ancho'] as const).map((m) => (
              <div className="campo" key={m}><span>{m === 'largo' ? 'Largo' : 'Ancho'}</span>
                <Contador etiqueta={`${m === 'largo' ? 'Largo' : 'Ancho'} de la pista`} valor={c.pista[m]} min={m === 'largo' ? 8 : 5} max={m === 'largo' ? 60 : 40} paso={1} texto={(v) => `${v} m`} alCambiar={(v) => edita(c.id, (x) => colocaTodas({ ...x, pista: { ...x.pista, [m]: v } }), `pista-${m}`)} />
              </div>
            ))}
          </div>
          <button type="button" className="boton boton-suave" onClick={automatico}><Icono nombre="repetir" />Colocar automáticamente</button>
        </section>
        <Montaje c={c} />
        <a className="boton boton-principal" href={a('laboratorio', c.id, 'revisa')}>Revisar el circuito<Icono nombre="derecha" tamano={20} /></a>
      </aside>
    </div>
  )
}

function Montaje({ c }: { c: Circuito }) {
  const material = materialTotal(c)
  return (
    <section>
      <h2>Lo que hay que montar</h2>
      {!material.length && <p>Nada: este circuito se hace sin material.</p>}
      <ul className="coloca-material">
        {material.map((m) => (
          <li key={m.id} className={m.falta ? 'coloca-falta' : undefined}>
            <IconoMaterial id={m.id} tamano={30} />
            <span><b className="cifra">{m.n}</b> {(m.n === 1 ? MAT[m.id].nombre : MAT[m.id].plural).toLowerCase()}{m.opcional && ' (opcional)'}</span>
            <small>{m.falta ? 'No está en su lista de material. ' : ''}{m.estaciones.length === 1 ? 'Estación' : 'Estaciones'} {lista(m.estaciones.map((id) => String(c.estaciones.findIndex((s) => s.id === id) + 1)))}</small>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface PropsPlano {
  c: Circuito
  puestos: { s: Estacion; p: NonNullable<Estacion['pista']>; r: Rect }[]
  mal: Set<string>
  elegida: string | null
  arrastrando: string | null
  alElegir: (id: string | null) => void
  alArrastrar: (m: { id: string; x: number; y: number }) => void
  alSoltar: (m: { id: string; x: number; y: number }) => void
  alGirar: (s: Estacion) => void
  children: React.ReactNode
}

function Plano({ c, puestos, mal, elegida, arrastrando, alElegir, alArrastrar, alSoltar, alGirar, children }: PropsPlano) {
  const caja = useRef<HTMLDivElement>(null)
  const [util, setUtil] = useState({ w: 900, h: 560 })
  const gesto = useRef<{ id: string; x0: number; y0: number; cx: number; cy: number; movido: boolean; x: number; y: number } | null>(null)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setUtil({ w: e.contentRect.width, h: e.contentRect.height }))
    o.observe(caja.current!)
    return () => o.disconnect()
  }, [])

  const { largo: L, ancho: A } = c.pista
  // En pantallas altas la pista se dibuja de pie: así cada estación sale casi el doble de grande.
  const alto = util.h > util.w
  const [W, H] = alto ? [A, L] : [L, A]
  const M = 1
  const k = Math.max(1, Math.min(util.w / (W + 2 * M), util.h / (H + 2 * M)))
  const px = (n: number) => n / k
  const lado = Math.min(px(150), Math.max(px(46), 2.9))
  const enPlano = (x: number, y: number): [number, number] => (alto ? [y, x] : [x, y])
  const vueltas = c.organizacion === 'rotacion' && enBucle(c)
  const lineas = useMemo(() => lineasDePista(c.pista).map((l) => `M${l.map(([x, y]) => (alto ? `${y} ${x}` : `${x} ${y}`)).join('L')}`).join(''), [L, A, alto])

  const baja = (e: PointerEvent<SVGGElement>, s: Estacion, x: number, y: number) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    alElegir(s.id)
    gesto.current = { id: s.id, x0: e.clientX, y0: e.clientY, cx: x, cy: y, movido: false, x, y }
  }
  const mueve = (e: PointerEvent<SVGGElement>) => {
    const g = gesto.current
    if (!g) return
    const [dx, dy] = enPlano((e.clientX - g.x0) / k, (e.clientY - g.y0) / k)
    if (!g.movido && Math.hypot(dx, dy) * k < 6) return
    g.movido = true
    g.x = g.cx + dx
    g.y = g.cy + dy
    alArrastrar({ id: g.id, x: g.x, y: g.y })
  }
  const sube = () => {
    const g = gesto.current
    gesto.current = null
    if (g?.movido) alSoltar({ id: g.id, x: g.x, y: g.y })
  }
  const tecla = (e: KeyboardEvent, s: Estacion, x: number, y: number) => {
    const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]
    if (d) {
      e.preventDefault()
      const [dx, dy] = enPlano(d[0], d[1])
      alSoltar({ id: s.id, x: x + dx, y: y + dy })
    } else if (e.key === 'r' || e.key === 'R') alGirar(s)
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alElegir(s.id) }
  }

  return (
    <div className="coloca-pista" ref={caja} onPointerDown={(e) => e.target === e.currentTarget && alElegir(null)}>
      <svg viewBox={`${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`} width={(W + 2 * M) * k} height={(H + 2 * M) * k} role="group" aria-label={`Plano de la pista, ${L} por ${A} metros, visto desde arriba`}>
        <defs><marker id="punta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 9 5 1 9" fill="none" stroke="#f4f7ff" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" /></marker></defs>
        <path d={lineas} className="plano-lineas" strokeWidth={Math.max(px(2), 0.07)} />
        {c.organizacion === 'rotacion' && puestos.map((x, i) => {
          if (i === puestos.length - 1 && !vueltas) return null
          const t = tramo(x.r, puestos[(i + 1) % puestos.length].r)
          if (!t) return null
          const [[ax, ay], [bx, by]] = [enPlano(...t[0]), enPlano(...t[1])]
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} className="plano-camino" strokeWidth={px(3.5)} strokeDasharray={`${px(2)} ${px(9)}`} markerEnd="url(#punta)" />
        })}
        {puestos.map(({ s, p, r }, i) => {
          const e = ejercicioDe(s)
          const [x, y] = enPlano(p.x, p.y)
          const [w, h] = enPlano(r.w, r.h)
          const ancho = w > h
          const largo = Math.max(w, h)
          return (
            <g
              key={s.id} transform={`translate(${x} ${y})`} tabIndex={0} role="button" aria-pressed={elegida === s.id}
              aria-label={`Estación ${i + 1}, ${e.nombre}: ${metros(p.x)} a lo largo y ${metros(p.y)} a lo ancho. ${mal.has(s.id) ? 'Choca con otra o no cabe. ' : ''}Flechas para mover, R para girar`}
              className={clase('puesto', elegida === s.id && 'puesto-elegido', mal.has(s.id) && 'puesto-mal', arrastrando === s.id && 'puesto-sale')}
              style={{ '--c': CAP[e.capacidad].pintura } as CSSProperties}
              onPointerDown={(ev) => baja(ev, s, p.x, p.y)} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube}
              onFocus={() => alElegir(s.id)} onKeyDown={(ev) => tecla(ev, s, p.x, p.y)}
            >
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(0.4, h / 4)} strokeWidth={px(elegida === s.id ? 6 : 4)} />
              {esRecorrido(e) && Array.from({ length: carrilesDe(c, s) }, (_, j, n = carrilesDe(c, s)) => {
                const d = ((j + 0.5) / n - 0.5) * Math.min(w, h)
                const q = largo / 2 - 0.5
                return <line key={j} className="plano-carril" strokeWidth={px(3)} markerEnd="url(#punta)" {...(ancho ? { x1: -q, x2: q, y1: d, y2: d } : { x1: d, x2: d, y1: q, y2: -q })} />
              })}
              <image href={cartel(s.ejercicio)} width={lado} height={lado} x={-lado / 2} y={-lado + Math.min(h / 2, lado * 0.3)} />
              <g transform={`translate(${-w / 2 + px(2)} ${-h / 2 + px(2)})`}>
                <circle r={px(15)} />
                <text className="cifra" fontSize={px(17)} dy="0.35em" textAnchor="middle">{i + 1}</text>
              </g>
            </g>
          )
        })}
      </svg>
      {children}
    </div>
  )
}

/** Tramo visible del camino entre dos estaciones: de borde a borde, sin pisarlas. */
function tramo(a: Rect, b: Rect): [[number, number], [number, number]] | null {
  const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2]
  const [dx, dy] = [bx - ax, by - ay]
  const sale = (r: Rect) => Math.min(dx ? (r.w / 2 + 0.25) / Math.abs(dx) : 9, dy ? (r.h / 2 + 0.25) / Math.abs(dy) : 9)
  const [t, u] = [sale(a), 1 - sale(b)]
  return u - t < 0.04 ? null : [[ax + dx * t, ay + dy * t], [ax + dx * u, ay + dy * u]]
}
