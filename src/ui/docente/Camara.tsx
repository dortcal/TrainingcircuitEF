/**
 * Corregir con la cámara. Reconoce la hoja sola: su código dice de qué examen y modelo es. Si se ve clara, guarda la nota y
 * espera la siguiente; si algo no está claro, se para y pregunta.
 */
import { useEffect, useRef, useState } from 'react'
import { califica, claveDe, conResultado, nuevoExamen, type Nota } from '../../dominio/examenes/examen'
import type { Ficha } from '../../dominio/examenes/hoja'
import { BLANCO, type Examen, MAX_LISTA, MODELOS } from '../../dominio/examenes/tipos'
import { cambia, examen, guarda, sigue, useZona } from '../../estado/docente'
import { iguales } from '../../lector/lee'
import type { Vista } from '../../lector/vista'
import { useDespierta } from '../../nucleo/pantalla'
import { a, regresa } from '../../nucleo/ruta'
import { preparaSonido, SENALES } from '../../nucleo/sonido'
import { BotonIcono, clase } from '../controles'
import { Icono } from '../iconos'
import { Volver } from '../Volver'
import { Correccion } from './Correccion'
import { cursoDe, detalle, modelosDe, nota, tituloDe } from './textos'
import { abreLector, type Fallo, pinta, useCamara } from './usaCamara'

interface Captura { imagen: string; w: number; h: number; vista: Vista }
type Caso =
  | { tipo: 'guardada'; codigo: number; numero: number; repetida?: boolean }
  | { tipo: 'revisa'; codigo: number; modelo: number; numero: number | null; respuestas: number[]; dudas: number[]; entera?: boolean }
  | { tipo: 'plantilla'; ficha: Ficha; respuestas: number[] }
  | { tipo: 'aviso'; titulo: string; texto: string }

const FALLOS: Record<Fallo, string> = {
  permiso: 'El navegador no tiene permiso para usar la cámara. Dáselo en los ajustes de esta página, junto a la dirección, y vuelve a intentarlo.',
  bloqueada: 'La web donde está publicada la aplicación tiene bloqueada la cámara. Mientras tanto puedes corregir con fotos.',
  'no-hay': 'No se ha encontrado ninguna cámara. Puedes corregir con fotos hechas con otro dispositivo.',
  ocupada: 'Otra aplicación está usando la cámara. Ciérrala y vuelve a intentarlo.',
}

/** La misma hoja, aunque de una imagen a otra cambie alguna respuesta dudosa. */
const parecida = (x: Vista, y: Vista) =>
  x.ficha.codigo === y.ficha.codigo && x.ficha.modelo === y.ficha.modelo && x.ficha.plantilla === y.ficha.plantilla && (x.numero === y.numero || !x.numero || !y.numero)
  && x.respuestas.filter((r, i) => r !== y.respuestas[i]).length <= Math.max(1, x.respuestas.length * 0.1)

export function Camara() {
  useZona()
  const video = useRef<HTMLVideoElement>(null)
  const archivos = useRef<HTMLInputElement>(null)
  const cola = useRef<File[]>([])
  const camara = useCamara(video)
  const [vistas, setVistas] = useState(0)
  const [caso, setCaso] = useState<Caso | null>(null)
  const [captura, setCaptura] = useState<Captura | null>(null)
  const reciente = useRef<Captura | null>(null)
  const [suena, setSuena] = useState(true)
  const [hechas, setHechas] = useState(0)
  const parada = caso?.tipo === 'revisa' || caso?.tipo === 'plantilla'
  const vivo = useRef({ parada, suena })
  vivo.current = { parada, suena }
  useDespierta(true)

  /** Qué hacer con una hoja leída. */
  const trata = (v: Vista): Caso => {
    const { codigo, modelo, plantilla, preguntas } = v.ficha
    const e = examen(codigo)
    const clave = e && claveDe(e, modelo)
    if (plantilla) {
      if (!clave) return { tipo: 'plantilla', ficha: v.ficha, respuestas: v.respuestas }
      return clave.join() === v.respuestas.join()
        ? { tipo: 'aviso', titulo: 'Esta plantilla ya la conozco', texto: `Es la de «${tituloDe(e)}». Ya puedes pasar las hojas.` }
        : { tipo: 'aviso', titulo: 'Las respuestas no coinciden', texto: `«${tituloDe(e)}» usa el mismo código con otras respuestas. Comprueba que la plantilla es de ese examen.` }
    }
    if (!e) return { tipo: 'aviso', titulo: `No conozco el examen ${codigo}`, texto: 'Enséñame primero su plantilla de corrección o ábrelo con el código QR que lleva.' }
    if (!clave) return { tipo: 'aviso', titulo: `Falta el modelo ${MODELOS[modelo]}`, texto: 'Enséñame la plantilla de ese modelo y vuelve a pasar la hoja.' }
    if (clave.length !== preguntas) return { tipo: 'aviso', titulo: 'Esta hoja no encaja', texto: `Lleva ${preguntas} preguntas y «${tituloDe(e)}» tiene ${clave.length}.` }
    const previa = e.resultados.find((r) => r.numero === v.numero)
    const igual = previa && previa.modelo === modelo && previa.respuestas.join() === v.respuestas.join()
    if (v.numero && igual) return { tipo: 'guardada', codigo, numero: v.numero, repetida: true }
    if (!v.numero || v.dudas.length || previa) return { tipo: 'revisa', codigo, modelo, numero: v.numero, respuestas: v.respuestas, dudas: v.dudas }
    cambia(codigo, (x) => conResultado(x, { numero: v.numero!, modelo, respuestas: v.respuestas, cuando: new Date().toISOString() }))
    return { tipo: 'guardada', codigo, numero: v.numero }
  }
  const trataAhora = useRef(trata)
  trataAhora.current = trata

  useEffect(() => {
    const lector = abreLector()
    const lienzo = document.createElement('canvas')
    let vive = true
    let reloj = 0
    let descongela = 0
    let previa: Vista | null = null
    let ultima: Vista | null = null
    let intentos = 0
    let vacias = 0
    let cuenta = [0, 0]

    const acepta = (v: Vista) => {
      ultima = v
      previa = null
      intentos = 0
      sigue()
      const c = trataAhora.current(v)
      const nueva = c.tipo === 'guardada' && !c.repetida
      if (nueva) setHechas((n) => n + 1)
      if (vivo.current.suena) SENALES[nueva || c.tipo === 'plantilla' ? 'hoja' : 'mira']()
      navigator.vibrate?.(nueva ? 40 : [40, 60, 40])
      reciente.current = { imagen: lienzo.toDataURL('image/jpeg', 0.8), w: lienzo.width, h: lienzo.height, vista: v }
      setCaptura(reciente.current)
      setCaso(c)
      clearTimeout(descongela)
      // la imagen quieta deja ver qué ha leído; después vuelve la cámara para apuntar a la siguiente
      if (c.tipo === 'guardada' || c.tipo === 'aviso') descongela = window.setTimeout(() => { if (!vivo.current.parada) setCaptura(null) }, 1800)
    }
    const deFoto = async (f: File) => {
      const i = await createImageBitmap(f).catch(() => null)
      if (i) {
        pinta(lienzo, i, i.width, i.height, 2200)
        i.close()
        const { vista } = await lector.lee(lienzo)
        if (!vive) return
        if (vista) return acepta(vista)
      }
      if (vivo.current.suena) SENALES.mira()
      setCaso({ tipo: 'aviso', titulo: 'No he podido leer esa foto', texto: `«${f.name}»: repítela con la hoja entera, plana y sin sombras fuertes.` })
    }
    const deVideo = async (v: HTMLVideoElement) => {
      pinta(lienzo, v, v.videoWidth, v.videoHeight, 1280)
      const r = await lector.lee(lienzo)
      if (!vive || vivo.current.parada) return
      cuenta = cuenta[0] === r.vistas ? [r.vistas, cuenta[1] + 1] : [r.vistas, 1]
      if (cuenta[1] >= 3) setVistas(r.vistas)
      vacias = r.vistas < 2 ? vacias + 1 : 0
      if (vacias > 2) ultima = null, intentos = 0
      if (!r.vista || (ultima && parecida(r.vista, ultima))) return
      // dos lecturas iguales seguidas; si queda alguna duda, se espera un poco por si mejora el enfoque
      intentos++
      const clara = !r.vista.dudas.length && (r.vista.ficha.plantilla ? !r.vista.respuestas.includes(BLANCO) : !!r.vista.numero)
      const segura = !!previa && iguales(previa, r.vista)
      previa = r.vista
      if (segura && (clara || (intentos > 9 && !r.vista.ficha.plantilla))) acepta(r.vista)
    }
    const paso = async () => {
      const v = video.current
      try {
        if (!vivo.current.parada && !document.hidden) {
          if (cola.current.length) await deFoto(cola.current.shift()!)
          else if (v && v.readyState >= 2 && v.videoWidth) await deVideo(v)
        }
      } catch (x) { console.error(x) }
      if (vive) reloj = window.setTimeout(paso, 70)
    }
    void paso()
    return () => {
      vive = false
      clearTimeout(reloj)
      clearTimeout(descongela)
      lector.cierra()
    }
  }, [])

  const continua = () => { setCaso(null); setCaptura(null) }
  const busca = !caso || caso.tipo === 'guardada' || caso.tipo === 'aviso'
  return (
    <div className="camara sobre-azul" onPointerDown={preparaSonido}>
      <header>
        <Volver soloIcono />
        <h1>Corregir</h1>
        {hechas > 0 && <p><b className="cifra">{hechas}</b> {hechas === 1 ? 'hoja' : 'hojas'}</p>}
        {camara.luz && <BotonIcono icono="luz" texto={camara.luz.encendida ? 'Apagar la luz' : 'Encender la luz'} aria-pressed={camara.luz.encendida} onClick={camara.luz.cambia} />}
        {camara.varias && <BotonIcono icono="girar" texto="Cambiar de cámara" onClick={camara.otra} />}
        <BotonIcono icono={suena ? 'sonido' : 'mudo'} texto={suena ? 'Quitar el sonido' : 'Poner el sonido'} onClick={() => setSuena(!suena)} />
      </header>
      <div className="camara-visor" data-vistas={busca && !captura ? vistas : undefined}>
        <video ref={video} playsInline muted aria-label="Imagen de la cámara" hidden={!camara.lista} />
        {camara.lista && !captura && <div className="camara-guia" aria-hidden><i /><i /><i /><i /></div>}
        {captura && <Senalada c={captura} e={examen(captura.vista.ficha.codigo)} respuestas={caso?.tipo === 'revisa' ? caso.respuestas : captura.vista.respuestas} />}
        {!captura && !camara.lista && (camara.fallo ? (
          <div className="camara-fallo" role="alert">
            <Icono nombre="aviso" tamano={32} />
            <p>{FALLOS[camara.fallo]}</p>
            {camara.fallo !== 'bloqueada' && <button type="button" className="boton boton-linea boton-pequeno" onClick={camara.reintenta}>Volver a intentarlo</button>}
          </div>
        ) : <div className="camara-fallo" role="status"><div className="vuelta" /><p>Encendiendo la cámara</p></div>)}
      </div>
      <section className={clase('camara-panel', parada && 'camara-panel-alto')} aria-live="polite">
        {!caso && <Guia vistas={vistas} lista={camara.lista} />}
        {caso?.tipo === 'aviso' && <div><h2>{caso.titulo}</h2><p>{caso.texto}</p></div>}
        {caso?.tipo === 'guardada' && <Guardada c={caso} alCambiar={(r) => { setCaptura(reciente.current); setCaso(r) }} />}
        {caso?.tipo === 'revisa' && <Revisa key={`${caso.codigo}-${caso.numero}`} c={caso} alCambiar={(respuestas) => setCaso({ ...caso, respuestas })} alGuardar={(numero) => { setCaptura(null); setCaso({ tipo: 'guardada', codigo: caso.codigo, numero }); if (!caso.entera) setHechas((n) => n + 1) }} alDejar={continua} />}
        {caso?.tipo === 'plantilla' && <Aprende c={caso} alAprender={() => { setCaptura(null); setCaso({ tipo: 'aviso', titulo: `Modelo ${MODELOS[caso.ficha.modelo]} aprendido`, texto: 'Ya puedes pasar sus hojas. Si hay otro modelo, enseña también su plantilla.' }) }} alDejar={continua} />}
        {!parada && (
          <div className="docente-botones">
            <input ref={archivos} type="file" accept="image/*" multiple hidden onChange={(ev) => { cola.current.push(...ev.target.files ?? []); ev.target.value = '' }} />
            <button type="button" className={clase('boton boton-pequeno', camara.fallo ? 'boton-principal' : 'boton-suave')} onClick={() => archivos.current?.click()}><Icono nombre="subir" tamano={20} />Usar fotos</button>
            {caso?.tipo === 'guardada' && <a className="boton boton-suave boton-pequeno" href={a('docente', String(caso.codigo), 'resultados')} onClick={regresa(a('docente', String(caso.codigo), 'resultados'))}>Ver resultados</a>}
          </div>
        )}
      </section>
    </div>
  )
}

const Guia = ({ vistas, lista }: { vistas: number; lista: boolean }) => (
  <div>
    <h2>{!lista ? 'Hojas de respuestas' : vistas === 0 ? 'Enseña una hoja' : vistas < 4 ? `Veo ${vistas} de los 4 círculos` : 'No te muevas'}</h2>
    <p>{!lista ? 'Con la cámara o con fotos, la hoja se reconoce sola y la nota se guarda con su número de lista.'
      : vistas === 0 ? 'Encuádrala entera, con sus cuatro círculos negros a la vista. No hace falta elegir el examen.'
        : vistas < 4 ? 'Aleja un poco la cámara o despeja las esquinas.' : 'Si tarda, acércate, estira el papel y evita las sombras fuertes.'}</p>
  </div>
)

function Resultado({ n, texto }: { n: Nota; texto: string }) {
  return <div className="camara-nota"><b className="cifra" data-baja={n.nota < 5 || undefined}>{nota(n.nota)}</b><p><strong>{texto}</strong>{detalle(n)}</p></div>
}

function Guardada({ c, alCambiar }: { c: Extract<Caso, { tipo: 'guardada' }>; alCambiar: (c: Caso) => void }) {
  const e = examen(c.codigo)
  const r = e?.resultados.find((x) => x.numero === c.numero)
  const n = e && r && califica(e, r)
  if (!e || !r || !n) return <p>Esa hoja ya no está guardada.</p>
  return (
    <div>
      <Resultado n={n} texto={`Número ${r.numero}${modelosDe(e).length > 1 ? `, modelo ${MODELOS[r.modelo]}` : ''}`} />
      <p className="camara-siguiente"><Icono nombre="hecho" tamano={20} />{c.repetida ? 'Ya estaba guardada.' : 'Guardada.'} Pasa la siguiente.</p>
      <button type="button" className="enlace" onClick={() => alCambiar({ tipo: 'revisa', codigo: c.codigo, modelo: r.modelo, numero: r.numero, respuestas: r.respuestas, dudas: [], entera: true })}>Cambiar algo</button>
    </div>
  )
}

function Revisa({ c, alCambiar, alGuardar, alDejar }: { c: Extract<Caso, { tipo: 'revisa' }>; alCambiar: (r: number[]) => void; alGuardar: (numero: number) => void; alDejar: () => void }) {
  const e = examen(c.codigo)!
  const [numero, setNumero] = useState(c.numero ? String(c.numero) : '')
  const [todas, setTodas] = useState(!!c.entera)
  const n = califica(e, c)!
  const elegido = Number(numero)
  const vale = Number.isInteger(elegido) && elegido >= 1 && elegido <= MAX_LISTA
  const previa = vale && !(c.entera && elegido === c.numero) ? e.resultados.find((r) => r.numero === elegido) : undefined
  const guardaHoja = () => {
    const cuando = new Date().toISOString()
    cambia(c.codigo, (x) => {
      const base = c.entera && c.numero !== elegido ? { ...x, resultados: x.resultados.filter((r) => r.numero !== c.numero) } : x
      return conResultado(base, { numero: elegido, modelo: c.modelo, respuestas: c.respuestas, cuando })
    })
    alGuardar(elegido)
  }
  return (
    <form className="camara-revisa" onSubmit={(ev) => { ev.preventDefault(); if (vale) guardaHoja() }}>
      <Resultado n={n} texto={tituloDe(e)} />
      {(!c.numero || c.entera) && (
        <label className="campo"><span>{c.entera ? 'Número de lista' : '¿De qué número de lista es?'}</span>
          <input className="entrada" inputMode="numeric" pattern="[0-9]*" maxLength={2} value={numero} autoComplete="off" onChange={(ev) => setNumero(ev.target.value.replace(/\D/g, ''))} />
        </label>
      )}
      {previa && <p className="camara-ojo"><Icono nombre="aviso" />El número {elegido} ya tiene una nota: {nota(califica(e, previa)!.nota)}. Si guardas, se cambia por esta.</p>}
      {(c.dudas.length > 0 || todas) && (
        <div>
          <h2>{todas ? 'Respuestas leídas' : c.dudas.length === 1 ? 'Mira esta respuesta' : `Mira estas ${c.dudas.length} respuestas`}</h2>
          {!todas && <p>La marca es floja, doble o está mal borrada. Compárala con el papel.</p>}
          <Correccion e={e} modelo={c.modelo} respuestas={c.respuestas} dudas={c.dudas} solo={todas ? undefined : c.dudas} alCambiar={(i, x) => alCambiar(c.respuestas.map((y, k) => (k === i ? x : y)))} />
        </div>
      )}
      <div className="docente-botones">
        <button type="submit" className="boton boton-principal" disabled={!vale}>{previa ? 'Cambiar la nota' : 'Guardar'}</button>
        <button type="button" className="boton boton-suave" onClick={alDejar}>{c.entera ? 'Dejarla igual' : 'Descartar'}</button>
        {!todas && <button type="button" className="boton boton-suave" onClick={() => setTodas(true)}>Ver todas</button>}
      </div>
    </form>
  )
}

/** Aprender un examen de su plantilla: así cualquier dispositivo puede corregir aunque no se haya preparado en él. */
function Aprende({ c: { ficha, respuestas }, alAprender, alDejar }: { c: Extract<Caso, { tipo: 'plantilla' }>; alAprender: () => void; alDejar: () => void }) {
  const e = examen(ficha.codigo)
  const [titulo, setTitulo] = useState('')
  const aprende = () => {
    const base: Examen = e ?? {
      ...nuevoExamen('primaria-3', []), codigo: ficha.codigo, curso: '', titulo: titulo.trim(), opciones: ficha.opciones as 3 | 4, modelos: 2, descuento: ficha.descuento, claves: [null, null],
    }
    guarda({ ...base, claves: [0, 1].map((m) => (m === ficha.modelo ? respuestas : (base.claves?.[m] ?? null))) })
    alAprender()
  }
  return (
    <form className="camara-revisa" onSubmit={(ev) => { ev.preventDefault(); aprende() }}>
      <div>
        <h2>Plantilla del modelo {MODELOS[ficha.modelo]}</h2>
        <p>{e ? `Es otro modelo de «${tituloDe(e)}»${cursoDe(e) && `, de ${cursoDe(e)}`}.` : `Examen ${ficha.codigo}, con ${ficha.preguntas} preguntas.`} Comprueba en la imagen que las marcas son las correctas.</p>
      </div>
      {!e && <label className="campo"><span>Nombre para reconocerlo (opcional)</span><input className="entrada" value={titulo} maxLength={60} autoComplete="off" onChange={(ev) => setTitulo(ev.target.value)} /></label>}
      <div className="docente-botones">
        <button type="submit" className="boton boton-principal">Aprender las respuestas</button>
        <button type="button" className="boton boton-suave" onClick={alDejar}>Ahora no</button>
      </div>
    </form>
  )
}

/** La hoja leída con las marcas encima: círculo si está bien, aspa si está mal y línea de puntos en la que era correcta. */
function Senalada({ c: { imagen, w, h, vista }, e, respuestas }: { c: Captura; e?: Examen; respuestas: number[] }) {
  const clave = vista.ficha.plantilla ? vista.respuestas : e && claveDe(e, vista.ficha.modelo)
  return (
    <svg className="camara-hoja" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hoja leída, con las respuestas señaladas">
      <image href={imagen} width={w} height={h} />
      {vista.burbujas.map((f, i) => {
        const buena = clave?.[i]
        const x = respuestas[i]
        const [k, r] = [f[0].r, f[0].r * 1.28]
        return (
          <g key={i} strokeWidth={k * 0.42} fill="none">
            {vista.dudas.includes(i) && <rect className="es-duda" x={Math.min(...f.map((b) => b.x)) - k * 1.9} y={Math.min(...f.map((b) => b.y)) - k * 1.7} width={Math.max(...f.map((b) => b.x)) - Math.min(...f.map((b) => b.x)) + k * 3.8} height={Math.max(...f.map((b) => b.y)) - Math.min(...f.map((b) => b.y)) + k * 3.4} rx={k * 0.6} />}
            {x >= 0 && f[x] && (buena === undefined || x === buena
              ? <circle className="es-bien" cx={f[x].x} cy={f[x].y} r={r} />
              : <path className="es-mal" d={`M${f[x].x - r} ${f[x].y - r}l${r * 2} ${r * 2}M${f[x].x + r} ${f[x].y - r}l${-r * 2} ${r * 2}`} />)}
            {buena !== undefined && x !== buena && f[buena] && <circle className="es-buena" cx={f[buena].x} cy={f[buena].y} r={r} strokeDasharray={`${k * 0.7} ${k * 0.7}`} />}
          </g>
        )
      })}
    </svg>
  )
}
