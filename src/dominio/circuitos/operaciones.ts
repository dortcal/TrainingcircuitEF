import type { EtapaId } from '../etapas'
import { EJ, type Ejercicio } from '../ejercicios'
import { repeticionesEn } from '../ejercicios/ritmo'
import { a5, etapaDosis, FORMATO, PAUTA } from './formatos'
import { type Circuito, ESQUEMA, type Estacion, type FormatoId } from './tipos'

/** Identificador único también fuera de contextos seguros, donde `randomUUID` no existe. */
export function nuevoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  const b = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
  return b.map((x) => x.toString(16).padStart(2, '0')).join('')
}

export const LIMITES = {
  trabajo: [5, 300], descanso: [0, 300], repeticiones: [1, 100], personas: [1, 12], rondas: [1, 6], descansoRonda: [0, 600],
  calentamiento: [0, 20], calma: [0, 15], participantes: [1, 40], disponible: [5, 120], estaciones: [0, 16],
} as const
export const acota = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, Math.round(Number.isFinite(v) ? v : a)))

/** Tamaño de grupo que reparte a la clase entre las estaciones. */
export const reparto = (participantes: number, estaciones: number) =>
  acota(Math.ceil(participantes / Math.max(1, estaciones)), LIMITES.personas)

export function nuevoCircuito(datos: Partial<Circuito> = {}): Circuito {
  const ahora = new Date().toISOString()
  const formato = FORMATO[datos.formato ?? 'estaciones']
  return {
    esquema: ESQUEMA, id: nuevoId(), nombre: '', equipo: '', etapa: 'ciclo3', objetivo: '', capacidades: [],
    formato: formato.id, organizacion: formato.organizacion, rondas: formato.rondas, descansoRonda: formato.descansoRonda,
    calentamiento: 6, calma: 4, participantes: 24, disponible: 40, instrucciones: '', observaciones: '', material: null,
    pista: { largo: 28, ancho: 15 }, estaciones: [], razones: {}, creado: ahora, modificado: ahora,
    ...datos,
  }
}

/** Tiempos y repeticiones de partida según formato, etapa y ejercicio. */
export function pautaPara(e: Ejercicio, formatoId: FormatoId, etapa: EtapaId): Pick<Estacion, 'medida' | 'trabajo' | 'repeticiones' | 'descanso'> {
  const f = FORMATO[formatoId]
  const p = PAUTA[etapa]
  const [a, b] = e.dosis[etapaDosis(etapa)]
  const natural = e.dosis.por
  const medida = f.medida === 'tiempo' ? 'tiempo' : natural
  const trabajo = a5(p.trabajo * f.trabajo)
  const repeticiones = natural === 'repeticiones' ? Math.round((a + b) / 2) : repeticionesEn(e, trabajo)
  return { medida, trabajo, repeticiones, descanso: a5(p.descanso * f.descanso) }
}

export function nuevaEstacion(c: Circuito, ejercicio: string): Estacion {
  const e = EJ.get(ejercicio)!
  // Los formatos con cronómetro común heredan los tiempos que ya usa el circuito.
  const previa = c.estaciones.at(-1)
  const pauta = pautaPara(e, c.formato, c.etapa)
  const comun = FORMATO[c.formato].medida === 'tiempo' && previa ? { trabajo: previa.trabajo, descanso: previa.descanso } : {}
  return {
    id: nuevoId(), ejercicio, ...pauta, ...comun,
    personas: ajustaPersonas(e, c.estaciones.length ? c.estaciones.at(-1)!.personas : 4), notas: '',
  }
}
/** Los ejercicios en pareja piden un número par. */
const ajustaPersonas = (e: Ejercicio, n: number) => (e.personas === 2 && n % 2 ? n + 1 : n)

const con = (c: Circuito, estaciones: Estacion[]): Circuito => ({ ...c, estaciones })

export const anade = (c: Circuito, ejercicio: string, indice = c.estaciones.length): Circuito => {
  if (c.estaciones.length >= LIMITES.estaciones[1] || !EJ.has(ejercicio)) return c
  const l = [...c.estaciones]
  l.splice(indice, 0, nuevaEstacion(c, ejercicio))
  return con(c, l)
}
export const quita = (c: Circuito, id: string): Circuito => con(c, c.estaciones.filter((e) => e.id !== id))
export const duplica = (c: Circuito, id: string): Circuito => {
  const i = c.estaciones.findIndex((e) => e.id === id)
  if (i < 0 || c.estaciones.length >= LIMITES.estaciones[1]) return c
  const l = [...c.estaciones]
  const { pista: _, ...copia } = l[i]
  l.splice(i + 1, 0, { ...copia, id: nuevoId() })
  return con(c, l)
}
export const mueve = (c: Circuito, de: number, a: number): Circuito => {
  if (de === a || de < 0 || a < 0 || de >= c.estaciones.length || a >= c.estaciones.length) return c
  const l = [...c.estaciones]
  l.splice(a, 0, ...l.splice(de, 1))
  return con(c, l)
}
export const cambia = (c: Circuito, id: string, cambio: Partial<Estacion>): Circuito =>
  con(c, c.estaciones.map((e) => (e.id === id ? limpia({ ...e, ...cambio }) : e)))
const limpia = (e: Estacion): Estacion => ({
  ...e, trabajo: acota(e.trabajo, LIMITES.trabajo), descanso: acota(e.descanso, LIMITES.descanso),
  repeticiones: acota(e.repeticiones, LIMITES.repeticiones), personas: acota(e.personas, LIMITES.personas),
})
/** Cambia el ejercicio conservando el sitio, los tiempos comunes y las notas. */
export const sustituye = (c: Circuito, id: string, ejercicio: string): Circuito => {
  const e = EJ.get(ejercicio)
  if (!e) return c
  const pauta = pautaPara(e, c.formato, c.etapa)
  return con(c, c.estaciones.map((s) => (s.id !== id ? s : {
    ...s, ejercicio, medida: pauta.medida, repeticiones: pauta.repeticiones, personas: ajustaPersonas(e, s.personas),
    ...(s.medida !== pauta.medida ? { trabajo: pauta.trabajo } : {}),
  })))
}
/** Al cambiar de formato se recalculan medidas y tiempos; se respetan ejercicios, orden, personas, notas y plano. */
export function cambiaFormato(c: Circuito, formato: FormatoId): Circuito {
  const f = FORMATO[formato]
  return {
    ...c, formato, organizacion: f.organizacion, rondas: f.rondas, descansoRonda: f.descansoRonda,
    estaciones: c.estaciones.map((s) => ({ ...s, ...pautaPara(EJ.get(s.ejercicio)!, formato, c.etapa) })),
  }
}
export const igualaTiempos = (c: Circuito, trabajo: number, descanso: number): Circuito =>
  con(c, c.estaciones.map((s) => ({ ...s, medida: 'tiempo', trabajo, descanso })))

export const copiaDe = (c: Circuito, cambios: Partial<Circuito> = {}): Circuito => {
  const ahora = new Date().toISOString()
  return {
    ...structuredClone(c), id: nuevoId(), creado: ahora, modificado: ahora,
    estaciones: c.estaciones.map((s) => ({ ...s, id: nuevoId() })), ...cambios,
  }
}
