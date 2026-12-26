import { type CSSProperties, useState } from 'react'
import { analiza, califica, claveDe, conResultado, type FilaPregunta, sinResultado } from '../../dominio/examenes/examen'
import { aTabla } from '../../dominio/examenes/tabla'
import { BLANCO, type Examen, MAX_LISTA, MODELOS, type Resultado } from '../../dominio/examenes/tipos'
import { cambia } from '../../estado/docente'
import { lista, nombreArchivo, plural, porcentaje } from '../../nucleo/formato'
import { descarga } from '../../persistencia/compartir'
import { avisa, Contador, Dialogo, Segmento } from '../controles'
import { Icono } from '../iconos'
import { Correccion } from './Correccion'
import { detalle, media, modelosDe, nota, tituloDe } from './textos'

export function Resultados({ e }: { e: Examen }) {
  const [abierta, setAbierta] = useState<Resultado | null>(null)
  const filas = e.resultados.map((r) => ({ r, n: califica(e, r)! })).filter((x) => x.n)
  if (!filas.length) return (
    <div className="sin-notas">
      <h2>Todavía no hay hojas corregidas</h2>
      <p>Pulsa «Corregir» y pasa las hojas por delante de la cámara. Aquí aparecerán las notas y qué preguntas han costado más.</p>
      <button type="button" className="boton boton-linea" onClick={() => setAbierta({ numero: 1, modelo: modelosDe(e)[0] ?? 0, respuestas: [], cuando: '' })}><Icono nombre="lapiz" />Escribir una hoja a mano</button>
      <Hoja e={e} r={abierta} nueva alCerrar={() => setAbierta(null)} />
    </div>
  )
  const notas = filas.map((x) => x.n.nota)
  const faltan = [...Array(filas.at(-1)!.r.numero).keys()].map((i) => i + 1).filter((i) => !filas.some((x) => x.r.numero === i))
  const nombre = `notas-${nombreArchivo([tituloDe(e), e.grupo].filter(Boolean).join(' '))}`
  const csv = () => {
    // la marca inicial y el punto y coma hacen que Excel en español lo abra bien a la primera
    descarga(new Blob([`\ufeff${aTabla(e, ';')}`], { type: 'text/csv;charset=utf-8' }), `${nombre}.csv`)
    avisa('Notas descargadas. Se abren con Excel, Numbers u Hojas de cálculo.')
  }
  const copia = () => navigator.clipboard.writeText(filas.map(({ r, n }) => `${r.numero}\t${n.nota.toString().replace('.', ',')}`).join('\n'))
    .then(() => avisa('Copiadas: número de lista y nota. Pégalas en tu hoja de cálculo.'), () => avisa('El navegador no deja copiar. Descarga el archivo.'))
  return (
    <div className="resultados">
      <section className="resumen" aria-label="Resumen">
        <p><b className="cifra">{nota(media(notas))}</b>nota media</p>
        <p><b className="cifra">{notas.filter((n) => n >= 5).length}<small> de {filas.length}</small></b>con 5 o más</p>
        <Reparto notas={notas} />
      </section>
      <section aria-labelledby="notas">
        <div className="resultados-cabecera">
          <h2 id="notas">Notas</h2>
          <div className="docente-botones">
            <button type="button" className="boton boton-linea boton-pequeno" onClick={csv}><Icono nombre="descargar" tamano={20} />Descargar</button>
            <button type="button" className="boton boton-linea boton-pequeno" onClick={copia}><Icono nombre="duplicar" tamano={20} />Copiar</button>
            <button type="button" className="boton boton-linea boton-pequeno" onClick={() => setAbierta({ numero: faltan[0] ?? Math.min(MAX_LISTA, filas.at(-1)!.r.numero + 1), modelo: modelosDe(e)[0] ?? 0, respuestas: [], cuando: '' })}><Icono nombre="crear" tamano={20} />A mano</button>
          </div>
        </div>
        {faltan.length > 0 && <p className="menor suave">Sin corregir hasta el {filas.at(-1)!.r.numero}: {lista(faltan.map(String))}.</p>}
        <ul className="notas">
          {filas.map(({ r, n }) => (
            <li key={r.numero}>
              <button type="button" onClick={() => setAbierta(r)}>
                <span className="cifra">{r.numero}</span>
                <span>{modelosDe(e).length > 1 && `${MODELOS[r.modelo]} · `}{detalle(n)}</span>
                <b className="cifra" data-baja={n.nota < 5 || undefined}>{nota(n.nota)}</b>
              </button>
            </li>
          ))}
        </ul>
        <p className="menor suave">Cada fila es un número de lista. La aplicación no guarda nombres: relaciónalos en tu cuaderno.</p>
      </section>
      <Analisis e={e} />
      <Hoja e={e} r={abierta} nueva={!abierta?.cuando} alCerrar={() => setAbierta(null)} />
    </div>
  )
}

/** Cuántas hojas hay en cada tramo de nota. */
function Reparto({ notas }: { notas: number[] }) {
  const tramos = Array.from({ length: 10 }, (_, i) => notas.filter((n) => (i === 9 ? n >= 9 : n >= i && n < i + 1)).length)
  const max = Math.max(...tramos)
  return (
    <figure className="reparto">
      <ol>{tramos.map((n, i) => <li key={i} data-baja={i < 5 || undefined} style={{ '--v': n / max } as CSSProperties} aria-label={`De ${i} a ${i + 1}: ${plural(n, 'hoja')}`}><i>{n || ''}</i><span aria-hidden>{i}</span></li>)}</ol>
      <figcaption>Hojas en cada tramo de nota</figcaption>
    </figure>
  )
}

const PRIMERAS = 6

function Analisis({ e }: { e: Examen }) {
  const [todas, setTodas] = useState(false)
  const filas = analiza(e).filter((f) => f.hojas).sort((x, y) => x.aciertos / x.hojas - y.aciertos / y.hojas)
  const anula = (f: FilaPregunta) => {
    const fuera = e.anuladas.includes(f.ficha)
    cambia(e.codigo, (x) => ({ ...x, anuladas: fuera ? x.anuladas.filter((y) => y !== f.ficha) : [...x.anuladas, f.ficha] }))
    avisa(fuera ? 'La pregunta vuelve a contar.' : 'La pregunta ya no cuenta. Se han recalculado todas las notas.')
  }
  return (
    <section aria-labelledby="analisis">
      <h2 id="analisis">Qué ha costado más</h2>
      <p>De la menos a la más acertada. Si una pregunta falla en casi toda la clase, quizá toca repasarla o estaba mal planteada: puedes anularla.</p>
      <ol className="analisis">
        {(todas ? filas : filas.slice(0, PRIMERAS)).map((f) => {
          const fuera = e.anuladas.includes(f.ficha)
          // el error que más se repite dice qué se ha entendido mal
          const trampa = f.elegidas.slice(1).reduce((m, n, i) => (n > (f.elegidas[m] || 0) || (!m && n) ? i + 1 : m), 0)
          return (
            <li key={f.ficha} data-fuera={fuera || undefined}>
              <p><b className="cifra">{porcentaje(f.aciertos / f.hojas)}</b><i style={{ '--v': f.aciertos / f.hojas } as CSSProperties} /></p>
              <div>
                <p><small>{f.lugar}</small> {f.pregunta?.texto ?? `Pregunta ${f.lugar}`}</p>
                {f.pregunta && <p className="menor suave">Correcta: {f.pregunta.opciones[0]}.{trampa > 0 && f.elegidas[trampa] > 1 && ` El error más repetido (${f.elegidas[trampa]}): ${f.pregunta.opciones[trampa]}.`}{f.blancos > 1 && ` En blanco: ${f.blancos}.`}</p>}
              </div>
              <button type="button" className="boton boton-suave boton-pequeno" aria-pressed={fuera} onClick={() => anula(f)}>{fuera ? 'Vuelve a contar' : 'Anular'}</button>
            </li>
          )
        })}
      </ol>
      {!todas && filas.length > PRIMERAS && <button type="button" className="boton boton-linea boton-pequeno" onClick={() => setTodas(true)}>Ver las {filas.length} preguntas</button>}
    </section>
  )
}

/** Ver, cambiar o borrar una hoja ya corregida, o escribir una sin cámara. */
function Hoja({ e, r, nueva, alCerrar }: { e: Examen; r: Resultado | null; nueva: boolean; alCerrar: () => void }) {
  return (
    <Dialogo abierto={!!r} alCerrar={alCerrar} titulo={nueva ? 'Hoja escrita a mano' : `Hoja ${r?.numero ?? ''}`} className="dialogo-ancho">
      {r && <Edita key={`${r.numero}-${r.cuando}`} e={e} r={r} nueva={nueva} alCerrar={alCerrar} />}
    </Dialogo>
  )
}
function Edita({ e, r, nueva, alCerrar }: { e: Examen; r: Resultado; nueva: boolean; alCerrar: () => void }) {
  const [numero, setNumero] = useState(r.numero)
  const [modelo, setModelo] = useState(r.modelo)
  const [respuestas, setRespuestas] = useState(r.respuestas)
  const n = califica(e, { modelo, respuestas })
  const modelos = modelosDe(e)
  const pisa = e.resultados.some((x) => x.numero === numero) && (nueva || numero !== r.numero)
  const guarda = () => {
    cambia(e.codigo, (x) => conResultado(nueva ? x : sinResultado(x, r.numero), { numero, modelo, respuestas: claveDe(e, modelo)!.map((_, i) => respuestas[i] ?? BLANCO), cuando: new Date().toISOString() }))
    avisa('Hoja guardada.')
    alCerrar()
  }
  const quita = () => {
    cambia(e.codigo, (x) => sinResultado(x, r.numero))
    avisa(`Hoja ${r.numero} borrada.`, { texto: 'Recuperar', haz: () => cambia(e.codigo, (x) => conResultado(x, r)) })
    alCerrar()
  }
  return (
    <div className="edita">
      <div className="edita-cabecera">
        <div className="campo"><span>N.º de lista</span><Contador etiqueta="Número de lista" valor={numero} min={1} max={MAX_LISTA} alCambiar={setNumero} /></div>
        {modelos.length > 1 && <div className="campo"><span>Modelo</span><Segmento etiqueta="Modelo" valor={String(modelo)} opciones={modelos.map((m) => ({ id: String(m), nombre: MODELOS[m] }))} alCambiar={(v) => setModelo(Number(v))} /></div>}
        {n && <p><b className="cifra">{nota(n.nota)}</b>{detalle(n)}</p>}
      </div>
      <Correccion e={e} modelo={modelo} respuestas={respuestas} alCambiar={(i, x) => setRespuestas((l) => claveDe(e, modelo)!.map((_, k) => (k === i ? x : (l[k] ?? BLANCO))))} />
      {pisa && <p className="docente-aviso"><Icono nombre="aviso" />El número {numero} ya tiene una hoja. Si guardas, esta ocupará su lugar.</p>}
      <div className="docente-botones">
        <button type="button" className="boton boton-principal" onClick={guarda}>Guardar la hoja</button>
        {!nueva && <button type="button" className="boton boton-suave" onClick={quita}><Icono nombre="borrar" />Borrar la hoja</button>}
      </div>
    </div>
  )
}
