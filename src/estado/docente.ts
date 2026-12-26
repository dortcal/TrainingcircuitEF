/** La zona docente mientras está abierta. La llave vive solo en la memoria: al recargar o cerrar hay que volver a entrar. */
import { preguntasConImagen } from '../dominio/examenes/figuras'
import type { Examen, PreguntaTest } from '../dominio/examenes/tipos'
import { CURSO, type CursoId } from '../dominio/teoria'
import { almacen, useAlmacen } from '../nucleo/almacen'
import { abreSobre, aPregunta, llaveDatos, type Sobre } from '../persistencia/cofre'
import { abreArchivo, type Archivo, guardaUno, leeTodos, mezcla } from '../persistencia/examenes'

export interface Zona {
  llave: CryptoKey
  /** Falso si el navegador no deja guardar: hay que avisar para que hagan una copia. */
  permanente: boolean
  fallo: boolean
  /** Del más reciente al más antiguo. */
  examenes: Examen[]
}
export const zona = almacen<Zona | null>(null)
export const useZona = () => useAlmacen(zona)

let banco: PreguntaTest[] = []
const porCurso = new Map<CursoId, PreguntaTest[]>()
/** Preguntas escritas y con imagen de un curso. */
export function bancoDe(curso: CursoId): PreguntaTest[] {
  let l = porCurso.get(curso)
  if (!l) porCurso.set(curso, l = [...banco.filter((p) => p.id.startsWith(`${curso}.`)), ...preguntasConImagen(curso)])
  return l
}
/** Nada si la pregunta es propia. */
export function delBanco(id: string): PreguntaTest | undefined {
  const curso = id.split('.')[0] as CursoId
  return CURSO.has(curso) ? bancoDe(curso).find((p) => p.id === id) : undefined
}

// ---------------------------------------------------------------- entrar y salir

let archivo: Archivo | null = null
export type Entrada = 'dentro' | 'no' | 'sin-archivo' | 'sin-cifrado'

export async function entra(clave: string): Promise<Entrada> {
  // los navegadores solo cifran en páginas seguras (https)
  if (!globalThis.crypto?.subtle) return 'sin-cifrado'
  const sobre = await fetch('./docente/banco.json').then((r) => (r.ok ? (r.json() as Promise<Sobre>) : null)).catch(() => null)
  if (!sobre) return 'sin-archivo'
  const dentro = await abreSobre(sobre, clave)
  if (!dentro) return 'no'
  banco = dentro.preguntas.map(aPregunta)
  porCurso.clear()
  const llave = await llaveDatos(dentro.llave)
  archivo = await abreArchivo()
  zona.pon({ llave, permanente: archivo.permanente, fallo: false, examenes: await leeTodos(archivo, llave).catch(() => []) })
  vigila()
  return 'dentro'
}

export function sale() {
  banco = []
  porCurso.clear()
  clearTimeout(reloj)
  zona.pon(null)
}

/** Sin nadie delante se cierra sola: en un aula el equipo suele quedarse encendido. */
export const MINUTOS_ABIERTA = 20
let reloj = 0
let hasta = 0
export function sigue() {
  if (zona.lee()) hasta = Date.now() + MINUTOS_ABIERTA * 60_000
}
function vigila() {
  sigue()
  clearTimeout(reloj)
  const comprueba = () => {
    if (Date.now() >= hasta) return sale()
    reloj = window.setTimeout(comprueba, Math.min(30_000, hasta - Date.now()))
  }
  comprueba()
}
for (const gesto of ['pointerdown', 'keydown', 'wheel']) addEventListener(gesto, sigue, { passive: true })
addEventListener('visibilitychange', () => {
  if (document.hidden || !zona.lee()) return
  if (Date.now() >= hasta) sale()
  // en otra pestaña pueden haberse corregido más hojas
  else void trasGuardar(relee)
})

// ---------------------------------------------------------------- guardar

let cola: Promise<unknown> = Promise.resolve()
/** Una escritura detrás de otra: así nunca queda guardada una versión anterior. */
const trasGuardar = (f: () => Promise<unknown>) => (cola = cola.then(f, f).catch(() => zona.pon((z) => z && { ...z, fallo: true })))
async function relee() {
  const z = zona.lee()
  if (!z || !archivo) return
  const examenes = await leeTodos(archivo, z.llave)
  zona.pon((x) => (x && x.examenes === z.examenes ? { ...x, examenes } : x))
}

const ordenados = (l: Examen[]) => [...l].sort((a, b) => b.cambiado.localeCompare(a.cambiado))
export function guarda(...l: Examen[]) {
  const ahora = new Date().toISOString()
  const nuevos = l.map((e) => ({ ...e, cambiado: ahora }))
  zona.pon((z) => z && { ...z, examenes: ordenados([...nuevos, ...z.examenes.filter((x) => !nuevos.some((n) => n.codigo === x.codigo))]) })
  const z = zona.lee()
  if (z && archivo) for (const e of nuevos) void trasGuardar(() => guardaUno(archivo!, z.llave, e))
}
export const examen = (codigo: number) => zona.lee()?.examenes.find((e) => e.codigo === codigo)
/** Cambia un examen a partir de su versión más reciente. */
export function cambia(codigo: number, f: (e: Examen) => Examen) {
  const e = examen(codigo)
  if (e) guarda(f(e))
}
export function borra(codigo: number) {
  zona.pon((z) => z && { ...z, examenes: z.examenes.filter((e) => e.codigo !== codigo) })
  void trasGuardar(async () => archivo?.borra(codigo))
}
export const codigos = () => zona.lee()?.examenes.map((e) => e.codigo) ?? []

/** Añade exámenes que llegan de otro dispositivo o de una copia. Devuelve los que no se han podido juntar. */
export function recibe(l: Examen[]): { entran: Examen[]; choques: Examen[] } {
  const { cambian, choques } = mezcla(zona.lee()?.examenes ?? [], l)
  if (cambian.length) guarda(...cambian)
  return { entran: cambian, choques }
}
