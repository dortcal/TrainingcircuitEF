/** Un cartel apaisado por estación, para colgarlo en la pista y leerlo a unos metros. */
import { CAP } from '../dominio/capacidades'
import { ejercicioDe } from '../dominio/circuitos/calculo'
import { materialTexto, medidaDe, nombreDe, personasDe, retoDe } from '../dominio/circuitos/textos'
import { lista } from '../nucleo/formato'
import type { Seccion } from './documento'
import { cartel, instantes } from './fotos'
import { CAL, mezcla, PISTA, SUAVE, TINTA } from './hoja'

const IZQ = 152

export const carteles: Seccion = {
  id: 'carteles',
  pasos: (c) => c.estaciones.length,
  async dibuja(h, { c, fotos, hecho }) {
    for (const [i, s] of c.estaciones.entries()) {
      if (i) h.pagina()
      const e = ejercicioDe(s)
      const cap = CAP[e.capacidad]
      const m = medidaDe(s)
      const reto = retoDe(c, s)
      h.caja(0, 0, IZQ, h.H, PISTA)

      // Figura grande y, debajo, las fases del movimiento.
      const l = instantes(e.id)
      const alto = 118
      if (fotos) h.foto(await fotos.movimiento(e.id, l.at(-1)!.t, 1100, Math.round((1100 * alto) / (IZQ - 6)), PISTA, 0, 1.08, true), 3, 32, IZQ - 6, alto)
      else h.foto(await cartel(e.id), 13, 34, IZQ - 26, IZQ - 26)
      h.texto(String(i + 1), 13, 11, { fuente: 'titulo', cuerpo: 84, color: cap.pintura, inter: 1 })
      const w = (IZQ - 26 - 4 * (l.length - 1)) / Math.max(2, l.length)
      const fondo = mezcla(PISTA, CAL, 0.12)
      if (fotos) for (const [k, f] of l.entries()) {
        const lx = 13 + k * (w + 4)
        h.foto(await fotos.movimiento(e.id, f.t, 460, Math.round((460 * 36) / w), fondo, 0), lx, 156, w, 36)
        h.texto(f.nombre, lx, 194, { cuerpo: 10, color: CAL, ancho: l[k + 1]?.nombre === '' ? w * 2 : w })
      }

      const x = IZQ + 12
      const ancho = h.W - x - 13
      let y = h.texto(e.nombre, x, 15, { fuente: 'titulo', cuerpo: h.ajustado(e.nombre, { fuente: 'titulo', ancho }, 30, 18, 2), ancho, inter: 1.05 }) + 2
      h.caja(x, y + 0.9, 3.6, 3.6, cap.tinta)
      y = h.texto(cap.nombre, x + 5.6, y, { fuente: 'negrita', cuerpo: 13 }) + 6

      const datos: [string, string][] = [[m.cifra, s.medida === 'tiempo' ? 'de trabajo' : m.nota], [`${s.descanso} s`, 'de descanso']]
      datos.forEach(([cifra, nota], k) => {
        h.texto(cifra, x + k * 58, y, { fuente: 'titulo', cuerpo: 34 })
        h.texto(nota, x + k * 58, y + 13.6, { cuerpo: 12, color: SUAVE })
      })
      y += 24
      if (s.medida === 'tiempo' && m.nota) y = h.texto(`Se trabaja ${m.nota}.`, x, y, { fuente: 'negrita', cuerpo: 12, ancho }) + 2
      if (reto) y = h.texto(`Reto del equipo: ${reto} repeticiones en total.`, x, y, { fuente: 'negrita', cuerpo: 12, ancho }) + 2

      const cuidado = e.seguridad.join(' ')
      const pie = [personasDe(s), ...materialTexto(c, s)]
      const seguridad = h.lineas(cuidado, { cuerpo: 11, ancho: ancho - 10 }).length * 5.3 + 14
      const abajo = h.H - 22 - seguridad
      // Los pasos que quepan enteros: el cartel recuerda, la ficha completa explica.
      const pasos = [e.inicio, ...e.pasos]
      const cuerpo = [13.5, 12.5, 11.5, 10.5].find((t) => pasos.reduce((n, p) => n + h.lineas(p, { cuerpo: t, ancho: ancho - 8 }).length * t * 0.353 * 1.3 + 2.2, y) < abajo) ?? 10
      for (const [n, p] of pasos.entries()) {
        const mide = h.lineas(p, { cuerpo, ancho: ancho - 8 }).length * cuerpo * 0.353 * 1.3
        if (y + mide > abajo) break
        h.texto(String(n + 1), x, y, { fuente: 'titulo', cuerpo, color: cap.tinta })
        y = h.texto(p, x + 8, y, { cuerpo, ancho: ancho - 8, inter: 1.3 }) + 2.2
      }
      const variantes = [['Más fácil', e.facil[0]], ['Más difícil', e.dificil[0]]].filter(([, t]) => t)
      const mitad = (ancho - 6) / 2
      const altoVariantes = Math.max(...variantes.map(([, t]) => h.lineas(t, { cuerpo: 11, ancho: mitad }).length)) * 5.3 + 7
      if (y + 4 + altoVariantes < abajo) variantes.forEach(([nombre, t], k) => {
        const vx = x + k * (mitad + 6)
        const vy = abajo - altoVariantes - 2
        h.texto(t, vx, h.texto(nombre, vx, vy, { fuente: 'negrita', cuerpo: 11 }) + 0.6, { cuerpo: 11, ancho: mitad, inter: 1.36 })
      })
      h.caja(x - 1, abajo, ancho + 1, seguridad - 4, mezcla('#ffffff', '#ffd21f', 0.32), 3)
      h.texto('Con seguridad', x + 4, abajo + 3, { fuente: 'negrita', cuerpo: 11 })
      h.texto(cuidado, x + 4, abajo + 8.4, { cuerpo: 11, ancho: ancho - 10, inter: 1.36 })
      h.texto(lista(pie), x, h.H - 21, { fuente: 'negrita', cuerpo: 11, ancho })
      h.texto(nombreDe(c), h.W - 13, h.H - 10, { cuerpo: 8.5, color: SUAVE, alinea: 'right' })
      h.marca(x, h.H - 12, 6.5, TINTA)
      hecho()
    }
  },
}
