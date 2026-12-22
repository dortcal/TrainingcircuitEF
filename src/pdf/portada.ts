/** Portada: la misma pista azul de la aplicación, con las figuras de las estaciones de pie sobre la línea. */
import { CAP } from '../dominio/capacidades'
import { ejercicioDe, repartoCapacidades, tiempos } from '../dominio/circuitos/calculo'
import { medidaDe, nombreDe } from '../dominio/circuitos/textos'
import type { Circuito } from '../dominio/circuitos/tipos'
import { ETAPA } from '../dominio/etapas'
import { fecha, minutos } from '../nucleo/formato'
import { LEMA, NOMBRE } from '../marca'
import type { Seccion } from './documento'
import { cartel, SUELO_CARTEL } from './fotos'
import { CAL, type Hoja, mezcla, PISTA } from './hoja'

const FIGURAS = 4
/** Las cuatro cifras que resumen un circuito. */
export function cifras(c: Circuito): [string, string][] {
  const t = tiempos(c)
  const trabajos = [...new Set(c.estaciones.map((s) => medidaDe(s).cifra))]
  const pausas = [...new Set(c.estaciones.map((s) => s.descanso))]
  return [
    ['Sesión completa', minutos(t.total)],
    [c.rondas > 1 ? 'Estaciones y rondas' : 'Estaciones', `${c.estaciones.length}${c.rondas > 1 ? ` × ${c.rondas}` : ''}`],
    ['Trabajo', trabajos.length === 1 ? trabajos[0] : 'Variado'],
    ['Recuperación', pausas.length === 1 ? `${pausas[0]} s` : `${Math.min(...pausas)}–${Math.max(...pausas)} s`],
  ]
}

/** Elige figuras repartidas por el circuito y, si se puede, de capacidades distintas. */
function elegidas(c: Circuito): number[] {
  const n = c.estaciones.length
  if (n <= FIGURAS) return c.estaciones.map((_, i) => i)
  const r: number[] = []
  const vistas = new Set<string>()
  for (let i = 0; i < n && r.length < FIGURAS; i++) {
    const { capacidad } = ejercicioDe(c.estaciones[i])
    if (!vistas.has(capacidad)) vistas.add(capacidad), r.push(i)
  }
  for (let k = 0; r.length < FIGURAS; k++) {
    const i = Math.floor(((k + 0.5) * n) / FIGURAS) % n
    const libre = [i, ...c.estaciones.keys()].find((x) => !r.includes(x))!
    r.push(libre)
  }
  return r.sort((a, b) => a - b)
}

function arcoPista(h: Hoja) {
  const color = mezcla(PISTA, CAL, 0.42)
  const [cx, cy] = [h.W + 6, -4]
  for (const r of [74, 118]) {
    const p: [number, number][] = []
    for (let g = 88; g <= 182; g += 2) p.push([cx + r * Math.cos((g * Math.PI) / 180), cy + r * Math.sin((g * Math.PI) / 180)])
    h.quebrada(p, r === 118 ? mezcla(PISTA, CAL, 0.16) : color, 1.6)
  }
}

export const portada: Seccion = {
  id: 'portada',
  pasos: (c) => Math.min(FIGURAS, c.estaciones.length),
  async dibuja(h, { c, hecho }) {
    const suave = mezcla(PISTA, CAL, 0.78)
    h.caja(0, 0, h.W, h.H, PISTA)
    arcoPista(h)
    h.marca(17, 17, 13, CAL)
    h.texto(NOMBRE, 33, 18.6, { fuente: 'titulo', cuerpo: 13, color: CAL })
    h.texto(LEMA, 33, 24.6, { cuerpo: 9, color: suave })

    const nombre = nombreDe(c)
    const cuerpo = h.ajustado(nombre, { fuente: 'titulo', ancho: 172 }, 50, 22, 3)
    let y = 62
    if (c.equipo.trim()) y = h.texto(c.equipo, 18, y, { fuente: 'negrita', cuerpo: 13, color: CAL, ancho: 170 }) + 2.5
    else {
      // Sin nombre de equipo queda la línea para escribirlo a mano.
      h.texto('Equipo', 18, y + 0.6, { cuerpo: 11, color: suave })
      h.caja(33, y + 4.6, 80, 0.25, suave)
      y += 11
    }
    y = h.texto(nombre, 18, y, { fuente: 'titulo', cuerpo, color: CAL, ancho: 172, inter: 1.02 }) + 4
    if (c.objetivo.trim()) h.texto(c.objetivo, 18, y, { cuerpo: h.ajustado(c.objetivo, { ancho: 150 }, 13, 9, 5), color: suave, ancho: 150, inter: 1.38 })

    const suelo = 216
    const l = elegidas(c)
    const ancho = 174 / l.length
    // Las imágenes invaden un poco a las vecinas: como no tienen fondo, no se tapan. Quedan algo por detrás
    // de la línea para que las colchonetas no pisen los números.
    const lado = 66
    for (const [k, i] of l.entries()) {
      h.foto(await cartel(ejercicioDe(c.estaciones[i]).id), 18 + ancho * (k + 0.5) - lado / 2, suelo - 4.5 - lado * (1 - SUELO_CARTEL), lado, lado)
      hecho()
    }
    for (const [k, i] of l.entries()) {
      const { capacidad, nombre: ejercicio } = ejercicioDe(c.estaciones[i])
      const x = 18 + ancho * k
      h.caja(x, suelo, ancho - 1.4, 1.7, CAP[capacidad].pintura)
      h.texto(String(i + 1), x, suelo + 4.8, { fuente: 'titulo', cuerpo: 15, color: CAL })
      const n = h.anchoDe(String(i + 1), { fuente: 'titulo', cuerpo: 15 }) + 2
      h.texto(ejercicio, x + n, suelo + 5.4, { cuerpo: 9, color: suave, ancho: ancho - n - 3, inter: 1.22 })
    }

    const datos = cifras(c)
    const t = Math.min(...datos.map(([, valor]) => h.ajustado(valor, { fuente: 'titulo', ancho: 36 }, 24, 13, 1)))
    datos.forEach(([rotulo, valor], i) => {
      const x = 18 + 44.5 * i
      h.texto(valor, x, 240 + (24 - t) * 0.3, { fuente: 'titulo', cuerpo: t, color: CAL })
      h.texto(rotulo, x, 250.5, { cuerpo: 9, color: suave })
    })

    let x = 18
    for (const p of repartoCapacidades(c).filter((q) => q.principales.length)) {
      const nom = CAP[p.id].nombre
      const w = h.anchoDe(nom, { fuente: 'negrita', cuerpo: 10.5 })
      if (x + w + 5 > 192) break
      h.caja(x, 267.2, 3.4, 3.4, CAP[p.id].pintura)
      h.texto(nom, x + 5, 267, { fuente: 'negrita', cuerpo: 10.5, color: CAL })
      x += w + 11
    }
    h.texto(ETAPA[c.etapa].nombre, 18, 278, { cuerpo: 9, color: suave })
    h.texto(fecha(c.modificado), 192, 278, { cuerpo: 9, color: suave, alinea: 'right' })
  },
}
