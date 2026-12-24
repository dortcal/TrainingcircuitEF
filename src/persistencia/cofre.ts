/**
 * La zona docente está cifrada, no solo cerrada: sin la contraseña, el archivo público son bytes sin sentido.
 *
 * - `public/docente/banco.json` guarda las preguntas cifradas con AES-256-GCM. La llave sale de la contraseña (PBKDF2).
 * - Dentro va otra llave, siempre la misma, con la que se cifra lo que se guarda en este dispositivo. Por eso cambiar la
 *   contraseña no pierde los exámenes ya hechos.
 */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'
import type { PreguntaTest } from '../dominio/examenes/tipos'

export interface Sobre { v: 1; vueltas: number; sal: string; iv: string; datos: string }
/** Lo que hay dentro. `[id, texto, opción correcta, otra, otra…]` */
export interface Interior { llave: string; preguntas: [string, ...string[]][] }

export const VUELTAS = 600_000

const aB64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
const deB64 = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0))
const azar = (n: number) => crypto.getRandomValues(new Uint8Array(n))

async function llaveDe(clave: string, sal: Uint8Array<ArrayBuffer>, vueltas: number) {
  const base = await crypto.subtle.importKey('raw', strToU8(clave.trim().normalize('NFKC')) as Uint8Array<ArrayBuffer>, 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function sella(interior: Interior, clave: string, vueltas = VUELTAS): Promise<Sobre> {
  const [sal, iv] = [azar(16), azar(12)]
  const datos = deflateSync(strToU8(JSON.stringify(interior)), { level: 9 }) as Uint8Array<ArrayBuffer>
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await llaveDe(clave, sal, vueltas), datos)
  return { v: 1, vueltas, sal: aB64(sal), iv: aB64(iv), datos: aB64(new Uint8Array(c)) }
}
/** Nada si la contraseña no es esa: AES-GCM lo sabe porque el sello no encaja, no porque se compare con ninguna copia. */
export async function abreSobre(s: Sobre, clave: string): Promise<Interior | null> {
  const llave = await llaveDe(clave, deB64(s.sal), s.vueltas)
  try {
    const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(s.iv) }, llave, deB64(s.datos))
    return JSON.parse(strFromU8(inflateSync(new Uint8Array(d)))) as Interior
  } catch {
    return null
  }
}

export const nuevaLlave = () => aB64(azar(32))
export const llaveDatos = (l: string) => crypto.subtle.importKey('raw', deB64(l), 'AES-GCM', false, ['encrypt', 'decrypt'])

export async function cifra(llave: CryptoKey, dato: unknown): Promise<Uint8Array<ArrayBuffer>> {
  const iv = azar(12)
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, deflateSync(strToU8(JSON.stringify(dato)), { level: 9 }) as Uint8Array<ArrayBuffer>))
  const r = new Uint8Array(12 + c.length)
  r.set(iv)
  r.set(c, 12)
  return r
}
export async function descifra<T>(llave: CryptoKey, b: Uint8Array<ArrayBuffer>): Promise<T | null> {
  try {
    const d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, llave, b.slice(12))
    return JSON.parse(strFromU8(inflateSync(new Uint8Array(d)))) as T
  } catch {
    return null
  }
}

/** «eso-1.agonista.01» lleva dentro el curso y el tema. */
export const aPregunta = ([id, texto, ...opciones]: [string, ...string[]]): PreguntaTest => ({ id, tema: id.split('.')[1], texto, opciones })
