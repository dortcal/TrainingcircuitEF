/** Lo que se dice en cada momento de la sesión, en pantalla y en voz alta. */
import { minuscula } from '../../nucleo/formato'
import { ejercicioDe, type Tramo } from './calculo'
import type { Circuito, Estacion } from './tipos'

/** Se trabaja un lado y después el otro: a la mitad del tiempo hay que cambiar. */
export const cambiaDeLado = (s: Estacion) => s.medida === 'tiempo' && !!ejercicioDe(s).dosis.porLado

export interface Rotulo {
  titulo: string
  detalle: string
  voz: string
}
export function rotuloDe(c: Circuito, t: Tramo): Rotulo {
  const rotacion = c.organizacion === 'rotacion'
  const n = c.estaciones.length
  const s = c.estaciones[t.paso]
  const nombre = s ? ejercicioDe(s).nombre : ''
  const ronda = c.rondas > 1 ? `, ronda ${t.ronda + 1} de ${c.rondas}` : ''
  switch (t.tipo) {
    case 'calentamiento': return { titulo: 'Calentamiento', detalle: 'De suave a más rápido', voz: 'Calentamiento. Empiecen suave.' }
    case 'preparacion': return rotacion
      ? { titulo: 'Preparados', detalle: 'Cada grupo, a su estación', voz: 'Preparados. Cada grupo a su estación.' }
      : { titulo: 'Preparados', detalle: `Empezamos con ${minuscula(nombre)}`, voz: `Preparados. Empezamos con ${nombre}.` }
    case 'trabajo': return {
      titulo: t.turno ? (t.turno === 1 ? 'Primer turno' : 'Segundo turno') : 'Trabajo',
      detalle: rotacion ? `Rotación ${t.paso + 1} de ${n}${ronda}` : `Estación ${t.paso + 1} de ${n}${ronda}`,
      voz: '',
    }
    case 'cambio': return { titulo: 'Cambien los papeles', detalle: 'Quien observaba, ahora trabaja', voz: 'Cambio de papeles.' }
    case 'descanso': return rotacion
      ? { titulo: 'Cambien de estación', detalle: 'Cada grupo pasa a la siguiente', voz: 'Cambio de estación.' }
      : { titulo: 'Descanso', detalle: `Después, ${minuscula(nombre)}`, voz: `Descanso. Después, ${nombre}.` }
    case 'ronda': return {
      titulo: 'Descanso entre rondas', detalle: `Después empieza la ronda ${t.ronda + 1} de ${c.rondas}`,
      voz: `Fin de la ronda ${t.ronda}. Descansen y beban agua.`,
    }
    case 'calma': return { titulo: 'Vuelta a la calma', detalle: 'Respirar, caminar y estirar', voz: 'Vuelta a la calma. Caminen despacio y respiren.' }
  }
}
