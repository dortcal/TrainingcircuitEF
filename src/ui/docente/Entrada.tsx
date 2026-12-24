import { type FormEvent, useEffect, useRef, useState } from 'react'
import { type Entrada as Resultado, entra } from '../../estado/docente'
import { WEB } from '../../marca'
import { BotonIcono } from '../controles'
import { Icono } from '../iconos'

const FALLOS: Record<Exclude<Resultado, 'dentro'>, string> = {
  no: 'Esa no es la contraseña. Comprueba las mayúsculas.',
  'sin-archivo': 'No se ha podido descargar el banco de preguntas. Comprueba la conexión y vuelve a intentarlo.',
  'sin-cifrado': `Este navegador no permite abrir la zona docente desde esta dirección. Entra desde https://${WEB}/.`,
}

export function Entrada({ trae }: { trae: boolean }) {
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [estado, setEstado] = useState<Resultado | 'abriendo' | null>(null)
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => campo.current?.focus({ preventScroll: true }), [])
  const abre = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!clave || estado === 'abriendo') return
    setEstado('abriendo')
    const r = await entra(clave).catch((): Resultado => 'sin-archivo')
    if (r === 'dentro') return
    setEstado(r)
    campo.current?.select()
  }
  const fallo = estado && estado !== 'abriendo' && estado !== 'dentro' ? FALLOS[estado] : ''
  return (
    <div className="llavin">
      <div className="llavin-hoja">
        <i /><i /><i /><i />
        <h1>Zona docente</h1>
        <p>{trae ? 'Escribe la contraseña para traer el examen a este dispositivo.' : 'Exámenes tipo test por cursos y corrección con la cámara.'}</p>
        <form onSubmit={abre}>
          <label htmlFor="clave">Contraseña</label>
          <div className="llavin-campo">
            <input
              ref={campo} id="clave" className="entrada" type={ver ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              value={clave} onChange={(ev) => { setClave(ev.target.value); setEstado(null) }} aria-invalid={!!fallo} aria-describedby="clave-aviso"
            />
            <BotonIcono icono={ver ? 'oculto' : 'visible'} texto={ver ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setVer(!ver)} />
          </div>
          <p id="clave-aviso" className="llavin-aviso" role="alert">{fallo}</p>
          <button type="submit" className="boton boton-principal" disabled={!clave || estado === 'abriendo'}><Icono nombre="candado" />{estado === 'abriendo' ? 'Abriendo' : 'Entrar'}</button>
        </form>
      </div>
    </div>
  )
}
