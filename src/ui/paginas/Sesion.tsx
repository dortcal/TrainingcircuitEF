/** Dirigir la sesión: un marcador que se lee desde el fondo de la pista y las estaciones en movimiento. */
import '../../estilos/sesion.css'
import '../../estilos/vista-rapida.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { PropsPagina } from '../../App'
import { calentamientoPara, calmaPara } from '../../dominio/circuitos/acompana'
import { ejercicioDe, guion } from '../../dominio/circuitos/calculo'
import { deEjemplo } from '../../dominio/circuitos/ejemplos'
import { cambiaDeLado } from '../../dominio/circuitos/sesion'
import { medidaDe, nombreDe } from '../../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../../dominio/circuitos/tipos'
import type { Ejercicio } from '../../dominio/ejercicios'
import { useCircuitos } from '../../estado/circuitos'
import { minutos } from '../../nucleo/formato'
import { usePantallaCompleta, useDespierta } from '../../nucleo/pantalla'
import { a, regresa } from '../../nucleo/ruta'
import { BotonIcono, clase, Dialogo } from '../controles'
import { Escenario } from '../Escenario'
import { Icono } from '../iconos'
import { Cinta } from '../laboratorio/Cinta'
import { SinEstaciones } from '../laboratorio/SinEstaciones'
import { Estaciones } from '../sesion/Estaciones'
import { Explica } from '../sesion/Explica'
import { Final } from '../sesion/Final'
import { Foco } from '../sesion/Foco'
import { Listos } from '../sesion/Listos'
import { Marcador } from '../sesion/Marcador'
import { Pulso } from '../sesion/Pulso'
import { aMedias, type Avisa, type Instante, useReloj } from '../sesion/usaReloj'

export default function Sesion({ ruta }: PropsPagina) {
  const { listo, lista } = useCircuitos()
  const [id = '', modo] = ruta.partes
  const c = lista.find((x) => x.id === id) ?? deEjemplo(id)?.circuito
  if (c && !c.estaciones.length) return <SinEstaciones id={c.id} titulo="Este circuito aún no tiene estaciones">En cuanto añadan ejercicios podrán dirigir la sesión desde aquí.</SinEstaciones>
  if (c) return modo === 'explica' ? <Explica key={id} c={c} /> : <Dirige key={id} c={c} />
  if (!listo) return <div className="cargando"><div className="vuelta" /></div>
  return (
    <div className="pagina">
      <h1>Ese circuito no está en este dispositivo</h1>
      <p style={{ margin: '16px 0 24px' }}>Para dirigir una sesión, el circuito tiene que estar guardado aquí. Si lo diseñaron en otro equipo, compártanlo con un enlace, un código QR o un archivo.</p>
      <p><a className="boton boton-principal" href={a('circuitos')}>Ver los circuitos guardados</a> <a className="boton boton-linea" href={a('ejemplos')}>Probar con un ejemplo</a></p>
    </div>
  )
}

/** Los ejemplos se dirigen sin copiarlos: al salir se vuelve a su ficha. */
const salidaDe = (c: Circuito) => { const p = deEjemplo(c.id); return p ? a('ejemplos', p.id) : a('laboratorio', c.id, 'presenta') }

const CLAVE_AVISO = 'tef.avisa'
const avisoGuardado = (): Avisa => {
  try { const v = localStorage.getItem(CLAVE_AVISO); return v === 'voz' || v === 'nada' ? v : 'silbato' } catch { return 'silbato' }
}

function Dirige({ c }: { c: Circuito }) {
  const marco = useRef<HTMLDivElement>(null)
  const [guia] = useState(() => guion(c))
  const [avisa, setAvisa] = useState(avisoGuardado)
  const [pendiente] = useState(() => aMedias(c.id, guia))
  const [abierta, setAbierta] = useState<Estacion | null>(null)
  const r = useReloj(c, guia, avisa, marco)
  const { ahora: x, empezada } = r
  const completa = usePantallaCompleta()
  useDespierta(empezada && !x.fin)

  const cambiaAviso = (v: Avisa) => {
    setAvisa(v)
    try { localStorage.setItem(CLAVE_AVISO, v) } catch { /* se recordará solo durante esta sesión */ }
  }
  const mudo = avisa === 'nada'
  const ultimoAviso = useRef<Avisa>(mudo ? 'silbato' : avisa)
  if (!mudo) ultimoAviso.current = avisa

  const mandos = useRef(r)
  mandos.current = r
  useEffect(() => {
    if (!empezada) return
    const tecla = (e: KeyboardEvent) => {
      const o = e.target as HTMLElement
      if (e.ctrlKey || e.metaKey || e.altKey || o.closest('input, textarea, dialog')) return
      // Los mandos para pasar diapositivas envían Av Pág y Re Pág.
      if (e.key === ' ' && !o.closest('button, a')) e.preventDefault(), mandos.current.alterna()
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') e.preventDefault(), mandos.current.siguiente()
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') e.preventDefault(), mandos.current.anterior()
    }
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [empezada])

  // Tiempo de trabajo que ha pasado de verdad, no el previsto.
  const trabajado = useRef(0)
  useEffect(() => {
    if (!empezada || !x.anda || x.tramo.tipo !== 'trabajo') return
    const desde = performance.now()
    return () => { trabajado.current += (performance.now() - desde) / 1000 }
  }, [empezada, x.anda, x.i])

  const abierto = !!x.tramo.abierto && x.anda
  const quedaba = pendiente && Math.max(1, Math.round((guia.slice(pendiente.i).reduce((n, t) => n + t.segundos, 0) - pendiente.lleva / 1000) / 60))
  return (
    <div ref={marco} className={clase('sesion sobre-azul', !empezada && 'sesion-previa', x.fin && 'sesion-fin')}>
      <header className="sesion-barra">
        <a className="boton-icono" href={salidaDe(c)} onClick={regresa(salidaDe(c))} aria-label="Salir de la sesión" title="Salir de la sesión"><Icono nombre="cerrar" /></a>
        {empezada && !x.fin ? <h1 className="sesion-titulo">{nombreDe(c)}</h1> : <p className="sesion-titulo">{empezada ? nombreDe(c) : 'Dirigir la sesión'}</p>}
        {empezada && !x.fin && <p className="sesion-queda">Quedan <b className="cifra">{minutos(x.total)}</b></p>}
        <BotonIcono icono={mudo ? 'mudo' : 'sonido'} texto={mudo ? 'Activar los avisos' : 'Quitar los avisos'} aria-pressed={mudo} onClick={() => cambiaAviso(mudo ? ultimoAviso.current : 'nada')} />
        {completa && <BotonIcono icono="completa" texto={completa.completa ? 'Salir de pantalla completa' : 'Pantalla completa'} aria-pressed={completa.completa} onClick={completa.cambia} />}
      </header>

      {x.fin ? <Final c={c} trabajado={trabajado.current} alRepetir={() => { trabajado.current = 0; r.vuelve() }} /> : (
        <main id="contenido" tabIndex={-1} className="sesion-cuerpo">
          {empezada
            ? <Marcador c={c} x={x} />
            : <Listos c={c} avisa={avisa} alAvisar={cambiaAviso} pendiente={quedaba} alEmpezar={(retoma) => r.empieza(retoma && pendiente ? pendiente : undefined)} />}
          <Momento c={c} x={x} empezada={empezada} alAbrir={setAbierta} />
        </main>
      )}

      {empezada && !x.fin && (
        <footer className="sesion-mandos">
          <BotonIcono icono="anterior" texto="Anterior" tamano={30} onClick={r.anterior} />
          {abierto
            ? <button type="button" className="boton boton-principal" onClick={r.siguiente}><Icono nombre="hecho" />Han terminado</button>
            : <button type="button" className="boton boton-principal" onClick={r.alterna}><Icono nombre={x.anda ? 'pausa' : 'play'} />{x.anda ? 'Pausa' : 'Seguir'}</button>}
          {abierto && <BotonIcono icono="pausa" texto="Pausa" tamano={28} onClick={r.alterna} />}
          <BotonIcono icono="siguiente" texto="Siguiente" tamano={30} onClick={r.siguiente} />
          <Cinta c={c} va={x.i} />
        </footer>
      )}

      <Dialogo
        abierto={!!abierta} alCerrar={() => setAbierta(null)} titulo={abierta ? ejercicioDe(abierta).nombre : ''} className="dialogo-ancho vista-rapida"
      >{abierta && <Detalle s={abierta} />}</Dialogo>
    </div>
  )
}

/** Lo que se ve junto al marcador en cada momento. */
function Momento({ c, x, empezada, alAbrir }: { c: Circuito; x: Instante; empezada: boolean; alAbrir: (s: Estacion) => void }) {
  const calienta = useMemo(() => calentamientoPara(c), [c.estaciones, c.calentamiento])
  const calma = useMemo(() => calmaPara(c), [c.estaciones, c.calma, c.etapa])
  const { tipo, paso } = x.tramo
  if (empezada && tipo === 'calentamiento') return <Sucesion l={calienta} x={x} nota="Es una propuesta: también pueden seguir la suya." />
  if (empezada && tipo === 'calma') return <Sucesion l={calma} x={x} nota="Sin rebotes y sin dolor: respiren despacio." pulso />
  if (!empezada || c.organizacion === 'rotacion') return <Estaciones c={c} paso={empezada ? paso : 0} mitad={empezada && tipo === 'trabajo' && x.mitad} alAbrir={alAbrir} />
  const s = c.estaciones[paso]
  const e = ejercicioDe(s)
  const m = medidaDe(s)
  const sigue = c.estaciones[paso + 1]
  return (
    <Foco
      e={e} claves={e.claves.slice(0, 3)}
      encima={tipo === 'trabajo' ? (cambiaDeLado(s) && x.mitad ? 'Ahora, el otro lado' : undefined) : tipo === 'preparacion' ? 'Empezamos con' : 'Después viene'}
      medida={<><b className="cifra">{m.cifra}</b> {m.nota}</>}
      pie={tipo === 'trabajo' && sigue ? <p>Después, <b>{ejercicioDe(sigue).nombre.toLowerCase()}</b></p> : undefined}
    />
  )
}

/** Calentamiento y vuelta a la calma: los ejercicios se reparten el tiempo a partes iguales. */
function Sucesion({ l, x, nota, pulso }: { l: Ejercicio[]; x: Instante; nota: string; pulso?: boolean }) {
  const i = Math.min(l.length - 1, Math.floor((x.lleva / x.tramo.segundos) * l.length))
  const e = l[i]
  return (
    <Foco
      e={e} medida={e.resumen}
      pie={(
        <>
          <ol className="sucesion">{l.map((y, k) => <li key={y.id} aria-current={k === i ? 'step' : undefined}>{y.nombre}</li>)}</ol>
          <p>{nota}</p>
          {pulso && <Pulso />}
        </>
      )}
    />
  )
}

/** Una estación en grande sin parar el reloj: para recordar la técnica o adaptar el ejercicio. */
function Detalle({ s }: { s: Estacion }) {
  const e = ejercicioDe(s)
  return (
    <>
      <Escenario e={e} />
      <div>
        <h3>Para hacerlo bien</h3>
        <ul>{e.claves.map((k) => <li key={k}>{k}</li>)}</ul>
        <h3>Más sencillo</h3>
        <ul>{e.facil.map((k) => <li key={k}>{k}</li>)}</ul>
        <h3>Más reto</h3>
        <ul>{e.dificil.map((k) => <li key={k}>{k}</li>)}</ul>
      </div>
    </>
  )
}
