/** Los papeles de un examen: el cuadernillo de preguntas, las hojas de respuestas y la plantilla de corrección. */
import { senal } from '../dominio/examenes/figuras'
import { claveDe, cuantasPreguntas, montajeDe } from '../dominio/examenes/examen'
import {
  ALTO, ANCHO, CODIGO, codifica, DIANA, DIANAS, fichaDe, NUMERO, type Punto, TESTIGO, TESTIGOS, trazado,
} from '../dominio/examenes/hoja'
import { type Examen, type FiguraTest, LETRAS, MODELOS } from '../dominio/examenes/tipos'
import { CURSO } from '../dominio/teoria'
import { PROPORCION } from '../dominio/teoria/lamina'
import { AUTORIA, NOMBRE, WEB } from '../marca'
import { fecha } from '../nucleo/formato'
import { cartel, type Foto } from './fotos'
import { Hoja, limpia, PISTA, SUAVE } from './hoja'
import { lamina } from './lamina'
import { qr } from './qr'

const X = 16
const W = 178
const LINEA = '#9fb0d2'
const NEGRO = '#000000'
const FLECHA = '#c4172c'

export const tituloDe = (e: Examen) => e.titulo.trim() || `Examen ${e.codigo}`
const cursoDe = (e: Examen) => (e.curso && CURSO.get(e.curso)?.nombre) || ''
const modeloDe = (e: Examen, m: number) => ((e.claves?.length ?? e.modelos) > 1 ? `Modelo ${MODELOS[m]}` : '')
const parteDe = (opciones: number) => (opciones === 3 ? 'medio acierto' : 'un tercio de acierto')
const propiedades = (h: Hoja, t: string) => h.doc.setProperties({ title: limpia(t), author: AUTORIA, creator: NOMBRE, subject: WEB })

/** Renglón para escribir a mano. */
function renglon(h: Hoja, t: string, x: number, y: number, hasta: number, cuerpo = 10.5) {
  h.texto(t, x, y, { cuerpo, color: SUAVE })
  const x0 = x + h.anchoDe(t, { cuerpo }) + 2
  h.caja(x0, y + cuerpo * 0.4, hasta - x0, 0.25, LINEA)
}

// ---------------------------------------------------------------- preguntas

const ALTO_LAMINA = 50
const ALTO_CARTEL = 38
interface Dibujo { alto: number; ancho: number; pinta: (h: Hoja, x: number, y: number) => void }

async function dibujo(f: FiguraTest | undefined): Promise<Dibujo | null> {
  if (!f) return null
  if (f.tipo === 'ejercicio') {
    const foto = await cartel(f.id, '#ffffff')
    return foto ? { alto: ALTO_CARTEL, ancho: ALTO_CARTEL, pinta: (h, x, y) => h.foto(foto, x, y, ALTO_CARTEL, ALTO_CARTEL) } : null
  }
  const s = senal(f)
  if (!s) return null
  const foto: Foto = await lamina(s.imagen, '#ffffff')
  const ancho = ALTO_LAMINA * PROPORCION
  const margen = 9
  return {
    alto: ALTO_LAMINA, ancho: ancho + margen * 2,
    pinta(h, x, y) {
      h.foto(foto, x + margen, y, ancho, ALTO_LAMINA)
      const { punto, lado } = s.rotulo
      const izq = lado === 'izquierda'
      const [px, py] = [x + margen + punto[0] * ancho, y + punto[1] * ALTO_LAMINA]
      const x0 = izq ? x : x + ancho + margen * 2
      const paso = izq ? 1 : -1
      h.quebrada([[x0, py], [px - paso * 0.6, py]], '#ffffff', 1.5)
      h.quebrada([[x0, py], [px - paso * 0.6, py]], FLECHA, 0.8)
      h.quebrada([[px - paso * 3, py - 1.7], [px, py], [px - paso * 3, py + 1.7]], FLECHA, 0.8)
    },
  }
}

/** El cuadernillo de un modelo. */
export async function creaExamen(e: Examen, modelo: number, avance: (v: number) => void): Promise<Blob> {
  const h = await Hoja.crea()
  const { orden, letras } = montajeDe(e, modelo)
  const grande = e.opciones === 3
  const [P, O] = grande ? [12.5, 12] : [11, 10.5]
  const doble = modeloDe(e, modelo)

  h.caja(X, 14, W, 1.4, PISTA)
  const anchoTitulo = doble ? W - 44 : W
  h.y = h.texto(tituloDe(e), X, 19, { fuente: 'titulo', cuerpo: 18, ancho: anchoTitulo, inter: 1.12 }) + 1
  if (doble) h.texto(doble, X + W, 19.4, { fuente: 'titulo', cuerpo: 15, color: PISTA, alinea: 'right' })
  h.y = h.texto(['Educación Física', cursoDe(e), e.grupo.trim(), e.fecha && fecha(e.fecha)].filter(Boolean).join(' · '), X, h.y, { cuerpo: 10.5, color: SUAVE, ancho: W }) + 5
  renglon(h, 'Nombre', X, h.y, X + 122)
  renglon(h, 'N.º de lista', X + 128, h.y, X + W)
  h.y += 10
  const resta = e.descuento ? ` Cada error resta ${parteDe(e.opciones)}; lo que dejes en blanco no resta.` : ''
  h.y = h.texto(`Solo hay una respuesta correcta en cada pregunta. Márcala en la hoja de respuestas.${resta}`, X, h.y, { fuente: 'negrita', cuerpo: grande ? 11.5 : 10.5, ancho: W }) + 6

  for (const [i, k] of orden.entries()) {
    const p = e.preguntas[k]
    const f = await dibujo(p.figura)
    const opciones = letras[i].map((x) => p.opciones[x])
    const ancho = f ? W - 9 - f.ancho - 8 : W - 9
    const mide = (t: string) => h.anchoDe(t, { cuerpo: O }) + 10
    const largo = Math.max(...opciones.map(mide))
    const columnas = [opciones.length, 2, 1].find((c) => largo <= ancho / c) ?? 1
    const pinta = () => {
      h.texto(`${i + 1}.`, X, h.y, { fuente: 'negrita', cuerpo: P })
      h.y = h.texto(p.texto, X + 9, h.y, { fuente: 'negrita', cuerpo: P, ancho: W - 9, inter: 1.28 }) + 1.8
      const y0 = h.y
      if (f && !h.seco) f.pinta(h, X + 9, y0)
      const x = f ? X + 9 + f.ancho + 8 : X + 9
      if (f) h.y += Math.max(0, (f.alto - opciones.length * 7.5) / 2)
      for (let j = 0; j < opciones.length; j += columnas) {
        let fin = h.y
        opciones.slice(j, j + columnas).forEach((t, c) => {
          const xc = x + (ancho / columnas) * c
          h.texto(`${LETRAS[j + c]})`, xc, h.y, { fuente: 'negrita', cuerpo: O, color: PISTA })
          fin = Math.max(fin, h.texto(t, xc + 6.5, h.y, { cuerpo: O, ancho: ancho / columnas - 7.5, inter: 1.25 }))
        })
        h.y = fin + (f ? 2.6 : 1.3)
      }
      if (f) h.y = Math.max(h.y, y0 + f.alto)
      h.y += grande ? 5.5 : 4.5
    }
    const y = h.y
    h.seco = true
    pinta()
    h.seco = false
    const alto = h.y - y
    h.y = y
    h.reserva(alto - 4)
    pinta()
    avance((i + 1) / orden.length)
  }

  const paginas = h.doc.getNumberOfPages()
  for (let i = 1; i <= paginas; i++) {
    h.doc.setPage(i)
    h.texto([tituloDe(e), doble].filter(Boolean).join(' · ').slice(0, 60), X, h.H - 11, { cuerpo: 8.5, color: SUAVE })
    h.texto(WEB, h.W / 2 + 14, h.H - 11, { fuente: 'negrita', cuerpo: 9.5, color: PISTA, alinea: 'center' })
    h.texto(`${i} de ${paginas}`, X + W, h.H - 11, { cuerpo: 8.5, color: SUAVE, alinea: 'right' })
  }
  propiedades(h, `${tituloDe(e)} ${doble}`)
  return h.doc.output('blob')
}

// ---------------------------------------------------------------- hoja de respuestas

interface Sitio { x: number; y: number; k: number }
interface Marcas { numero?: number; respuestas?: number[]; plantilla?: boolean }

/** Una hoja completa con su esquina superior izquierda en `x, y`, a escala `k` sobre media hoja A4. */
function hojaDeRespuestas(h: Hoja, e: Examen, modelo: number, { x: ox, y: oy, k }: Sitio, m: Marcas = {}) {
  const T = ([x, y]: Punto): Punto => [ox + x * k, oy + y * k]
  const escribe = (t: string, x: number, y: number, cuerpo: number, o: Parameters<Hoja['texto']>[3] = {}) =>
    (h.texto(t, ...T([x, y]), { ...o, cuerpo: cuerpo * k, ancho: o.ancho && o.ancho * k }) - oy) / k
  const burbuja = (p: Punto, radio: number, letra: string, llena: boolean) => {
    const [x, y] = T(p)
    h.circulo(x, y, radio * k, llena ? { relleno: NEGRO, borde: NEGRO, grosor: 0.25 * k } : { borde: '#5a6a9a', grosor: 0.25 * k })
    const cuerpo = radio * 3.3
    if (!llena) escribe(letra, p[0], p[1] - cuerpo * 0.176, cuerpo, { color: '#9dabcb', alinea: 'center' })
  }

  for (const d of DIANAS) {
    const [x, y] = T(d)
    h.circulo(x, y, DIANA.radio * k, { relleno: NEGRO })
    h.circulo(x, y, DIANA.hueco * k, { relleno: '#ffffff' })
    h.circulo(x, y, DIANA.punto * k, { relleno: NEGRO })
  }
  for (const [x, y] of TESTIGOS) h.caja(...T([x - TESTIGO / 2, y - TESTIGO / 2]), TESTIGO * k, TESTIGO * k, NEGRO)
  codifica(fichaDe(e, modelo, m.plantilla)).forEach((b, i) => {
    if (b) h.caja(...T([CODIGO.x + CODIGO.ancho * i, CODIGO.y]), CODIGO.ancho * k + 0.02, CODIGO.alto * k, NEGRO)
  })

  const doble = modeloDe(e, modelo)
  const cabecera = m.plantilla ? 'Plantilla de corrección' : tituloDe(e)
  escribe(cabecera, 21, 9, 12, { fuente: 'titulo', ancho: doble ? 78 : 104, inter: 1.1 })
  if (doble) escribe(doble, 127, 9.2, 11.5, { fuente: 'titulo', color: PISTA, alinea: 'right' })
  if (m.plantilla) {
    escribe(tituloDe(e), 21, 20.5, 10.5, { fuente: 'negrita', ancho: 106, inter: 1.15 })
    escribe('Solo para la persona que corrige. Apunta aquí con la cámara de la zona docente para que otro dispositivo aprenda las respuestas.', 21, 31, 8.5, { color: SUAVE, ancho: 106, inter: 1.3 })
  } else {
    const linea = (t: string, x: number, y: number, hasta: number) => {
      escribe(t, x, y, 9, { color: SUAVE })
      const x0 = x + h.anchoDe(t, { cuerpo: 9 }) + 1.8
      h.caja(...T([x0, y + 3.6]), (hasta - x0) * k, 0.22 * k, LINEA)
    }
    linea('Nombre', 21, 23.5, 127)
    linea('Grupo', 21, 32.5, 70)
    linea('Fecha', 75, 32.5, 127)
    escribe('Rellena el círculo entero con lápiz o bolígrafo oscuro. Si cambias de idea, borra bien.', 21, 41.6, 8, { color: SUAVE, ancho: 108 })
  }

  if (!m.plantilla) {
    escribe('N.º de lista', 21, 49.2, 9, { fuente: 'negrita', ancho: 11, inter: 1.15 })
    escribe('decenas', 45.5, 51.1, 7.4, { color: SUAVE, alinea: 'right' })
    escribe('unidades', 45.5, 58.6, 7.4, { color: SUAVE, alinea: 'right' })
    NUMERO.decenas.forEach((p, i) => burbuja(p, NUMERO.radio, String(i), m.numero !== undefined && Math.floor(m.numero / 10) === i))
    NUMERO.unidades.forEach((p, i) => burbuja(p, NUMERO.radio, String(i), m.numero !== undefined && m.numero % 10 === i))
    if (m.numero) escribe(String(m.numero), 21, 57.4, 14, { fuente: 'titulo' })
  }
  h.caja(...T([21, 67]), 106 * k, 0.3 * k, LINEA)

  const n = cuantasPreguntas(e)
  const t = trazado(n, e.opciones)
  const cuerpo = Math.min(12, t.radio * 3.9)
  t.burbujas.forEach((fila, i) => {
    escribe(String(i + 1), t.rotulos[i][0], t.rotulos[i][1] - cuerpo * 0.176, cuerpo, { fuente: 'negrita', alinea: 'right' })
    fila.forEach((p, j) => burbuja(p, t.radio, LETRAS[j], m.respuestas?.[i] === j))
  })
  escribe([WEB, `examen ${e.codigo}`].join(' · '), ANCHO / 2, 201.6, 7, { color: SUAVE, alinea: 'center' })
}

export interface OpcionesHojas {
  /** Dos por página, para cortar, o una a tamaño grande. */
  tamano: 'media' | 'entera'
  /** Hojas ya numeradas de 1 a este número. Con 0, una de cada modelo para fotocopiar. */
  numeradas: number
}
/** A cada número de lista le toca un modelo: impares A y pares B, para que quienes se sientan juntos no coincidan. */
export const modeloDeNumero = (e: Examen, numero: number) => (e.modelos === 2 ? (numero + 1) % 2 : 0)

export async function creaHojas(e: Examen, { tamano, numeradas }: OpcionesHojas): Promise<Blob> {
  const media = tamano === 'media'
  const h = await Hoja.crea(media ? 'landscape' : 'portrait')
  const l: { modelo: number; numero?: number }[] = numeradas
    ? [...Array(numeradas).keys()].map((i) => ({ numero: i + 1, modelo: modeloDeNumero(e, i + 1) }))
    : [...Array(e.modelos).keys()].flatMap((modelo) => Array.from({ length: media ? 2 : 1 }, () => ({ modelo })))
  const k = h.W / ANCHO
  l.forEach(({ modelo, numero }, i) => {
    if (i && (!media || i % 2 === 0)) h.pagina()
    if (media) {
      hojaDeRespuestas(h, e, modelo, { x: i % 2 ? h.W / 2 + 0.25 : 0.25, y: 0, k: 1 }, { numero })
      if (i % 2 === 0) for (let y = 3; y < h.H; y += 6) h.caja(h.W / 2 - 0.1, y, 0.2, 3, LINEA)
    } else hojaDeRespuestas(h, e, modelo, { x: 0, y: (h.H - ALTO * k) / 2, k }, { numero })
  })
  propiedades(h, `Hojas de respuestas de ${tituloDe(e)}`)
  return h.doc.output('blob')
}

// ---------------------------------------------------------------- plantilla

/** Una página por modelo: a la izquierda, la hoja con las respuestas marcadas; a la derecha, la lista y el código QR. */
export async function creaPlantilla(e: Examen, enlace: string | null): Promise<Blob> {
  const h = await Hoja.crea('landscape')
  const modelos = [0, 1].filter((m) => claveDe(e, m))
  modelos.forEach((m, i) => {
    if (i) h.pagina()
    const clave = claveDe(e, m)!
    hojaDeRespuestas(h, e, m, { x: 0.25, y: 0, k: 1 }, { respuestas: clave, plantilla: true })
    h.caja(h.W / 2 - 0.1, 8, 0.2, h.H - 16, LINEA)

    const x = h.W / 2 + 9
    const w = h.W / 2 - 21
    h.y = h.texto(['Respuestas', modeloDe(e, m)].filter(Boolean).join(' · '), x, 12, { fuente: 'titulo', cuerpo: 15 }) + 0.5
    h.y = h.texto([tituloDe(e), cursoDe(e), e.grupo.trim()].filter(Boolean).join(' · '), x, h.y, { cuerpo: 9.5, color: SUAVE, ancho: w }) + 3
    const montaje = e.claves ? null : montajeDe(e, m)
    const filas = clave.length > 24 ? Math.ceil(clave.length / 2) : clave.length
    const columnas = Math.ceil(clave.length / filas)
    const ancho = w / columnas
    const alto = Math.min(7.4, (146 - h.y) / filas)
    const y0 = h.y
    clave.forEach((c, j) => {
      const [cx, cy] = [x + ancho * Math.floor(j / filas), y0 + alto * (j % filas)]
      h.texto(`${j + 1}`, cx + 5, cy, { fuente: 'negrita', cuerpo: 9, color: SUAVE, alinea: 'right' })
      h.texto(LETRAS[c], cx + 7.5, cy - 0.2, { fuente: 'titulo', cuerpo: 10.5, color: PISTA })
      const p = montaje && e.preguntas[montaje.orden[j]]
      if (!p) return
      const o = { cuerpo: 8, ancho: ancho - 15 }
      const l = h.lineas(p.opciones[0], o)
      h.texto(l.length > 1 ? `${l[0].slice(0, -2).trimEnd()}…` : l[0], cx + 13, cy + 0.4, { cuerpo: 8 })
    })
    const y = 151
    const legible = !!enlace && qr(h, enlace, x + 3, y + 3, 45)
    h.texto(legible
      ? 'Para corregir con el móvil, abre este código y escribe la contraseña de la zona docente: el examen aparecerá también allí. Va cifrado, así que sin ella no dice nada.'
      : 'Para corregir con otro dispositivo, abre en él la zona docente, elige «Corregir con la cámara» y apunta a la hoja de la izquierda.', legible ? x + 56 : x, y + 3, { cuerpo: 9, ancho: legible ? w - 58 : w })
    if (e.descuento) h.texto(`Cada error resta ${parteDe(e.opciones)}.`, legible ? x + 56 : x, y + 36, { fuente: 'negrita', cuerpo: 9 })
    h.texto(WEB, h.W - 12, h.H - 9, { fuente: 'negrita', cuerpo: 8.5, color: PISTA, alinea: 'right' })
  })
  propiedades(h, `Plantilla de ${tituloDe(e)}`)
  return h.doc.output('blob')
}
