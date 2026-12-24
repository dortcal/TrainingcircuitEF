import { useEffect, useState } from 'react'
import { cierra } from '../../dominio/examenes/examen'
import { type Examen, MAX_LISTA, MODELOS } from '../../dominio/examenes/tipos'
import { delBanco, examen, guarda, useZona } from '../../estado/docente'
import { nombreArchivo } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { descarga, direccion } from '../../persistencia/compartir'
import { aEnlace } from '../../persistencia/examenes'
import { avisa, Contador, Segmento } from '../controles'
import { Icono } from '../iconos'
import { type DibujoQr, Qr, trazaQr } from '../Qr'
import { tituloDe } from './textos'

type Papeles = typeof import('../../pdf/examen')
type Hace = (p: Papeles, e: Examen, avance: (v: number) => void) => Promise<Blob>

async function enlaceDe(llave: CryptoKey, e: Examen) {
  const base = direccion()
  return base && base + a('docente', 'traer', await aEnlace(llave, e, delBanco))
}
/** El examen dentro de un enlace, cuando ya está fijo. */
function useEnlace(e: Examen) {
  const { llave } = useZona()!
  const [r, setR] = useState<{ texto: string; qr: DibujoQr | null } | null>(null)
  const { montaje, titulo, grupo, fecha } = e
  useEffect(() => {
    let vive = true
    if (montaje) void enlaceDe(llave, e).then((texto) => vive && texto && setR({ texto, qr: trazaQr(texto) }))
    return () => { vive = false }
  }, [llave, montaje, titulo, grupo, fecha])
  return r
}

export function Imprimir({ e }: { e: Examen }) {
  const [haciendo, setHaciendo] = useState<{ que: string; parte: number } | null>(null)
  const [tamano, setTamano] = useState<'media' | 'entera'>(e.curso.startsWith('primaria') ? 'entera' : 'media')
  const [numeradas, setNumeradas] = useState<'si' | 'no'>('si')
  const [cuantas, setCuantas] = useState(25)
  const enlace = useEnlace(e)
  const { llave } = useZona()!

  const crea = async (que: string, f: Hace) => {
    setHaciendo({ que, parte: 0 })
    try {
      // lo que se imprime queda fijado antes de crear el primer papel
      const fijo = cierra(examen(e.codigo) ?? e)
      if (fijo !== e) guarda(fijo)
      const papel = await f(await import('../../pdf/examen'), fijo, (parte) => setHaciendo({ que, parte }))
      descarga(papel, `${nombreArchivo(tituloDe(e))}-${que}.pdf`)
      avisa('PDF descargado.')
    } catch (x) {
      console.error(x)
      avisa('No se ha podido crear el PDF en este navegador. Prueba con Chrome, Edge, Firefox o Safari actualizados.')
    }
    setHaciendo(null)
  }
  const boton = (que: string, texto: string, f: Hace) => (
    <button key={que} type="button" className="boton boton-linea boton-pdf" disabled={!!haciendo} onClick={() => void crea(que, f)}>
      <Icono nombre="documento" /><span>{haciendo?.que === que ? `Preparando${haciendo.parte ? ` ${Math.round(haciendo.parte * 100)} %` : ''}` : texto}</span>
    </button>
  )
  return (
    <ol className="papeles">
      <li>
        <i className="cifra">1</i>
        <div>
          <h2>El examen</h2>
          <p>{e.modelos === 2 ? 'Dos modelos con las mismas preguntas en distinto orden. Reparte A y B alternos.' : 'Un solo modelo.'} Al descargar cualquiera de estos papeles, las preguntas quedan fijas.</p>
          <div className="docente-botones">
            {[...Array(e.modelos).keys()].map((m) => boton(e.modelos === 2 ? `modelo-${MODELOS[m].toLowerCase()}` : 'examen', e.modelos === 2 ? `Modelo ${MODELOS[m]}` : 'Examen', (p, x, v) => p.creaExamen(x, m, v)))}
          </div>
        </div>
      </li>
      <li>
        <i className="cifra">2</i>
        <div>
          <h2>Las hojas de respuestas</h2>
          <p>Con el número de lista ya puesto no hay que rellenarlo y cada hoja lleva su modelo{e.modelos === 2 ? ': impares A, pares B' : ''}. Imprime con buena tinta y no cortes los cuatro círculos de las esquinas.</p>
          <div className="papeles-ajustes">
            <Segmento etiqueta="Tamaño" valor={tamano} opciones={[{ id: 'media', nombre: 'Dos por folio' }, { id: 'entera', nombre: 'Una por folio' }]} alCambiar={setTamano} />
            <Segmento etiqueta="Número de lista" valor={numeradas} opciones={[{ id: 'si', nombre: 'Numeradas' }, { id: 'no', nombre: 'Para fotocopiar' }]} alCambiar={setNumeradas} />
            {numeradas === 'si' && <label className="papeles-cuantas"><span>Del 1 al</span><Contador etiqueta="Último número de lista" valor={cuantas} min={1} max={MAX_LISTA} alCambiar={setCuantas} /></label>}
          </div>
          <div className="docente-botones">{boton('hojas-de-respuestas', 'Hojas de respuestas', (p, x) => p.creaHojas(x, { tamano, numeradas: numeradas === 'si' ? cuantas : 0 }))}</div>
        </div>
      </li>
      <li>
        <i className="cifra">3</i>
        <div>
          <h2>Tu plantilla de corrección</h2>
          <p>Las respuestas correctas, para corregir a ojo o para enseñárselas a la cámara de otro dispositivo. No la dejes a la vista.</p>
          <div className="docente-botones">{boton('plantilla', 'Plantilla', async (p, x) => p.creaPlantilla(x, await enlaceDe(llave, x)))}</div>
        </div>
      </li>
      <li>
        <i className="cifra">4</i>
        <div>
          <h2>Corregir con el móvil</h2>
          {!enlace ? <p>Cuando descargues el examen aparecerá aquí un código QR para abrirlo en el móvil.</p> : (
            <div className="papeles-movil">
              {enlace.qr && <Qr qr={enlace.qr} texto="Código QR para abrir este examen en otro dispositivo" />}
              <div>
                <p>{enlace.qr ? 'Apunta con la cámara del móvil o de la tableta, abre el enlace y escribe tu contraseña.' : 'Este examen lleva preguntas propias y no cabe en un código QR. Copia el enlace o enseña la plantilla a la cámara del móvil.'} El examen viaja cifrado dentro del enlace.</p>
                <button type="button" className="boton boton-linea boton-pequeno" onClick={() => navigator.clipboard.writeText(enlace.texto).then(() => avisa('Enlace copiado.'), () => avisa('El navegador no deja copiar.'))}><Icono nombre="duplicar" tamano={20} />Copiar enlace</button>
              </div>
            </div>
          )}
        </div>
      </li>
    </ol>
  )
}
