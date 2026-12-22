import '../../estilos/anatomia.css'
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PropsPagina } from '../../App'
import { CAP } from '../../dominio/capacidades'
import { type Ejercicio, EJERCICIOS, papelDe } from '../../dominio/ejercicios'
import { grupoDe, MUS, MUSCULOS, type MusculoId, nombreMusculo, REG, REGIONES, type RegionId } from '../../dominio/musculos'
import type { Papeles } from '../../escena/escena'
import { minuscula, plural } from '../../nucleo/formato'
import { movimientoReducido, useMedia } from '../../nucleo/medios'
import { a, ve } from '../../nucleo/ruta'
import { clase, Segmento } from '../controles'
import { Figura } from '../Figura'
import { Icono } from '../iconos'
import { useVista } from '../Visor'

const SIN_PAPELES: Papeles = { principales: [], secundarios: [], estira: [] }
const MIRADAS = [{ id: '0', nombre: 'Frente' }, { id: '90', nombre: 'Lado' }, { id: '180', nombre: 'Espalda' }]

export default function Anatomia({ ruta }: PropsPagina) {
  const elegido = Object.hasOwn(MUS, ruta.partes[0] ?? '') ? (ruta.partes[0] as MusculoId) : null
  const [region, setRegion] = useState<RegionId | null>(elegido && MUS[elegido].region)
  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null)
  const [mirada, setMirada] = useState('')
  const [sobre, setSobre] = useState<string | null>(null)
  const [enFigura, setEnFigura] = useState(false)
  const ancha = useMedia('(min-width: 961px) and (min-aspect-ratio: 5/4)')
  const lienzo = useRef<HTMLCanvasElement>(null)
  const llamada = useRef<HTMLDivElement>(null)
  const globo = useRef<HTMLDivElement>(null)
  const senalado = useRef<MusculoId | null>(null)
  senalado.current = ejercicio ? null : elegido

  const elige = useCallback((m: MusculoId | null) => {
    setEjercicio(null)
    setMirada('')
    ve(m ? a('anatomia', m) : a('anatomia'), { reemplaza: true })
  }, [])

  const { vista, estado } = useVista(lienzo, {
    clip: ejercicio?.id ?? 'anatomica', gestos: true,
    ajustes: {
      modo: 'laboratorio', musculos: true, margen: ejercicio ? 1.14 : 1.05, anda: !movimientoReducido(), linea: ejercicio ? CAP[ejercicio.capacidad].pintura : '#ffd21f',
      papeles: ejercicio ?? SIN_PAPELES, tapado: ancha ? [84, 24, ejercicio ? 128 : 92, 250] : [64, 8, ejercicio ? 122 : 66, 8],
    },
    alTocar: async (x, y) => {
      const p = await vista.current?.pieza(x, y)
      if (p) elige(grupoDe(p as MusculoId))
    },
    alMostrar: () => {
      const v = vista.current
      if (!v) return
      // El rótulo sigue al músculo elegido mientras la figura respira o gira.
      v.alPintar = () => {
        const m = senalado.current
        const s = m && v.sitio(m, MUS[m].vista)
        const r = llamada.current
        if (!r) return
        r.style.visibility = s ? 'visible' : 'hidden'
        if (!s) return
        const ancho = v.lienzo.clientWidth
        const izquierda = s.x < ancho * (ancha ? 0.59 : 0.5)
        const hueco = (izquierda ? s.x : ancho - s.x) - (r.firstElementChild as HTMLElement).offsetWidth - 10
        r.style.transform = `translate(${s.x}px, ${s.y}px)`
        r.style.setProperty('--guia', `${Math.max(16, Math.min(ancha ? 74 : 44, hueco))}px`)
        r.dataset.lado = izquierda ? 'izq' : 'der'
      }
    },
  })

  useEffect(() => { if (elegido) setRegion(MUS[elegido].region) }, [elegido])

  // La cámara se acerca a lo que se estudia.
  useEffect(() => {
    const v = vista.current
    if (!v || estado !== 'lista') return
    v.escena.resalta(ejercicio ? null : (sobre ?? elegido))
    v.despierta()
  }, [sobre, elegido, ejercicio, estado])
  useEffect(() => {
    const v = vista.current
    if (!v || estado !== 'lista' || ejercicio || v.clip?.id !== 'anatomica') return
    const r = region && REG[region]
    if (!r) return v.recoloca()
    const m = elegido && MUS[elegido].region === region ? MUS[elegido] : MUSCULOS.find((x) => x.region === region)!
    v.mira(m.vista, 4, ancha ? 1 + (r.zoom - 1) * 0.7 : 1 + (r.zoom - 1) * 0.85, r.mira[1])
  }, [region, elegido, ejercicio, estado, ancha])

  const pide = useRef(0)
  const pasa = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons || ejercicio) return
    const b = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - b.left
    const y = e.clientY - b.top
    globo.current?.style.setProperty('transform', `translate(${x}px, ${y}px)`)
    if (pide.current) return
    pide.current = requestAnimationFrame(async () => {
      const p = (await vista.current?.pieza(x, y)) ?? null
      pide.current = 0
      setSobre(p)
      setEnFigura(!!p)
    })
  }

  return (
    <div className="anatomia">
      <section className="anatomia-escena" aria-label="Figura anatómica">
        <canvas ref={lienzo} style={{ opacity: estado === 'lista' ? 1 : 0, cursor: enFigura ? 'pointer' : undefined }} role="img" aria-label="Figura en 3D con la musculatura. Usa la lista de músculos para elegir uno." onPointerMove={pasa} onPointerLeave={() => { setSobre(null); setEnFigura(false) }} />
        {estado === 'carga' && <div className="cargando"><div className="vuelta" /></div>}
        {estado === 'sin3d' && <p className="anatomia-aviso">Este navegador no puede mostrar la figura en 3D. La información de cada músculo funciona igual: elígelo en la lista.</p>}
        {!ejercicio && elegido && <div ref={llamada} className="llamada" aria-hidden><span>{ancha ? MUS[elegido].nombre : MUS[elegido].corto}</span></div>}
        <div ref={globo} className="globo" style={{ visibility: enFigura && sobre && grupoDe(sobre as MusculoId) !== elegido ? 'visible' : 'hidden' }} aria-hidden><span>{sobre && nombreMusculo(sobre as MusculoId)}</span></div>

        {ejercicio ? (
          <div className="anatomia-demo">
            <p><b>{ejercicio.nombre}</b><Papel color="var(--principal)">Trabajan más</Papel><Papel color="var(--secundario)">Ayudan</Papel>{ejercicio.estira.length > 0 && <Papel color="var(--estira)">Se estiran</Papel>}</p>
            <a className="boton boton-linea boton-pequeno" href={a('ejercicio', ejercicio.id)}>Abrir su ficha</a>
            <button type="button" className="boton boton-principal boton-pequeno" onClick={() => setEjercicio(null)}>Volver a la figura</button>
          </div>
        ) : estado === 'lista' && (
          <div className="anatomia-mandos">
            <Segmento etiqueta="Punto de vista" valor={mirada} opciones={MIRADAS} alCambiar={(v) => { setMirada(v); setRegion(null); vista.current?.mira(Number(v), 4) }} />
          </div>
        )}
      </section>

      <nav className="indice" aria-label="Músculos por regiones">
        <h1>Anatomía muscular</h1>
        <ul>
          {REGIONES.map((r) => (
            <li key={r.id}>
              <button type="button" aria-expanded={region === r.id} onClick={() => { setEjercicio(null); setMirada(''); if (elegido && region !== r.id) elige(null); setRegion(region === r.id ? null : r.id) }}>{r.nombre}</button>
              {region === r.id && (
                <ul>
                  {MUSCULOS.filter((m) => m.region === r.id).map((m) => (
                    <li key={m.id}><button type="button" aria-pressed={elegido === m.id} onClick={() => elige(elegido === m.id ? null : m.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setSobre(m.id)} onPointerLeave={() => setSobre(null)}>{m.corto}</button></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <article className="anatomia-ficha" aria-live="polite">
        {elegido ? <FichaMusculo key={elegido} id={elegido} activo={ejercicio} alVer={setEjercicio} /> : <Presentacion />}
        <p className="anatomia-fuente">Modelo anatómico adaptado de <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html" target="_blank" rel="noreferrer">BodyParts3D</a>, © The Database Center for Life Science, CC BY 4.0. <a href={a('acerca')}>Créditos y cambios</a></p>
      </article>
    </div>
  )
}

const Papel = ({ color, children }: { color: string; children: string }) => <span className={clase('papel')} style={{ '--c': color } as CSSProperties}>{children}</span>

function Presentacion() {
  return (
    <>
      <h2>Toca un músculo</h2>
      <p>Gira la figura con el dedo o con el ratón. Al tocar un músculo verás dónde está, qué hace y en qué ejercicios trabaja.</p>
      <h3>Los músculos solo saben tirar</h3>
      <p>Un músculo se acorta y tira del hueso; nunca lo empuja. Por eso se organizan por parejas: el <a href={a('anatomia', 'biceps')}>bíceps</a> dobla el codo y el <a href={a('anatomia', 'triceps')}>tríceps</a> lo estira.</p>
      <h3>Nadie trabaja solo</h3>
      <p>En cada ejercicio unos músculos producen el movimiento, otros ayudan y otros sujetan las articulaciones. En las demostraciones se distinguen así:</p>
      <ul className="leyenda">
        <li><Papel color="var(--principal)">Trabajan más</Papel></li>
        <li><Papel color="var(--secundario)">Ayudan y sujetan</Papel></li>
        <li><Papel color="var(--estira)">Se estiran</Papel></li>
      </ul>
    </>
  )
}

function FichaMusculo({ id, activo, alVer }: { id: MusculoId; activo: Ejercicio | null; alVer: (e: Ejercicio) => void }) {
  const m = MUS[id]
  const [trabaja, estira] = useMemo(() => {
    const con = (papel: 'principal' | 'estira') => EJERCICIOS.filter((e) => papelDe(e, id) === papel).sort((p, q) => p.nivel - q.nivel)
    return [con('principal'), con('estira')]
  }, [id])
  const grupo = (titulo: string, l: Ejercicio[], n: number) => l.length > 0 && (
    <>
      <h3>{titulo}</h3>
      <ul className="acciones-musculo">
        {l.slice(0, n).map((e) => (
          <li key={e.id}><button type="button" aria-pressed={activo === e} onClick={() => { alVer(e); if (scrollY > 0) scrollTo({ top: 0, behavior: 'smooth' }) }}><Figura e={e} clave={`musculo-${e.id}`} boton={false} /><b>{e.nombre}</b></button></li>
        ))}
      </ul>
    </>
  )
  return (
    <>
      <h2>{m.nombre}</h2>
      <p className="anatomia-funcion">{m.funcion}</p>
      <dl>
        <div><dt>Dónde está</dt><dd>{m.donde}{m.profundo && ' Es profundo: aquí se ve por transparencia.'}</dd></div>
        <div><dt>Cada día</dt><dd>{m.cadaDia}</dd></div>
      </dl>
      {grupo('Míralo trabajar', trabaja, 6)}
      {grupo('Míralo estirarse', estira, 3)}
      {!trabaja.length && !estira.length && <p>En la biblioteca aparece siempre ayudando a otros músculos. Puedes verlo en la vista «Músculos» de cada ejercicio.</p>}
      {trabaja.length + estira.length > 0 && <a className="boton boton-linea" href={`${a('biblioteca')}?musculo=${id}`}><Icono nombre="biblioteca" />{plural(trabaja.length + estira.length, 'ejercicio')} para {minuscula(m.corto)}</a>}
    </>
  )
}
