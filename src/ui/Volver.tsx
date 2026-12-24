/** Botón para volver a la pantalla anterior sin usar el retroceso del navegador. */
import { anterior, useRuta, vuelve } from '../nucleo/ruta'
import { BotonIcono } from './controles'
import { Icono } from './iconos'

const ADONDE: Record<string, string> = {
  '': 'al inicio', biblioteca: 'a la biblioteca', ejercicio: 'al ejercicio anterior', capacidades: 'a las capacidades', anatomia: 'a la anatomía',
  ejemplos: 'a los ejemplos', circuitos: 'a mis circuitos', compartir: 'al circuito compartido', acerca: 'a la página para docentes',
  laboratorio: 'al laboratorio', sesion: 'a la sesión', docente: 'a la zona docente',
}

export function Volver({ soloIcono }: { soloIcono?: boolean }) {
  const pagina = anterior(useRuta()).replace(/^#\/?/, '').split(/[/?]/)[0]
  const texto = `Volver ${ADONDE[pagina] ?? 'atrás'}`
  if (soloIcono) return <BotonIcono icono="atras" texto={texto} onClick={vuelve} />
  return <button type="button" className="boton boton-suave boton-pequeno volver" aria-label={texto} title={texto} onClick={vuelve}><Icono nombre="atras" tamano={22} />Volver</button>
}
