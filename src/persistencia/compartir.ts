/** Circuitos que viajan: en un archivo o dentro de un enlace, sin pasar por ningún servidor. */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'
import { nuevoId } from '../dominio/circuitos/operaciones'
import { type Circuito, ESQUEMA } from '../dominio/circuitos/tipos'
import { nombreArchivo } from '../nucleo/formato'
import { lee, type Leido } from './migraciones'

const TIPO = 'training-ef/circuitos'
export const EXTENSION = '.tef.json'

export const aArchivo = (l: Circuito[]) => JSON.stringify({ tipo: TIPO, esquema: ESQUEMA, exportado: new Date().toISOString(), circuitos: l }, null, 1)

/** Admite un archivo exportado con uno o varios circuitos. Cada circuito llega como copia nueva, para no pisar otros. */
export function deArchivo(contenido: string): Leido[] {
  let d: unknown
  try { d = JSON.parse(contenido) } catch { return [] }
  const l = Array.isArray((d as { circuitos?: unknown })?.circuitos) ? (d as { circuitos: unknown[] }).circuitos : [d]
  return l.map(lee).filter((x): x is Leido => !!x).map((x) => ({ ...x, circuito: { ...x.circuito, id: nuevoId() } }))
}

export function descarga(datos: Blob, nombre: string) {
  const u = URL.createObjectURL(datos)
  const e = document.createElement('a')
  e.href = u
  e.download = nombre
  e.click()
  setTimeout(() => URL.revokeObjectURL(u), 10_000)
}
export const exporta = (c: Circuito) => descarga(new Blob([aArchivo([c])], { type: 'application/json' }), nombreArchivo(c.nombre) + EXTENSION)

// ---------------------------------------------------------------- enlace

/** Lista compacta en orden fijo: ocupa la mitad que el circuito completo y cabe en un código QR legible. */
const aLista = (c: Circuito) => [
  1, c.esquema, c.nombre, c.equipo, c.etapa, c.objetivo, c.capacidades, c.formato, c.organizacion === 'rotacion' ? 0 : 1, c.rondas, c.descansoRonda,
  c.calentamiento, c.calma, c.participantes, c.disponible, c.instrucciones, c.observaciones, c.material, [c.pista.largo, c.pista.ancho],
  c.estaciones.map((s) => [s.ejercicio, s.medida === 'tiempo' ? 0 : 1, s.trabajo, s.repeticiones, s.descanso, s.personas, s.notas, ...(s.pista ? [s.pista.x, s.pista.y, s.pista.giro] : [])]),
]
type Fila = [string, number, number, number, number, number, string, number?, number?, number?]
function deLista(l: unknown[]): unknown {
  const [, esquema, nombre, equipo, etapa, objetivo, capacidades, formato, org, rondas, descansoRonda, calentamiento, calma, participantes, disponible, instrucciones, observaciones, material, pista, estaciones] = l
  const [largo, ancho] = (pista ?? []) as number[]
  return {
    esquema, nombre, equipo, etapa, objetivo, capacidades, formato, organizacion: org ? 'simultaneo' : 'rotacion', rondas, descansoRonda, calentamiento, calma,
    participantes, disponible, instrucciones, observaciones, material, pista: { largo, ancho },
    estaciones: (estaciones as Fila[]).map(([ejercicio, m, trabajo, repeticiones, descanso, personas, notas, x, y, giro]) => ({
      ejercicio, medida: m ? 'repeticiones' : 'tiempo', trabajo, repeticiones, descanso, personas, notas, ...(x === undefined ? {} : { pista: { x, y, giro } }),
    })),
  }
}

const B64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const deB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0))

/** Principio de los enlaces, o nada si esta copia no tiene una dirección que otras personas puedan abrir. */
export function direccion(): string | null {
  const fija = import.meta.env.VITE_DIRECCION
  if (fija) return fija === 'no' ? null : fija
  return location.protocol.startsWith('http') ? location.href.split('#')[0] : null
}

export const aEnlace = (c: Circuito) => B64(deflateSync(strToU8(JSON.stringify(aLista(c))), { level: 9 }))
export function deEnlace(datos: string): Leido | null {
  try {
    const l: unknown = JSON.parse(strFromU8(inflateSync(deB64(datos))))
    if (!Array.isArray(l) || l[0] !== 1) return null
    return lee(deLista(l))
  } catch {
    return null
  }
}
