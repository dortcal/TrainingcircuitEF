/** Para defender el circuito ante la clase: decisiones ya razonadas y preguntas con sitio para escribir. */
import { analiza, preguntasDefensa } from '../dominio/circuitos/analisis'
import { NOMBRE } from '../marca'
import type { Seccion } from './documento'
import { SUAVE } from './hoja'

const X = 14
const W = 182
/** Alto reservado al final de la página para los créditos. */
const CREDITOS = 18

export const cierre: Seccion = {
  id: 'cierre',
  pasos: () => 0,
  dibuja(h, { c }) {
    h.pagina()
    const razones = analiza(c).filter((o) => c.razones[o.id]?.trim())
    if (razones.length) {
      h.y = h.texto('Decisiones que defendemos', X, h.y, { fuente: 'titulo', cuerpo: 14 }) + 3
      for (const o of razones) {
        h.reserva(20 + CREDITOS)
        h.y = h.texto(o.titulo, X, h.y, { fuente: 'negrita', cuerpo: 10.5, ancho: W }) + 0.6
        h.y = h.texto(c.razones[o.id], X, h.y, { cuerpo: 10.5, ancho: W }) + 4
      }
      h.y += 5
    }
    h.reserva(60 + CREDITOS)
    h.y = h.texto('Preparen la presentación', X, h.y, { fuente: 'titulo', cuerpo: 14 }) + 1.5
    h.y = h.texto('Contesten con sus palabras. No hay una única respuesta buena: lo importante es que puedan explicarla.', X, h.y, { cuerpo: 10, color: SUAVE, ancho: W }) + 5
    for (const p of preguntasDefensa(c)) {
      h.reserva(28 + CREDITOS)
      h.y = h.texto(p, X, h.y, { fuente: 'negrita', cuerpo: 10.5, ancho: W }) + 8
      for (let i = 0; i < 2; i++) h.caja(X, h.y + i * 8.5, W, 0.2, '#9fb0d2')
      h.y += 15.5
    }
    h.texto(`Hecho con ${NOMBRE}. Es material educativo para grupos, no un plan de entrenamiento individual. Figuras: MakeHuman (CC0). Músculos: a partir de BodyParts3D, © The Database Center for Life Science, CC Attribution 4.0 International (creativecommons.org/licenses/by/4.0), con modificaciones.`, X, h.H - 30, { cuerpo: 7.5, color: SUAVE, ancho: W, inter: 1.35 })
  },
}
