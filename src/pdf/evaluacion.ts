/**
 * Sitio reservado para autoevaluación, coevaluación y evaluación docente. Se imprimirá sola en cuanto haya
 * rúbricas registradas en `dominio/evaluacion`; mientras no las haya, no ocupa ninguna página.
 */
import { rubricasPara } from '../dominio/evaluacion/tipos'
import type { Seccion } from './documento'
import { CLARO } from './hoja'

export const evaluacion: Seccion = {
  id: 'evaluacion',
  pasos: () => 0,
  procede: (c) => rubricasPara(c.etapa).length > 0,
  dibuja(h, { c }) {
    h.pagina()
    for (const r of rubricasPara(c.etapa)) {
      h.y = h.texto(r.titulo, 14, h.y, { fuente: 'titulo', cuerpo: 18, ancho: 182, inter: 1.1 }) + 5
      for (const x of r.criterios) {
        const w = 182 / (x.niveles.length + 1)
        const alto = 11 + 4.2 * Math.max(h.lineas(x.aspecto, { cuerpo: 9.5, ancho: w - 4 }).length, ...x.niveles.map((n) => h.lineas(n.descripcion, { cuerpo: 8.5, ancho: w - 4 }).length))
        h.reserva(alto)
        h.caja(14, h.y, 182, 0.4, CLARO)
        h.texto(x.aspecto, 14, h.y + 3, { fuente: 'negrita', cuerpo: 9.5, ancho: w - 4 })
        x.niveles.forEach((n, i) => {
          h.texto(n.nombre, 14 + w * (i + 1), h.y + 3, { fuente: 'negrita', cuerpo: 8.5 })
          h.texto(n.descripcion, 14 + w * (i + 1), h.y + 7.5, { cuerpo: 8.5, ancho: w - 4 })
        })
        h.y += alto
      }
      h.y += 8
    }
  },
}
