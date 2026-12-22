/** Lo que ve quien abre un enlace o escanea un código QR: el circuito completo, listo para guardarlo en su equipo. */
import { useMemo } from 'react'
import type { PropsPagina } from '../../App'
import { ETAPA } from '../../dominio/etapas'
import { copia } from '../../estado/circuitos'
import { lista } from '../../nucleo/formato'
import { a, ve } from '../../nucleo/ruta'
import { deEnlace } from '../../persistencia/compartir'
import { BotonPdf } from '../BotonPdf'
import { avisa } from '../controles'
import { FichaCircuito } from '../FichaCircuito'
import { Icono } from '../iconos'
import { Pie } from '../marco'

export default function Compartido({ ruta }: PropsPagina) {
  const datos = ruta.partes[0] ?? ''
  const leido = useMemo(() => deEnlace(datos), [datos])
  if (!leido?.circuito.estaciones.length) {
    return (
      <div className="pagina">
        <h1>El enlace llegó incompleto</h1>
        <p style={{ margin: '16px 0 24px' }}>Al copiarlo se perdió una parte y no se puede recuperar el circuito. Pidan que lo envíen otra vez, o que lo compartan como archivo o con el código QR.</p>
        <p><a className="boton boton-principal" href={a('ejemplos')}>Ver circuitos de ejemplo</a> <a className="boton boton-linea" href={a('circuitos')}>Mis circuitos</a></p>
      </div>
    )
  }
  const { circuito: c, avisos } = leido
  const guarda = (paso: string[]) => {
    const n = copia(c)
    ve(a(...paso.map((x) => x || n.id)), { reemplaza: true })
    avisa('Circuito guardado en este dispositivo.')
  }
  return (
    <>
      <FichaCircuito
        c={c} lema={`Circuito compartido para ${ETAPA[c.etapa].nombre}`}
        antes={avisos.length > 0 && <p className="presenta-aviso"><Icono nombre="aviso" />{lista(avisos)}</p>}
        acciones={<>
          <button type="button" className="boton boton-principal" onClick={() => guarda(['laboratorio', ''])}><Icono nombre="descargar" />Guardar y cambiar</button>
          <button type="button" className="boton boton-linea" onClick={() => guarda(['sesion', ''])}><Icono nombre="silbato" />Guardar y empezar la sesión</button>
          <BotonPdf c={c} />
        </>}
      />
      <Pie />
    </>
  )
}
