/** Montar un examen, conocer sus respuestas y poner la nota. Sin pantalla, sin papel y sin guardar nada. */
import type { CursoId } from '../teoria'
import { baraja, dado, type Dado } from './azar'
import { BLANCO, type Examen, MAX_PREGUNTAS, type Montaje, type PreguntaTest, type Resultado } from './tipos'

export const opcionesDe = (curso: CursoId): 3 | 4 => (curso === 'primaria-3' || curso === 'primaria-4' ? 3 : 4)

/** Un código libre: dos exámenes de este dispositivo nunca comparten el suyo. */
export function codigoLibre(usados: Iterable<number>, d: Dado = Math.random): number {
  const u = new Set(usados)
  for (;;) {
    const c = 1 + Math.floor(d() * 16383)
    if (!u.has(c)) return c
  }
}

export function nuevoExamen(curso: CursoId, usados: Iterable<number>, ahora = new Date()): Examen {
  return {
    codigo: codigoLibre(usados), curso, titulo: '', grupo: '', fecha: '', opciones: opcionesDe(curso), modelos: 2, descuento: false,
    preguntas: [], semilla: Math.floor(Math.random() * 2 ** 32), anuladas: [], creado: ahora.toISOString(), cambiado: ahora.toISOString(), resultados: [],
  }
}

/**
 * Elige `n` preguntas repartidas entre los temas pedidos. Conserva las que ya estaban en `fijas` y ordena el resultado por
 * temas, que es como mejor se lee un examen.
 */
export function elige(banco: PreguntaTest[], temas: string[], n: number, d: Dado, fijas: PreguntaTest[] = []): PreguntaTest[] {
  const dentro = new Set(fijas.map((p) => p.id))
  const colas = temas.map((t) => baraja(banco.filter((p) => p.tema === t && !dentro.has(p.id)), d))
  const cuenta = temas.map((t) => fijas.filter((p) => p.tema === t).length)
  const l = [...fijas]
  while (l.length < Math.min(n, MAX_PREGUNTAS)) {
    // siempre el tema con menos preguntas; si empatan, uno al azar
    const con = temas.map((_, i) => i).filter((i) => colas[i].length)
    if (!con.length) break
    const minimo = Math.min(...con.map((i) => cuenta[i]))
    const i = baraja(con.filter((x) => cuenta[x] === minimo), d)[0]
    l.push(colas[i].pop()!)
    cuenta[i]++
  }
  return ordena(l, temas)
}
/** Por temas, en el orden de los apuntes; las que no son de ningún tema, al final. */
export const ordena = (l: PreguntaTest[], temas: string[]) => {
  const sitio = (p: PreguntaTest) => { const i = temas.indexOf(p.tema); return i < 0 ? temas.length : i }
  return [...l].sort((a, b) => sitio(a) - sitio(b))
}

/** Deja `n` preguntas de los temas pedidos sin tocar más de lo necesario: quita de los temas más cargados o añade del banco. */
export function ajusta(actuales: PreguntaTest[], banco: PreguntaTest[], temas: string[], n: number, d: Dado = Math.random): PreguntaTest[] {
  // las que ha escrito el propio docente no son de ningún tema: se quedan
  const l = actuales.filter((p) => temas.includes(p.tema) || !p.tema)
  while (l.length > n) {
    const cuantas = (t: string) => l.filter((p) => p.tema === t).length
    const cargado = [...temas].sort((a, b) => cuantas(b) - cuantas(a))[0]
    const i = l.findLastIndex((p) => p.tema === cargado)
    l.splice(i < 0 ? l.length - 1 : i, 1)
  }
  return elige(banco, temas, n, d, l)
}
/** Otra pregunta para el lugar de `id`: del mismo tema si queda alguna sin usar. */
export function otra(actuales: PreguntaTest[], banco: PreguntaTest[], id: string, d: Dado = Math.random): PreguntaTest | undefined {
  const p = actuales.find((x) => x.id === id)
  const libres = banco.filter((x) => !actuales.some((y) => y.id === x.id))
  const suyas = libres.filter((x) => x.tema === p?.tema)
  return baraja(suyas.length ? suyas : p?.tema ? [] : libres, d)[0]
}

/** Copia sin hojas corregidas ni montaje, con otro código: sirve para preparar otra versión sin tocar la impresa. */
export const copiaDe = (e: Examen, usados: Iterable<number>): Examen => ({
  ...e, codigo: codigoLibre(usados), semilla: Math.floor(Math.random() * 2 ** 32), montaje: undefined, resultados: [], anuladas: [], creado: new Date().toISOString(),
})

/** Letras correctas repartidas por igual y sin tres iguales seguidas, para que la plantilla no tenga dibujo. */
function reparte(cuantas: number[], d: Dado): number[] {
  const bolsa: number[] = []
  for (let intento = 0; ; intento++) {
    bolsa.length = 0
    const max = Math.max(1, ...cuantas)
    while (bolsa.length < cuantas.length) bolsa.push(...baraja([...Array(max).keys()], d))
    const l = baraja(bolsa.slice(0, cuantas.length), d).map((x, i) => x % cuantas[i])
    if (intento > 200 || l.every((x, i) => i < 2 || x !== l[i - 1] || x !== l[i - 2])) return l
  }
}

/** Modelo A: las preguntas en el orden elegido. Modelo B: las mismas, en otro orden y con otras letras. */
export function montaModelo(e: Pick<Examen, 'preguntas' | 'semilla'>, modelo: number): Montaje {
  const d = dado(e.semilla + modelo * 7919)
  const indices = [...e.preguntas.keys()]
  const orden = modelo ? baraja(indices, d) : indices
  const cuantas = orden.map((i) => e.preguntas[i].opciones.length)
  const buenas = reparte(cuantas, d)
  const letras = cuantas.map((k, i) => {
    const malas = baraja([...Array(k).keys()].slice(1), d)
    return [...Array(k).keys()].map((x) => (x === buenas[i] ? 0 : malas.pop()!))
  })
  return { orden, letras }
}
export const montajeDe = (e: Examen, modelo: number): Montaje => e.montaje?.[modelo] ?? montaModelo(e, modelo)
/** Fija el montaje de todos los modelos: desde aquí las hojas impresas y la aplicación dicen lo mismo. */
export const cierra = (e: Examen): Examen => e.montaje || e.claves ? e : { ...e, montaje: [...Array(e.modelos).keys()].map((m) => montaModelo(e, m)) }

/** Letra correcta de cada posición, o nada si de este modelo no se conocen las respuestas. */
export function claveDe(e: Examen, modelo: number): number[] | null {
  if (e.claves) return e.claves[modelo] ?? null
  return modelo < e.modelos ? montajeDe(e, modelo).letras.map((l) => l.indexOf(0)) : null
}
export const cuantasPreguntas = (e: Examen) => e.claves ? (e.claves.find((c) => c)?.length ?? 0) : e.preguntas.length

/** Identificador de la pregunta de cada posición. Sin textos (examen aprendido de su plantilla) se usa modelo y número. */
export const fichasDe = (e: Examen, modelo: number): string[] =>
  e.claves ? (e.claves[modelo] ?? []).map((_, i) => `${modelo}.${i}`) : montajeDe(e, modelo).orden.map((i) => e.preguntas[i].id)

export interface Nota {
  aciertos: number
  errores: number
  blancos: number
  /** Las que cuentan, sin las anuladas. */
  total: number
  /** De 0 a 10, con dos decimales. */
  nota: number
}
/** Una marca doble cuenta como error. */
export function califica(e: Examen, r: Pick<Resultado, 'modelo' | 'respuestas'>): Nota | null {
  const clave = claveDe(e, r.modelo)
  if (!clave) return null
  const fuera = new Set(e.anuladas)
  const fichas = fichasDe(e, r.modelo)
  const n = { aciertos: 0, errores: 0, blancos: 0, total: 0, nota: 0 }
  clave.forEach((c, i) => {
    if (fuera.has(fichas[i])) return
    n.total++
    const x = r.respuestas[i] ?? BLANCO
    if (x === BLANCO) n.blancos++
    else if (x === c) n.aciertos++
    else n.errores++
  })
  const puntos = n.aciertos - (e.descuento ? n.errores / (e.opciones - 1) : 0)
  n.nota = n.total ? Math.round((Math.max(0, puntos) / n.total) * 1000) / 100 : 0
  return n
}

export interface FilaPregunta {
  ficha: string
  /** «A4 · B11»: dónde sale en cada modelo. */
  lugar: string
  pregunta?: PreguntaTest
  hojas: number
  aciertos: number
  blancos: number
  /** Cuántas veces se ha elegido cada opción original (la 0 es la correcta). Sin textos no se conoce. */
  elegidas: number[]
}
/** Qué se ha acertado y qué no, pregunta a pregunta. */
export function analiza(e: Examen): FilaPregunta[] {
  const filas = new Map<string, FilaPregunta>()
  const modelos = e.claves ? e.claves.map((c, i) => (c ? i : -1)).filter((i) => i >= 0) : [...Array(e.modelos).keys()]
  for (const m of modelos) fichasDe(e, m).forEach((ficha, i) => {
    const sitio = `${'AB'[m]}${i + 1}`
    const f = filas.get(ficha)
    if (f) f.lugar += ` · ${sitio}`
    else filas.set(ficha, { ficha, lugar: modelos.length > 1 ? sitio : String(i + 1), pregunta: e.preguntas.find((p) => p.id === ficha), hojas: 0, aciertos: 0, blancos: 0, elegidas: [0, 0, 0, 0] })
  })
  for (const r of e.resultados) {
    const clave = claveDe(e, r.modelo)
    if (!clave) continue
    const letras = e.claves ? null : montajeDe(e, r.modelo).letras
    fichasDe(e, r.modelo).forEach((ficha, i) => {
      const f = filas.get(ficha)!
      const x = r.respuestas[i] ?? BLANCO
      f.hojas++
      if (x === BLANCO) f.blancos++
      if (x === clave[i]) f.aciertos++
      const original = letras?.[i][x]
      if (original !== undefined) f.elegidas[original]++
    })
  }
  return [...filas.values()]
}

/** Guarda una hoja; si ese número ya tenía otra, la sustituye. */
export const conResultado = (e: Examen, r: Resultado): Examen =>
  ({ ...e, resultados: [...e.resultados.filter((x) => x.numero !== r.numero), r].sort((a, b) => a.numero - b.numero) })
export const sinResultado = (e: Examen, numero: number): Examen => ({ ...e, resultados: e.resultados.filter((x) => x.numero !== numero) })

/** Junta dos copias del mismo examen (la del ordenador y la del móvil): de cada hoja queda la lectura más reciente. */
export function junta(a: Examen, b: Examen): Examen {
  const base = a.claves && !b.claves ? b : a
  const otro = base === a ? b : a
  const claves = base.claves && otro.claves ? base.claves.map((c, i) => c ?? otro.claves![i]) : base.claves
  return [...a.resultados, ...b.resultados].sort((x, y) => x.cuando.localeCompare(y.cuando))
    .reduce(conResultado, { ...base, claves, anuladas: [...new Set([...a.anuladas, ...b.anuladas])], resultados: [] })
}
/** Dos exámenes con el mismo código son el mismo si coinciden las respuestas que ambos conocen. */
export function mismo(a: Examen, b: Examen): boolean {
  if (a.codigo !== b.codigo) return false
  return [0, 1].every((m) => {
    const [x, y] = [claveDe(a, m), claveDe(b, m)]
    return !x || !y || x.join() === y.join()
  })
}
