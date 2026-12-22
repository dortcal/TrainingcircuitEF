/** El circuito de un vistazo: organización, tiempos a escala, plano para montarlo, material y qué se trabaja. */
import { CAP } from '../dominio/capacidades'
import { bloquesDe, cargaMuscular, ejercicioDe, exigencia, materialTotal, repartoCapacidades, tiempos } from '../dominio/circuitos/calculo'
import { FORMATO } from '../dominio/circuitos/formatos'
import { lineasDePista, plano } from '../dominio/circuitos/pista'
import { INTENSIDAD, materialTexto, medidaTexto, personasDe, TECNICA } from '../dominio/circuitos/textos'
import type { Circuito } from '../dominio/circuitos/tipos'
import { ETAPA } from '../dominio/etapas'
import { MAT } from '../dominio/materiales'
import { MUS } from '../dominio/musculos'
import { duracion, lista, mayuscula, minuscula, minutos, plural, porcentaje } from '../nucleo/formato'
import type { Seccion } from './documento'
import type { Foto } from './fotos'
import { CAL, CLARO, type Hoja, mezcla, PISTA, SUAVE, TINTA } from './hoja'

const X = 14
const W = 182
const ALTO_MAPA = 56
const RAYA = '#cdd7ea'
const titulo = (h: Hoja, t: string, x = X, y = h.y) => h.texto(t, x, y, { fuente: 'titulo', cuerpo: 12.5 }) + 3

function datos(h: Hoja, c: Circuito, x: number, y: number, w: number) {
  const t = tiempos(c)
  const n = exigencia(c)
  const filas: [string, string][] = [
    ['Etapa', ETAPA[c.etapa].nombre],
    ['Participantes', plural(c.participantes, 'persona')],
    ['Duración total', minutos(t.total)],
    ['Calentamiento', c.calentamiento ? `${c.calentamiento} min` : 'Aparte'],
    [c.rondas > 1 ? `Circuito, ${c.rondas} rondas` : 'Circuito', duracion(t.practica)],
    ...(c.rondas > 1 ? [['Entre rondas', duracion(c.descansoRonda)] as [string, string]] : []),
    ['Vuelta a la calma', c.calma ? `${c.calma} min` : 'Aparte'],
    ['Intensidad', mayuscula(INTENSIDAD[n.esfuerzo])],
    ['Técnica', mayuscula(TECNICA[n.tecnica])],
  ]
  for (const [a, b] of filas) {
    h.texto(a, x, y, { cuerpo: 9.5, color: SUAVE })
    h.texto(b, x + w, y, { fuente: 'negrita', cuerpo: 9.5, alinea: 'right' })
    y += 5.5
    h.caja(x, y - 0.7, w, 0.15, RAYA)
  }
  return y
}

function cinta(h: Hoja, c: Circuito, y: number) {
  const bloques = bloquesDe(c)
  const total = bloques.reduce((s, b) => s + b.segundos, 0)
  const hueco = 1.2
  const k = (W - hueco * (bloques.length - 1)) / total
  let x = X
  for (const b of bloques) {
    const x0 = x
    for (const t of b.tramos) {
      const w = t.segundos * k
      h.caja(x, y, Math.max(0.2, w - (t.tipo === 'trabajo' ? 0.25 : 0)), 7, t.tipo === 'trabajo' ? CAP[ejercicioDe(c.estaciones[t.paso]).capacidad].tinta : t.tipo === 'calentamiento' || t.tipo === 'calma' ? '#b8c5de' : CLARO)
      x += w
    }
    const rotulo = `${b.nombre}: ${duracion(b.segundos)}`
    if (b.nombre) {
      const largo = h.anchoDe(rotulo, { cuerpo: 8 }) <= x - x0 + 1
      if (largo || h.anchoDe(b.nombre, { cuerpo: 8 }) <= x - x0 + 1) h.texto(largo ? rotulo : b.nombre, x0, y + 8.4, { cuerpo: 8, color: SUAVE })
    }
    x += hueco
  }
  return y + 13
}

/** Una fila por estación, para llevar en la mano. */
function tabla(h: Hoja, c: Circuito) {
  const col = { nombre: X + 9, dosis: X + 73, pausa: X + 111, gente: X + 131, mat: X + 151 }
  for (const [t, x] of [['Ejercicio', col.nombre], ['Trabajo', col.dosis], ['Descanso', col.pausa], ['Quiénes', col.gente], ['Material', col.mat]] as const) h.texto(t, x, h.y, { cuerpo: 8, color: SUAVE })
  h.y += 5
  c.estaciones.forEach((s, i) => {
    const e = ejercicioDe(s)
    const celdas: { t: string; x: number; ancho: number; fuente?: 'negrita' }[] = [
      { t: e.nombre, x: col.nombre, ancho: 62, fuente: 'negrita' },
      { t: medidaTexto(s), x: col.dosis, ancho: 36 },
      { t: `${s.descanso} s`, x: col.pausa, ancho: 18 },
      { t: personasDe(s), x: col.gente, ancho: 18 },
      { t: lista(materialTexto(c, s)) || 'Ninguno', x: col.mat, ancho: X + W - col.mat },
    ]
    const alto = Math.max(...celdas.map(({ t, ...o }) => h.lineas(t, { cuerpo: 8.8, ...o }).length)) * 3.95 + 3
    h.reserva(alto)
    h.caja(X, h.y, W, 0.15, RAYA)
    h.caja(X, h.y + 1.1, 6, 4.8, CAP[e.capacidad].tinta, 1)
    h.texto(String(i + 1), X + 3, h.y + 1.8, { fuente: 'titulo', cuerpo: 8.5, color: '#ffffff', alinea: 'center' })
    for (const { t, x, ...o } of celdas) h.texto(t, x, h.y + 1.6, { cuerpo: 8.8, inter: 1.27, ...o })
    h.y += alto
  })
}

const MARCO_PLANO = 5
const altoPlano = (c: Circuito) => ((W - 2 * MARCO_PLANO) * c.pista.ancho) / c.pista.largo + 2 * MARCO_PLANO

function pista(h: Hoja, c: Circuito, y: number, alto: number) {
  const { largo: L, ancho: A } = c.pista
  const k = Math.min((W - 2 * MARCO_PLANO) / L, (alto - 2 * MARCO_PLANO) / A)
  h.caja(X, y, W, alto, PISTA, 3)
  const px = (v: number) => X + W / 2 + (v - L / 2) * k
  const py = (v: number) => y + alto / 2 + (v - A / 2) * k
  for (const l of lineasDePista(c.pista)) h.quebrada(l.map(([a, b]) => [px(a), py(b)]), mezcla(PISTA, CAL, 0.55), 0.45)
  plano(c).forEach(({ s, p, r }, i) => {
    const color = CAP[ejercicioDe(s).capacidad].pintura
    h.marco(px(r.x), py(r.y), r.w * k, r.h * k, color, 0.6, mezcla(PISTA, color, 0.34), Math.min(1.4, (Math.min(r.w, r.h) * k) / 4))
    h.circulo(px(p.x), py(p.y), 3.5, { relleno: color })
    h.texto(String(i + 1), px(p.x), py(p.y) - 2.15, { fuente: 'titulo', cuerpo: 11, color: TINTA, alinea: 'center' })
  })
  return y + alto
}

/** Material a la izquierda y reparto del trabajo a la derecha. Devuelve dónde termina la más larga. */
function trabajo(h: Hoja, c: Circuito, mapas: Foto[]) {
  let a = titulo(h, 'Material')
  const material = materialTotal(c)
  if (!material.length) a = h.texto('No hace falta material.', X, a, { cuerpo: 10 })
  for (const m of material) {
    const donde = m.estaciones.map((id) => c.estaciones.findIndex((s) => s.id === id) + 1).filter((n) => n > 0)
    h.marco(X, a + 0.2, 3.6, 3.6, SUAVE, 0.3, '#ffffff', 0.6)
    h.texto(`${m.n} ${(m.n === 1 ? MAT[m.id].nombre : MAT[m.id].plural).toLowerCase()}${m.opcional ? ' (opcional)' : ''}`, X + 6, a, { fuente: 'negrita', cuerpo: 10 })
    h.texto(`${donde.length === 1 ? 'Estación' : 'Estaciones'} ${lista(donde.map(String))}`, X + 88, a + 0.2, { cuerpo: 9, color: SUAVE, alinea: 'right' })
    a += 5.8
  }

  const col = X + 100
  let b = titulo(h, 'Qué se trabaja', col)
  const partes = repartoCapacidades(c).filter((p) => p.parte > 0.02)
  let x = col
  for (const p of partes) {
    h.caja(x, b, 82 * p.parte - 0.5, 6, CAP[p.id].tinta)
    x += 82 * p.parte
  }
  b += 8.5
  partes.forEach((p, i) => {
    const [cx, cy] = [col + (i % 2) * 42, b + Math.floor(i / 2) * 5]
    h.caja(cx, cy + 0.6, 2.6, 2.6, CAP[p.id].tinta)
    h.texto(`${CAP[p.id].nombre} ${porcentaje(p.parte)}`, cx + 4.2, cy, { cuerpo: 9 })
  })
  b += Math.ceil(partes.length / 2) * 5 + 2
  mapas.forEach((f, i) => h.foto(f, col + i * 41, b, 40, ALTO_MAPA))
  if (mapas.length) b += ALTO_MAPA + 1
  const grupos = cargaMuscular(c).filter((m) => m.carga >= 0.3 && m.principal.length).slice(0, 6).map((m) => minuscula(MUS[m.id].nombre))
  b = h.texto(`Trabajan sobre todo ${grupos.length ? lista(grupos) : 'varios grupos a la vez'}. Ningún músculo trabaja solo.`, col, b, { cuerpo: 9, ancho: 82, inter: 1.3 })
  return Math.max(a, b)
}

export const resumen: Seccion = {
  id: 'resumen',
  pasos: () => 2,
  async dibuja(h, { c, fotos, hecho }) {
    h.pagina()
    const f = FORMATO[c.formato]
    const izq = 104
    h.y = titulo(h, 'Cómo se organiza')
    let a = h.texto(`${f.nombre}. ${f.como}`, X, h.y, { cuerpo: 10.5, ancho: izq }) + 3
    for (const [nombre, texto] of [['Instrucciones para la clase', c.instrucciones], ['Observaciones', c.observaciones]]) {
      if (!texto.trim()) continue
      a = h.texto(nombre, X, a, { fuente: 'negrita', cuerpo: 10.5 }) + 0.6
      a = h.texto(texto, X, a, { cuerpo: 10, ancho: izq }) + 3
    }
    h.y = Math.max(a, datos(h, c, X + izq + 12, h.y, W - izq - 12)) + 5
    h.y = cinta(h, c, titulo(h, 'La sesión, a escala')) + 4
    h.y = titulo(h, 'Estaciones') - 1
    tabla(h, c)

    // El plano aprovecha lo que quede de página si no se empequeñece demasiado.
    h.y += 7
    const entero = altoPlano(c)
    if (h.queda - 16 < entero * 0.68) h.pagina()
    h.y = pista(h, c, titulo(h, 'Dónde va cada estación'), Math.min(entero, h.queda - 16)) + 2
    h.y = h.texto(`Pista de ${c.pista.largo} por ${c.pista.ancho} metros. Cada recuadro es el espacio libre que necesita la estación.`, X, h.y, { cuerpo: 8.5, color: SUAVE }) + 6

    const mapas: Foto[] = []
    for (const az of [0, 180]) {
      if (fotos) mapas.push(await fotos.carga(c, az, 400, (400 * ALTO_MAPA) / 40, '#ffffff'))
      hecho()
    }
    h.seco = true
    const alto = trabajo(h, c, mapas) - h.y
    h.seco = false
    h.reserva(alto)
    h.y = trabajo(h, c, mapas) + 8
  },
}
