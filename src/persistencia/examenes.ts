/** Los exámenes de este dispositivo, cifrados uno a uno. Sin abrir la zona docente no se puede leer ni el título. */
import { claveDe, junta, mismo, montaModelo } from '../dominio/examenes/examen'
import type { Examen, PreguntaTest } from '../dominio/examenes/tipos'
import { cifra, descifra } from './cofre'

const BASE = 'training-ef-docente'
const TABLA = 'examenes'
interface Guardado { id: number; datos: Uint8Array<ArrayBuffer> }

const promesa = <T,>(r: IDBRequest<T>) => new Promise<T>((si, no) => {
  r.onsuccess = () => si(r.result)
  r.onerror = () => no(r.error)
})

export interface Archivo {
  permanente: boolean
  lista(): Promise<Guardado[]>
  guarda(g: Guardado): Promise<unknown>
  borra(id: number): Promise<unknown>
}
function enMemoria(): Archivo {
  const m = new Map<number, Guardado>()
  return { permanente: false, lista: async () => [...m.values()], guarda: async (g) => m.set(g.id, g), borra: async (id) => m.delete(id) }
}
async function enNavegador(): Promise<Archivo> {
  const abre = indexedDB.open(BASE, 1)
  abre.onupgradeneeded = () => { abre.result.createObjectStore(TABLA, { keyPath: 'id' }) }
  const base = await promesa(abre)
  base.onversionchange = () => base.close()
  const tabla = (modo: IDBTransactionMode) => base.transaction(TABLA, modo).objectStore(TABLA)
  // el navegador puede borrar los datos de una web poco usada: se le pide que no lo haga
  void navigator.storage?.persist?.().catch(() => {})
  return {
    permanente: true,
    lista: () => promesa(tabla('readonly').getAll()),
    guarda: (g) => promesa(tabla('readwrite').put(g)),
    borra: (id) => promesa(tabla('readwrite').delete(id)),
  }
}
export const abreArchivo = (): Promise<Archivo> => enNavegador().catch(enMemoria)

export async function leeTodos(a: Archivo, llave: CryptoKey): Promise<Examen[]> {
  const l = await Promise.all((await a.lista()).map((g) => descifra<Examen>(llave, g.datos)))
  return l.filter((e): e is Examen => !!e).sort((x, y) => y.cambiado.localeCompare(x.cambiado))
}
export const guardaUno = async (a: Archivo, llave: CryptoKey, e: Examen) => a.guarda({ id: e.codigo, datos: await cifra(llave, e) })

// ---------------------------------------------------------------- copias

const TIPO = 'training-ef/examenes'
const aB64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
const deB64 = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0))

/** La copia va cifrada: se puede enviar por correo o dejar en una nube, y solo se abre en la zona docente. */
export const aCopia = async (llave: CryptoKey, l: Examen[]) => JSON.stringify({ tipo: TIPO, v: 1, datos: aB64(await cifra(llave, l)) })
export async function deCopia(llave: CryptoKey, texto: string): Promise<Examen[] | null> {
  try {
    const d = JSON.parse(texto) as { tipo?: string; datos: string }
    return d.tipo === TIPO ? await descifra<Examen[]>(llave, deB64(d.datos)) : null
  } catch {
    return null
  }
}
/** Junta lo que llega con lo que ya hay. `choques`: exámenes distintos que por azar comparten código. */
export function mezcla(aqui: Examen[], llegan: Examen[]): { cambian: Examen[]; choques: Examen[] } {
  const cambian: Examen[] = []
  const choques: Examen[] = []
  for (const e of llegan) {
    const mio = aqui.find((x) => x.codigo === e.codigo)
    if (mio && !mismo(mio, e)) choques.push(e)
    else cambian.push(mio ? junta(mio, e) : e)
  }
  return { cambian, choques }
}

// ---------------------------------------------------------------- enlace para pasar un examen al móvil

const aUrl = (b: Uint8Array) => aB64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const deUrl = (s: string) => deB64(s.replace(/-/g, '+').replace(/_/g, '/'))

type DelBanco = (id: string) => PreguntaTest | undefined
/** Un examen sin sus hojas corregidas. Las preguntas del banco viajan solo con su identificador para que el QR sea legible. */
type Ligero = Omit<Examen, 'preguntas' | 'resultados'> & { preguntas: (string | PreguntaTest)[]; clave: (number[] | null)[] }

export async function aEnlace(llave: CryptoKey, e: Examen, delBanco: DelBanco): Promise<string> {
  const { resultados: _, montaje, ...resto } = e
  const igual = montaje?.every((m, i) => JSON.stringify(m) === JSON.stringify(montaModelo(e, i)))
  const l: Ligero = {
    ...resto, ...(igual ? {} : { montaje }), clave: [0, 1].map((m) => claveDe(e, m)),
    preguntas: e.preguntas.map((p) => (JSON.stringify(delBanco(p.id)) === JSON.stringify(p) ? p.id : p)),
  }
  return aUrl(await cifra(llave, l))
}
/** Nada si el enlace está roto o si esta copia de la aplicación montaría el examen de otra manera. */
export async function deEnlace(llave: CryptoKey, datos: string, delBanco: DelBanco): Promise<Examen | null> {
  try {
    const l = await descifra<Ligero>(llave, deUrl(datos) as Uint8Array<ArrayBuffer>)
    if (!l) return null
    const { clave, preguntas: breves, ...resto } = l
    const preguntas = breves.map((p) => (typeof p === 'string' ? delBanco(p) : p))
    if (preguntas.some((p) => !p)) return null
    const e: Examen = { ...resto, preguntas: preguntas as PreguntaTest[], resultados: [] }
    return clave.every((c, m) => String(c) === String(claveDe(e, m))) ? e : null
  } catch {
    return null
  }
}
