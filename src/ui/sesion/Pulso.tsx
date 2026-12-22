/** Contar pulsaciones: quince segundos con los dedos en la muñeca y una multiplicación. Los datos no se guardan. */
import { useEffect, useState } from 'react'
import { SENALES } from '../../nucleo/sonido'
import { Contador, Dialogo } from '../controles'
import { Icono } from '../iconos'

const DURA = 15

export function Pulso() {
  const [abierto, setAbierto] = useState(false)
  const [queda, setQueda] = useState<number | null>(null)
  const [latidos, setLatidos] = useState(30)
  const cierra = () => { setAbierto(false); setQueda(null) }

  const cuenta = queda !== null && queda > 0
  useEffect(() => {
    if (!cuenta) return
    const fin = performance.now() + DURA * 1000
    SENALES.lado()
    const id = setInterval(() => {
      const q = Math.max(0, Math.ceil((fin - performance.now()) / 1000))
      setQueda(q)
      if (!q) SENALES.descanso()
    }, 100)
    return () => clearInterval(id)
  }, [cuenta])

  return (
    <>
      <button type="button" className="boton boton-linea" onClick={() => setAbierto(true)}><Icono nombre="pulso" />Contar pulsaciones</button>
      <Dialogo abierto={abierto} alCerrar={cierra} titulo="Cuenta tus pulsaciones" className="pulso">
        {queda === null ? (
          <>
            <p>Pon dos dedos en la muñeca, por debajo del pulgar, o a un lado del cuello. Sin apretar. Cuando notes los latidos, empieza.</p>
            <button type="button" className="boton boton-principal" onClick={() => setQueda(DURA)}>Contar {DURA} segundos</button>
          </>
        ) : queda > 0 ? (
          <><p>Cuenta cada latido en silencio.</p><p className="cifra pulso-cifra" role="timer">{queda}</p></>
        ) : (
          <>
            <p>¿Cuántos latidos has contado?</p>
            <Contador etiqueta="Latidos" valor={latidos} min={10} max={60} alCambiar={setLatidos} />
            <p className="pulso-cuenta"><span className="cifra">{latidos} × 4 = {latidos * 4}</span> pulsaciones por minuto</p>
            <p>Repítelo dentro de un minuto y compara contigo: si bajan pronto, tu corazón se está recuperando. Cada persona tiene su ritmo, así que no sirve para comparar con otras.</p>
            <button type="button" className="boton boton-suave" onClick={() => setQueda(DURA)}><Icono nombre="repetir" />Volver a contar</button>
          </>
        )}
      </Dialogo>
    </>
  )
}
