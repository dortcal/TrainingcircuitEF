import { type FormEvent, useMemo, useState } from 'react'
import { ajusta, copiaDe, montajeDe, opcionesDe, ordena, otra } from '../../dominio/examenes/examen'
import { type Examen, LETRAS, MAX_PREGUNTAS, type PreguntaTest } from '../../dominio/examenes/tipos'
import { CURSO, type CursoId } from '../../dominio/teoria'
import { bancoDe, borra, cambia, codigos, guarda } from '../../estado/docente'
import { plural } from '../../nucleo/formato'
import { a, ve } from '../../nucleo/ruta'
import { avisa, BotonIcono, Contador, Dialogo, Opcion, Segmento } from '../controles'
import { Icono } from '../iconos'
import { FiguraPregunta } from './FiguraPregunta'

export function Preguntas({ e }: { e: Examen }) {
  const curso = CURSO.get(e.curso)!
  const banco = useMemo(() => bancoDe(e.curso as CursoId), [e.curso])
  const [temas, setTemas] = useState(() => {
    const con = curso.temas.map((t) => t.id).filter((t) => e.preguntas.some((p) => p.tema === t))
    return con.length ? con : curso.temas.map((t) => t.id)
  })
  const [elige, setElige] = useState(false)
  const [escribe, setEscribe] = useState<PreguntaTest | 'nueva' | null>(null)
  const orden = curso.temas.map((t) => t.id)
  const pon = (f: (l: PreguntaTest[]) => PreguntaTest[]) => cambia(e.codigo, (x) => ({ ...x, preguntas: ordena(f(x.preguntas), orden) }))
  const n = e.preguntas.length
  const tope = Math.min(MAX_PREGUNTAS, banco.filter((p) => temas.includes(p.tema)).length + e.preguntas.filter((p) => !p.tema).length)
  const cambiaTemas = (id: string, si: boolean) => {
    const l = orden.filter((t) => (t === id ? si : temas.includes(t)))
    if (!l.length) return avisa('Hace falta al menos un tema.')
    setTemas(l)
    pon((x) => ajusta(x, banco, l, n))
  }
  const quita = (p: PreguntaTest) => {
    const antes = e.preguntas
    pon((l) => l.filter((x) => x.id !== p.id))
    avisa('Pregunta quitada.', { texto: 'Recuperar', haz: () => cambia(e.codigo, (x) => ({ ...x, preguntas: antes })) })
  }

  if (e.montaje) return <Fijas e={e} />
  return (
    <div className="ficha-preguntas">
      <section className="ajustes" aria-label="Ajustes del examen">
        <div className="ajustes-par">
          <label className="campo"><span>Grupo</span><input className="entrada" value={e.grupo} maxLength={20} placeholder="B" autoComplete="off" onChange={(ev) => cambia(e.codigo, (x) => ({ ...x, grupo: ev.target.value }))} /></label>
          <label className="campo"><span>Fecha</span><input className="entrada" type="date" value={e.fecha} onChange={(ev) => cambia(e.codigo, (x) => ({ ...x, fecha: ev.target.value }))} /></label>
        </div>
        <div className="campo"><span>Preguntas</span><Contador etiqueta="Número de preguntas" valor={n} min={1} max={Math.max(n, tope)} alCambiar={(v) => pon((l) => ajusta(l, banco, temas, v))} /></div>
        <div className="campo">
          <span>Modelos</span>
          <Segmento etiqueta="Modelos" valor={String(e.modelos)} opciones={[{ id: '1', nombre: 'Uno' }, { id: '2', nombre: 'A y B' }]} alCambiar={(v) => cambia(e.codigo, (x) => ({ ...x, modelos: v === '2' ? 2 : 1 }))} />
          {e.modelos === 2 && <p className="menor suave">Las mismas preguntas en distinto orden y con otras letras.</p>}
        </div>
        <div className="campo">
          <span>Los errores</span>
          <Segmento etiqueta="Los errores" valor={e.descuento ? 'si' : 'no'} opciones={[{ id: 'no', nombre: 'No restan' }, { id: 'si', nombre: `Restan 1/${e.opciones - 1}` }]} alCambiar={(v) => cambia(e.codigo, (x) => ({ ...x, descuento: v === 'si' }))} />
        </div>
        <fieldset className="campo ajustes-temas">
          <legend>Temas</legend>
          {curso.temas.map((t) => {
            const usadas = e.preguntas.filter((p) => p.tema === t.id).length
            return <Opcion key={t.id} marcada={temas.includes(t.id)} alCambiar={(v) => cambiaTemas(t.id, v)}><b>{t.titulo}</b><small className="cifra">{usadas}</small></Opcion>
          })}
        </fieldset>
      </section>
      <section aria-label="Preguntas">
        <div className="docente-botones">
          <button type="button" className="boton boton-linea boton-pequeno" onClick={() => setElige(true)}><Icono nombre="ejemplos" tamano={20} />Elegir del banco</button>
          <button type="button" className="boton boton-linea boton-pequeno" onClick={() => setEscribe('nueva')} disabled={n >= MAX_PREGUNTAS}><Icono nombre="lapiz" tamano={20} />Escribir una</button>
          <button type="button" className="boton boton-linea boton-pequeno" onClick={() => {
            const antes = e.preguntas
            pon((l) => ajusta(l.filter((p) => !p.tema), banco, temas, n))
            avisa('Preguntas nuevas.', { texto: 'Deshacer', haz: () => cambia(e.codigo, (x) => ({ ...x, preguntas: antes })) })
          }}><Icono nombre="repetir" tamano={20} />Cambiarlas todas</button>
        </div>
        <ol className="preguntas">
          {e.preguntas.map((p, i) => (
            <li key={p.id}>
              <Pregunta p={p} n={i + 1} />
              <div className="pregunta-acciones">
                <BotonIcono icono="repetir" texto={`Cambiar la pregunta ${i + 1} por otra`} onClick={() => {
                  const q = otra(e.preguntas, banco, p.id)
                  if (!q) return avisa('No quedan más preguntas de este tema.')
                  pon((l) => l.map((x) => (x.id === p.id ? q : x)))
                }} />
                <BotonIcono icono="lapiz" texto={`Editar la pregunta ${i + 1}`} onClick={() => setEscribe(p)} />
                <BotonIcono icono="borrar" texto={`Quitar la pregunta ${i + 1}`} onClick={() => quita(p)} disabled={n === 1} />
              </div>
            </li>
          ))}
        </ol>
        <p className="menor suave">La opción con la marca es la correcta. En el papel se barajan.</p>
        <a className="boton boton-principal" href={a('docente', String(e.codigo), 'imprimir')} onClick={(ev) => { ev.preventDefault(); ve(a('docente', String(e.codigo), 'imprimir'), { reemplaza: true }); scrollTo(0, 0) }}><Icono nombre="documento" />Preparar para imprimir</a>
      </section>
      <DelBanco e={e} banco={banco} abierto={elige} alCerrar={() => setElige(false)} alCambiar={(p, si) => pon((l) => (si ? [...l, p] : l.filter((x) => x.id !== p.id)))} />
      <Dialogo abierto={!!escribe} alCerrar={() => setEscribe(null)} titulo={escribe === 'nueva' ? 'Escribir una pregunta' : 'Editar la pregunta'}>
        {escribe && <Formulario p={escribe === 'nueva' ? null : escribe} opciones={opcionesDe(e.curso as CursoId)} alGuardar={(q) => {
          pon((l) => (escribe === 'nueva' ? [...l, q] : l.map((x) => (x.id === escribe.id ? q : x))))
          setEscribe(null)
        }} />}
      </Dialogo>
    </div>
  )
}

const Pregunta = ({ p, n }: { p: PreguntaTest; n: number }) => (
  <>
    <b className="cifra">{n}</b>
    <div>
      <p className="pregunta-texto">{p.texto}</p>
      {p.figura && <FiguraPregunta f={p.figura} />}
      <ul className="pregunta-opciones">{p.opciones.map((o, i) => <li key={o} data-buena={!i || undefined}>{!i && <Icono nombre="hecho" tamano={20} />}{!i && <span className="solo-lector">Correcta: </span>}{o}</li>)}</ul>
    </div>
  </>
)

/** Después de imprimir no se toca nada: lo que dice el papel y lo que sabe la aplicación tienen que ser lo mismo. */
function Fijas({ e }: { e: Examen }) {
  const [modelo, setModelo] = useState(0)
  const { orden, letras } = montajeDe(e, modelo)
  const version = () => {
    const n = copiaDe(e, codigos())
    // si aún no se ha corregido nada, la versión nueva ocupa su sitio
    if (!e.resultados.length) borra(e.codigo)
    guarda(n)
    ve(a('docente', String(n.codigo)), { reemplaza: true })
    if (!e.resultados.length) avisa('Ya se puede cambiar. Las hojas impresas antes dejan de servir.', { texto: 'Deshacer', haz: () => { borra(n.codigo); guarda(e); ve(a('docente', String(e.codigo)), { reemplaza: true }) } })
  }
  return (
    <section className="ficha-fijas">
      <div className="fijas-aviso">
        <p><b>Las preguntas están fijas porque ya se ha descargado algún PDF.</b> Así las hojas impresas siempre se corrigen bien. {e.resultados.length ? 'Para cambiar algo, haz otra versión: esta se queda como está, con sus notas.' : 'Si las cambias, las hojas que ya tengas impresas dejan de servir.'}</p>
        <button type="button" className="boton boton-linea boton-pequeno" onClick={version}><Icono nombre={e.resultados.length ? 'duplicar' : 'lapiz'} tamano={20} />{e.resultados.length ? 'Hacer otra versión' : 'Volver a cambiarlas'}</button>
      </div>
      {e.modelos === 2 && <Segmento etiqueta="Modelo" valor={String(modelo)} opciones={[{ id: '0', nombre: 'Modelo A' }, { id: '1', nombre: 'Modelo B' }]} alCambiar={(v) => setModelo(Number(v))} />}
      <ol className="preguntas">
        {orden.map((k, i) => {
          const p = e.preguntas[k]
          return (
            <li key={p.id}>
              <b className="cifra">{i + 1}</b>
              <div>
                <p className="pregunta-texto">{p.texto}</p>
                {p.figura && <FiguraPregunta f={p.figura} />}
                <ul className="pregunta-opciones">{letras[i].map((x, j) => <li key={x} data-buena={!x || undefined}><b>{LETRAS[j]}</b>{p.opciones[x]}{!x && <><Icono nombre="hecho" tamano={20} /><span className="solo-lector"> (correcta)</span></>}</li>)}</ul>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function DelBanco({ e, banco, abierto, alCerrar, alCambiar }: { e: Examen; banco: PreguntaTest[]; abierto: boolean; alCerrar: () => void; alCambiar: (p: PreguntaTest, si: boolean) => void }) {
  const n = e.preguntas.length
  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo="Elegir del banco" className="dialogo-ancho" pie={<button type="button" className="boton boton-principal" onClick={alCerrar}>Listo, {plural(n, 'pregunta')}</button>}>
      {CURSO.get(e.curso)!.temas.map((t) => {
        const l = banco.filter((p) => p.tema === t.id)
        return l.length > 0 && (
          <fieldset key={t.id} className="banco">
            <legend>{t.titulo}</legend>
            {l.map((p) => {
              const si = e.preguntas.some((x) => x.id === p.id)
              return (
                <label key={p.id}>
                  <input type="checkbox" checked={si} disabled={si ? n === 1 : n >= MAX_PREGUNTAS} onChange={(ev) => alCambiar(p, ev.target.checked)} />
                  <span>{p.texto}<small>{p.opciones[0]}</small></span>
                </label>
              )
            })}
          </fieldset>
        )
      })}
    </Dialogo>
  )
}

function Formulario({ p, opciones, alGuardar }: { p: PreguntaTest | null; opciones: number; alGuardar: (p: PreguntaTest) => void }) {
  const [texto, setTexto] = useState(p?.texto ?? '')
  const [l, setL] = useState(() => [...Array(opciones).keys()].map((i) => p?.opciones[i] ?? ''))
  const [fallo, setFallo] = useState('')
  const envia = (ev: FormEvent) => {
    ev.preventDefault()
    const o = l.map((x) => x.trim())
    if (!texto.trim() || o.some((x) => !x)) return setFallo(`Escribe la pregunta y sus ${opciones} opciones.`)
    if (new Set(o.map((x) => x.toLowerCase())).size < opciones) return setFallo('Hay dos opciones iguales.')
    // una pregunta cambiada deja de ser la del banco: lleva su propio identificador
    alGuardar({ ...p, id: `propia.${Date.now().toString(36)}`, tema: p?.tema ?? '', texto: texto.trim(), opciones: o })
  }
  return (
    <form className="formulario" onSubmit={envia}>
      <label className="campo"><span>Pregunta</span><textarea className="entrada" value={texto} maxLength={300} rows={3} onChange={(ev) => setTexto(ev.target.value)} /></label>
      {l.map((x, i) => (
        <label key={i} className="campo"><span>{i ? `Opción incorrecta ${i}` : 'Opción correcta'}</span>
          <input className="entrada" value={x} maxLength={110} autoComplete="off" onChange={(ev) => setL(l.map((y, k) => (k === i ? ev.target.value : y)))} />
        </label>
      ))}
      <p className="formulario-fallo" role="alert">{fallo}</p>
      <button type="submit" className="boton boton-principal">Guardar la pregunta</button>
    </form>
  )
}
