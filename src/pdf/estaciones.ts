/** Una ficha por estación: fases del movimiento, músculos, cómo se hace, seguridad y variantes. */
import { CAP, SUB } from '../dominio/capacidades'
import { ejercicioDe } from '../dominio/circuitos/calculo'
import { materialTexto, medidaDe, musculosDe, personasDe, retoDe } from '../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../dominio/circuitos/tipos'
import { lista } from '../nucleo/formato'
import type { Seccion } from './documento'
import { cartel, type Foto, instantes } from './fotos'
import { CLARO, type Hoja, mezcla, SUAVE } from './hoja'

const X = 14
const W = 182
const ALTO_FOTO = 43
const HUECO = 4

interface Lamina { foto?: Foto; pie: string }
/** Los fotogramas de una misma fase comparten pie. */
const seguidas = (l: Lamina[], k: number) => l.slice(k + 1).findIndex((x) => x.pie) + 1 || l.length - k

function ficha(h: Hoja, c: Circuito, s: Estacion, i: number, laminas: Lamina[], y: number): number {
  const e = ejercicioDe(s)
  const cap = CAP[e.capacidad]
  const m = medidaDe(s)
  const reto = retoDe(c, s)

  h.caja(X, y, 15, 15, cap.tinta, 2.5)
  h.texto(String(i + 1), X + 7.5, y + 3.7, { fuente: 'titulo', cuerpo: 21, color: '#ffffff', alinea: 'center' })
  const datos: [string, string][] = [[m.cifra, m.nota ? (s.medida === 'tiempo' ? 'de trabajo' : m.nota) : 'de trabajo'], [`${s.descanso} s`, 'de descanso'], [personasDe(s).split('\u00a0')[0], personasDe(s).split('\u00a0')[1]]]
  let x = X + W
  for (const [cifra, nota] of datos.reverse()) {
    const w = Math.max(h.anchoDe(cifra, { fuente: 'titulo', cuerpo: 14 }), h.anchoDe(nota, { cuerpo: 8 }))
    x -= w
    h.texto(cifra, x, y + 2, { fuente: 'titulo', cuerpo: 14 })
    h.texto(nota, x, y + 8.6, { cuerpo: 8, color: SUAVE })
    x -= 6
  }
  const libre = x - X - 19
  const t = h.ajustado(e.nombre, { fuente: 'titulo', ancho: libre }, 16, 11, 1)
  h.texto(e.nombre, X + 19, y + 1.8, { fuente: 'titulo', cuerpo: t, ancho: libre })
  h.texto(`${cap.nombre}: ${lista(e.sub.slice(0, 2).map((x) => SUB[x].nombre.toLowerCase()))}`, X + 19, y + 9, { cuerpo: 9.5, color: SUAVE, ancho: libre })
  y += 19

  // Sin gráficos 3D solo hay una imagen, cuadrada, y el texto va a su lado.
  const sola = laminas.length === 1
  const w = sola ? ALTO_FOTO : (W - HUECO * (laminas.length - 1)) / laminas.length
  let pie = y + ALTO_FOTO
  laminas.forEach((l, k) => {
    const lx = X + k * (w + HUECO)
    if (!l.foto) h.caja(lx, y, w, ALTO_FOTO, CLARO, 2)
    h.foto(l.foto, lx, y, w, ALTO_FOTO)
    const n = seguidas(laminas, k)
    if (l.pie) pie = Math.max(pie, h.texto(l.pie, lx, y + ALTO_FOTO + 1.4, { cuerpo: 8.5, color: SUAVE, ancho: w * n + HUECO * (n - 1), inter: 1.25 }))
  })
  const abajo = pie
  if (!sola) y = pie + 4

  const x0 = sola ? X + ALTO_FOTO + 6 : X
  const izq = sola ? 72 : 104
  const mitad = (izq - 12) / 2
  const der = x0 + izq + (sola ? 6 : 8)
  const anchoDer = X + W - der
  let a = h.texto('Cómo se hace', x0, y, { fuente: 'negrita', cuerpo: 10 }) + 1
  for (const [n, paso] of [e.inicio, ...e.pasos].entries()) {
    h.texto(`${n + 1}`, x0, a, { fuente: 'negrita', cuerpo: 9.5, color: cap.tinta })
    a = h.texto(paso, x0 + 5, a, { cuerpo: 9.5, ancho: izq - 5, inter: 1.3 }) + 0.9
  }
  if (s.medida === 'tiempo' && m.nota) a = h.texto(`Se trabaja ${m.nota}.`, x0 + 5, a, { fuente: 'negrita', cuerpo: 9.5, ancho: izq - 5 }) + 0.9
  if (reto) a = h.texto(`Reto del equipo: sumar ${reto} repeticiones en total.`, x0 + 5, a, { fuente: 'negrita', cuerpo: 9.5, ancho: izq - 5 }) + 0.9
  const variantes = [['Más fácil', e.facil[0]], ['Más difícil', e.dificil[0]]].filter(([, t]) => t)
  a = Math.max(a, ...variantes.map(([nombre, texto], k) => {
    const vx = x0 + 5 + k * (mitad + 5)
    return h.texto(texto, vx, h.texto(nombre, vx, a + 1.6, { fuente: 'negrita', cuerpo: 9 }) + 0.3, { cuerpo: 9, ancho: mitad, inter: 1.27 })
  }))
  if (s.notas.trim()) {
    const alto = h.lineas(s.notas, { cuerpo: 9.5, ancho: izq - 8 }).length * 4.5 + 7.5
    a += 1.5
    h.caja(x0, a + 1, izq, alto, mezcla('#ffffff', '#ffd21f', 0.28), 2)
    h.texto('Nota del equipo', x0 + 4, a + 2.6, { fuente: 'negrita', cuerpo: 8.5 })
    h.texto(s.notas, x0 + 4, a + 6.6, { cuerpo: 9.5, ancho: izq - 8, inter: 1.3 })
    a += alto + 2
  }

  let b = y
  const apartado = (nombre: string, texto: string) => {
    if (!texto) return
    b = h.texto(nombre, der, b, { fuente: 'negrita', cuerpo: 9 }) + 0.3
    b = h.texto(texto, der, b, { cuerpo: 9, ancho: anchoDer, inter: 1.27 }) + 1.6
  }
  apartado('Fíjense en', e.claves.slice(0, 2).join(' '))
  apartado('Seguridad', e.seguridad.join(' '))
  apartado('Material', lista(materialTexto(c, s)))
  return Math.max(a, b, abajo)
}

export const estaciones: Seccion = {
  id: 'estaciones',
  pasos: (c) => c.estaciones.length,
  async dibuja(h, { c, fotos, hecho }) {
    for (const [i, s] of c.estaciones.entries()) {
      const e = ejercicioDe(s)
      const l = instantes(e.id)
      const n = l.length + 1
      const w = Math.round(1020 / n)
      const alto = Math.round((w * ALTO_FOTO * n) / (W - HUECO * (n - 1)))
      const laminas: Lamina[] = fotos ? [] : [{ pie: '', foto: await cartel(e.id, CLARO) }]
      if (fotos) for (const x of l) laminas.push({ pie: x.nombre, foto: await fotos.movimiento(e.id, x.t, w, alto, CLARO) })
      if (fotos) laminas.push({
        pie: `${e.principales.length ? 'Trabajan más' : 'Se estiran'}: ${lista(musculosDe(s, 3)).toLowerCase()}`,
        foto: await fotos.anatomia(e, l.at(-1)!.t, w, alto, CLARO),
      })
      h.seco = true
      const mide = ficha(h, c, s, i, laminas, 0)
      h.seco = false
      h.reserva(mide)
      h.y = ficha(h, c, s, i, laminas, h.y) + 13
      hecho()
    }
  },
}
