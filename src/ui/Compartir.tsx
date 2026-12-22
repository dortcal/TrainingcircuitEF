/** Compartir un circuito sin cuentas ni servidores: el propio enlace lleva los datos. */
import '../estilos/compartir.css'
import { useMemo } from 'react'
import { encode } from 'uqr'
import { nombreDe } from '../dominio/circuitos/textos'
import type { Circuito } from '../dominio/circuitos/tipos'
import { a } from '../nucleo/ruta'
import { aEnlace, direccion, exporta } from '../persistencia/compartir'
import { avisa, clase, Dialogo } from './controles'
import { Icono } from './iconos'

/** Con más módulos, un proyector o un móvil sencillo ya no leen bien el código. */
const MODULOS_LEGIBLES = 117

export function Compartir({ c, abierto, alCerrar }: { c: Circuito; abierto: boolean; alCerrar: () => void }) {
  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo="Compartir el circuito" className="compartir">
      <Cuerpo c={c} />
    </Dialogo>
  )
}

function Cuerpo({ c }: { c: Circuito }) {
  const enlace = useMemo(() => {
    const base = direccion()
    return base && base + a('compartir', aEnlace(c))
  }, [c])
  const qr = useMemo(() => {
    if (!enlace) return null
    try {
      const { data, size } = encode(enlace, { ecc: 'L', border: 0 })
      return size <= MODULOS_LEGIBLES ? { size, d: data.flatMap((f, y) => f.map((v, x) => (v ? `M${x} ${y}h1v1h-1z` : ''))).join('') } : null
    } catch { return null }
  }, [enlace])
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(enlace!)
      avisa('Enlace copiado.')
    } catch {
      avisa('El navegador no deja copiar. Selecciona el enlace y cópialo a mano.')
    }
  }
  return (
    <>
      {enlace
        ? <p>Quien abra el enlace verá una copia de <b>{nombreDe(c)}</b> y podrá guardarla en su equipo. El circuito viaja dentro del propio enlace: no se sube a ningún sitio.</p>
        : <p>Guarden <b>{nombreDe(c)}</b> como archivo y envíenlo: se abre desde <a className="enlace" href={a('circuitos')}>Mis circuitos</a> en cualquier equipo. El enlace y el código QR estarán disponibles cuando la aplicación esté publicada.</p>}
      {qr && (
        <svg className="compartir-qr" viewBox={`-3 -3 ${qr.size + 6} ${qr.size + 6}`} role="img" aria-label="Código QR con el enlace del circuito" shapeRendering="crispEdges">
          <path d={`M-3-3h${qr.size + 6}v${qr.size + 6}h-${qr.size + 6}z`} fill="#fff" /><path d={qr.d} fill="#0b1b4d" />
        </svg>
      )}
      {enlace && !qr && <p>Este circuito lleva textos largos y su código QR no se leería bien. Usen el enlace o el archivo.</p>}
      <div className="compartir-botones">
        {enlace && <input className="entrada" readOnly value={enlace} aria-label="Enlace del circuito" onFocus={(e) => e.target.select()} />}
        {enlace && <button type="button" className="boton boton-principal" onClick={copia}><Icono nombre="duplicar" />Copiar enlace</button>}
        {enlace && 'share' in navigator && <button type="button" className="boton boton-suave" onClick={() => navigator.share({ title: nombreDe(c), url: enlace }).catch(() => {})}><Icono nombre="compartir" />Enviar</button>}
        <button type="button" className={clase('boton', enlace ? 'boton-suave' : 'boton-principal')} onClick={() => exporta(c)}><Icono nombre="descargar" />Guardar como archivo</button>
      </div>
      {c.equipo.trim() && <p className="menor suave">El circuito incluye el nombre del equipo, «{c.equipo.trim()}». Eviten poner apellidos u otros datos personales.</p>}
    </>
  )
}
