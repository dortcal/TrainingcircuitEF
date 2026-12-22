/**
 * Análisis razonado del circuito. No pone nota: explica qué se observa y por qué importa, propone cambios
 * concretos y deja que el equipo los aplique o justifique su decisión.
 */
import { CAP, conArticulo } from '../capacidades'
import { type Ejercicio, materialDe } from '../ejercicios'
import { dosisEnSegundos, segundosPorRepeticion } from '../ejercicios/ritmo'
import { ETAPA } from '../etapas'
import { MAT } from '../materiales'
import { MUS, type MusculoId } from '../musculos'
import {
  carrilesDe, ejercicioDe, esRecorrido, materialTotal, puestosDe, repartoCapacidades, repartoZonas, tiempos, trabajoDe, type Zona, ZONAS,
} from './calculo'
import { a5, etapaDosis, FORMATO } from './formatos'
import { anade, cambia, igualaTiempos, quita, reparto, sustituye } from './operaciones'
import { distribuye, PISTAS, revisaPista } from './pista'
import { candidatos, choque, enBucle, ordenAlterno } from './sugerencias'
import type { Circuito, Estacion } from './tipos'

export type Tono = 'seguridad' | 'revisa' | 'idea' | 'bien'
export type Tema = 'objetivo' | 'variedad' | 'musculos' | 'esfuerzo' | 'organizacion' | 'material' | 'seguridad'
export const TEMAS: Record<Tema, string> = {
  objetivo: 'Objetivo', variedad: 'Variedad', musculos: 'Músculos', esfuerzo: 'Trabajo y descanso', organizacion: 'Organización',
  material: 'Material', seguridad: 'Seguridad',
}
export interface Accion { texto: string; aplica: (c: Circuito) => Circuito }
export interface Observacion {
  /** Estable mientras el motivo sea el mismo: enlaza con la justificación del equipo. */
  id: string
  tono: Tono
  tema: Tema
  titulo: string
  porque: string
  /** Pregunta para pensar o para justificar la decisión. */
  pregunta?: string
  estaciones: string[]
  acciones: Accion[]
}

const lista = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`)
const pct = (v: number) => `${Math.round(v * 100)} %`
const min = (s: number) => {
  const m = Math.round(s / 60)
  return m === 1 ? '1 minuto' : `${m} minutos`
}
const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const nombre = (s: Estacion) => ejercicioDe(s).nombre
const corto = (m: MusculoId) => minuscula(MUS[m].corto)

const pon = (e: Ejercicio): Accion => ({ texto: `Añadir ${minuscula(e.nombre)}`, aplica: (c) => anade(c, e.id) })
const cambiaPor = (s: Estacion, e: Ejercicio): Accion => ({ texto: `Cambiar por ${minuscula(e.nombre)}`, aplica: (c) => sustituye(c, s.id, e.id) })

type Regla = (c: Circuito) => Observacion[]

const objetivo: Regla = (c) => {
  const r: Observacion[] = []
  const partes = repartoCapacidades(c)
  const parte = (id: string) => partes.find((p) => p.id === id)
  let cumple = c.capacidades.length > 0
  for (const id of c.capacidades) {
    const p = parte(id)
    const cap = CAP[id]
    const nom = conArticulo(id)
    if (!p?.principales.length) {
      cumple = false
      r.push({
        id: `objetivo:${id}`, tono: 'revisa', tema: 'objetivo', estaciones: p?.tambien ?? [],
        titulo: p ? `${cap.nombre}: solo de forma secundaria` : `Falta ${nom}`,
        porque: p
          ? `Aparece como complemento, pero en ninguna estación es lo principal, y es uno de sus objetivos.`
          : `Es uno de los objetivos que eligieron y no hay ninguna estación para trabajar ${nom}.`,
        pregunta: `¿Cómo van a mejorar ${nom} con este circuito?`,
        acciones: candidatos(c, { capacidad: id }).map(pon),
      })
    } else if (c.capacidades.length === 1 && p.parte < 0.5 && c.estaciones.length > 2) {
      cumple = false
      r.push({
        id: `objetivo:${id}`, tono: 'revisa', tema: 'objetivo', estaciones: p.principales,
        titulo: `${mayuscula(nom)} se lleva solo el ${pct(p.parte)} del trabajo`,
        porque: 'Cuando hay un único objetivo, conviene dedicarle al menos la mitad del circuito para que el cuerpo reciba un estímulo claro.',
        pregunta: '¿El objetivo es ese, o en realidad es un circuito combinado?',
        acciones: candidatos(c, { capacidad: id }, 2).map(pon),
      })
    } else if (c.capacidades.length > 1 && p.parte < 0.55 / c.capacidades.length && c.estaciones.length > 3) {
      r.push({
        id: `objetivo:${id}`, tono: 'idea', tema: 'objetivo', estaciones: p.principales,
        titulo: `${mayuscula(nom)} tiene menos presencia que el resto`,
        porque: `Recibe el ${pct(p.parte)} del trabajo. En un circuito combinado las capacidades elegidas suelen repartirse de forma parecida.`,
        pregunta: '¿Quieren que tenga menos peso o ha sido casualidad?',
        acciones: candidatos(c, { capacidad: id }, 2).map(pon),
      })
    }
  }
  const extra = partes.find((p) => !c.capacidades.includes(p.id) && p.principales.length && p.parte >= 0.3)
  if (extra && c.capacidades.length) {
    const cap = CAP[extra.id]
    r.push({
      id: `objetivo:extra-${extra.id}`, tono: 'idea', tema: 'objetivo', estaciones: extra.principales,
      titulo: `También trabajan mucho ${conArticulo(extra.id)}`,
      porque: `Ocupa el ${pct(extra.parte)} del circuito y no está entre los objetivos.`,
      pregunta: '¿Lo añaden a los objetivos o cambian algún ejercicio?',
      acciones: [{ texto: `Incluir ${minuscula(cap.nombre)} en los objetivos`, aplica: (x) => ({ ...x, capacidades: [...x.capacidades, extra.id] }) }],
    })
  }
  if (cumple && !r.length && c.estaciones.length > 2) {
    const l = c.capacidades.map(conArticulo)
    r.push({
      id: 'objetivo:bien', tono: 'bien', tema: 'objetivo', estaciones: [], acciones: [],
      titulo: 'Los ejercicios responden al objetivo', porque: `Hay estaciones pensadas para todo lo que se propusieron: ${lista(l)}.`,
    })
  }
  return r
}

const variedad: Regla = (c) => {
  const r: Observacion[] = []
  const veces = new Map<string, Estacion[]>()
  for (const s of c.estaciones) veces.set(s.ejercicio, [...(veces.get(s.ejercicio) ?? []), s])
  for (const [id, l] of veces) if (l.length > 1) {
    const e = ejercicioDe(l[0])
    r.push({
      id: `variedad:repite-${id}`, tono: 'idea', tema: 'variedad', estaciones: l.map((s) => s.id),
      titulo: `${e.nombre} aparece ${l.length} veces`,
      porque: 'Repetir ayuda a mejorar una técnica concreta. Si no es eso lo que buscan, otro ejercicio de la misma capacidad da variedad.',
      pregunta: '¿Por qué repiten este ejercicio?',
      acciones: candidatos(c, { capacidad: e.capacidad, enLugarDe: l.at(-1)!.id }, 2).map((x) => cambiaPor(l.at(-1)!, x)),
    })
  }
  const patrones = new Map<string, Estacion[]>()
  for (const s of c.estaciones) { const p = ejercicioDe(s).patron; patrones.set(p, [...(patrones.get(p) ?? []), s]) }
  for (const [p, l] of patrones) if (l.length >= 3 && l.length / c.estaciones.length > 0.4 && new Set(l.map((s) => s.ejercicio)).size > 1) {
    const ultima = l.at(-1)!
    r.push({
      id: `variedad:patron-${p}`, tono: 'revisa', tema: 'variedad', estaciones: l.map((s) => s.id),
      titulo: `${l.length} estaciones muy parecidas`,
      porque: `${lista(l.map(nombre))} repiten el mismo tipo de movimiento. Cambiar alguna reparte mejor el esfuerzo.`,
      pregunta: '¿Qué aporta cada una que no aporten las otras?',
      acciones: candidatos(c, { capacidad: ejercicioDe(ultima).capacidad, enLugarDe: ultima.id }, 2).map((x) => cambiaPor(ultima, x)),
    })
  }
  if (!r.length && c.estaciones.length >= 5 && patrones.size >= c.estaciones.length * 0.7) r.push({
    id: 'variedad:bien', tono: 'bien', tema: 'variedad', estaciones: [], acciones: [],
    titulo: 'Hay variedad de movimientos', porque: `Combinan ${patrones.size} tipos de movimiento distintos en ${c.estaciones.length} estaciones.`,
  })
  return r
}

const musculos: Regla = (c) => {
  const r: Observacion[] = []
  const n = c.estaciones.length
  if (n < 2) return r
  const pares: { a: Estacion; b: Estacion; m: MusculoId[]; intensas: boolean }[] = []
  for (let i = 0; i < (enBucle(c) ? n : n - 1); i++) {
    const a = c.estaciones[i]
    const b = c.estaciones[(i + 1) % n]
    const x = choque(ejercicioDe(a), ejercicioDe(b))
    if (x.musculos.length || x.intensas) pares.push({ a, b, m: x.musculos, intensas: x.intensas })
  }
  const nuevo = ordenAlterno(c)
  const reordena: Accion[] = nuevo ? [{
    texto: 'Reordenar para alternar',
    aplica: (x) => ({ ...x, estaciones: nuevo.map((s) => x.estaciones.find((y) => y.id === s.id)!).filter(Boolean) }),
  }] : []
  const cargados = pares.filter((p) => p.m.length)
  if (cargados.length) {
    const p = cargados[0]
    const otros = cargados.length - 1
    r.push({
      id: 'musculos:seguidos', tono: 'revisa', tema: 'musculos', estaciones: [...new Set(cargados.flatMap((x) => [x.a.id, x.b.id]))],
      titulo: `${nombre(p.a)} y ${minuscula(nombre(p.b))} van seguidas y cargan ${lista(p.m.map(corto))}`,
      porque: `Si dos estaciones seguidas usan los mismos músculos, no llegan a recuperarse y la técnica empeora.${otros ? ` Ocurre en ${otros === 1 ? 'otra pareja' : `otras ${otros} parejas`} de estaciones.` : ''}`,
      pregunta: '¿Buscan cansar esa zona a propósito?', acciones: reordena,
    })
  }
  const duras = pares.filter((p) => p.intensas)
  const pausa = c.estaciones.length ? Math.max(...c.estaciones.map((s) => s.descanso)) : 0
  if (duras.length && pausa < 30) {
    const p = duras[0]
    r.push({
      id: 'esfuerzo:seguidas', tono: 'revisa', tema: 'esfuerzo', estaciones: [...new Set(duras.flatMap((x) => [x.a.id, x.b.id]))],
      titulo: `Dos estaciones muy intensas seguidas: ${minuscula(nombre(p.a))} y ${minuscula(nombre(p.b))}`,
      porque: 'Entre dos esfuerzos altos el corazón y los pulmones necesitan bajar el ritmo. Una estación de técnica, equilibrio o fuerza suave en medio lo permite.',
      pregunta: '¿Cómo van a recuperarse entre las dos?',
      acciones: [...reordena, { texto: 'Descansar 30 s entre estaciones', aplica: (x) => ({ ...x, estaciones: x.estaciones.map((s) => ({ ...s, descanso: Math.max(30, s.descanso) })) }) }],
    })
  }
  if (!cargados.length && !duras.length && n >= 4) r.push({
    id: 'musculos:bien', tono: 'bien', tema: 'musculos', estaciones: [], acciones: [],
    titulo: 'El orden deja recuperar', porque: 'Ninguna estación carga los mismos músculos que la siguiente.',
  })

  // Equilibrio entre zonas y entre empujar y tirar, solo cuando la fuerza es una parte importante del circuito.
  const fuerza = repartoCapacidades(c).find((p) => p.id === 'fuerza')?.parte ?? 0
  if (n >= 4 && fuerza >= 0.4) {
    const z = repartoZonas(c)
    const [mayor, v] = (Object.entries(z) as [Zona, number][]).sort((a, b) => b[1] - a[1])[0]
    const vacia = (Object.entries(z) as [Zona, number][]).find(([, x]) => x < 0.06)
    if (v > 0.68 || vacia) {
      const falta = vacia?.[0] ?? (Object.entries(z) as [Zona, number][]).sort((a, b) => a[1] - b[1])[0][0]
      r.push({
        id: `musculos:zona-${falta}`, tono: 'idea', tema: 'musculos', estaciones: [],
        titulo: vacia ? `Ninguna estación trabaja de forma principal: ${minuscula(ZONAS[falta])}` : `El ${pct(v)} del trabajo se concentra en: ${minuscula(ZONAS[mayor])}`,
        porque: 'Un circuito general de fuerza reparte el trabajo entre piernas, tronco y brazos. Si el objetivo es una zona concreta, basta con explicarlo.',
        pregunta: '¿Es un circuito general o centrado en una zona?',
        acciones: candidatos(c, { zona: falta, filtro: (e) => e.capacidad === 'fuerza' }).map(pon),
      })
    }
    const empujes = c.estaciones.filter((s) => ejercicioDe(s).patron === 'empuje')
    if (empujes.length >= 2 && !c.estaciones.some((s) => ejercicioDe(s).patron === 'traccion')) r.push({
      id: 'musculos:tirar', tono: 'idea', tema: 'musculos', estaciones: empujes.map((s) => s.id),
      titulo: 'Mucho empujar y nada de tirar',
      porque: 'Los empujes trabajan pecho y tríceps. Las tracciones trabajan la espalda y los bíceps, y juntas equilibran el hombro.',
      pregunta: '¿Tienen material para añadir una tracción?',
      acciones: candidatos(c, { filtro: (e) => e.patron === 'traccion' || e.id === 'superman' }, 2).map(pon),
    })
  }
  return r
}

const esfuerzo: Regla = (c) => {
  const r: Observacion[] = []
  const et = etapaDosis(c.etapa)
  const comun = FORMATO[c.formato].medida === 'tiempo'
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    const t = trabajoDe(s)
    const [a, b] = dosisEnSegundos(e, et)
    const suave = e.esfuerzo === 1 && e.impacto === 0 && e.capacidad !== 'fuerza'
    const tope = suave ? b * 2.2 : Math.max(b * 1.35, b + 8)
    const enReps = s.medida === 'repeticiones'
    const una = segundosPorRepeticion(e) / (e.dosis.porLado ? 2 : 1)
    if (t > tope) {
      const ajusta: Accion = enReps
        ? { texto: `Dejar ${e.dosis[et][1]} repeticiones`, aplica: (x) => cambia(x, s.id, { repeticiones: e.dosis[et][1] }) }
        : comun && c.estaciones.length > 1
          ? { texto: `Trabajar ${a5(Math.max(15, b))} s en todas`, aplica: (x) => igualaTiempos(x, a5(Math.max(15, b)), Math.max(...x.estaciones.map((y) => y.descanso))) }
          : { texto: `Dejar ${a5(b)} s`, aplica: (x) => cambia(x, s.id, { trabajo: a5(b) }) }
      r.push({
        id: `esfuerzo:largo-${e.id}`, tono: 'revisa', tema: 'esfuerzo', estaciones: [s.id],
        titulo: enReps ? `${s.repeticiones} repeticiones de ${minuscula(e.nombre)} son muchas` : `${t} s seguidos de ${minuscula(e.nombre)} es mucho tiempo`,
        porque: `La orientación para esta etapa es de ${textoDosis(e, et)}. A partir de ahí suele perderse la técnica.`,
        pregunta: '¿Van a hacer pausas dentro de la estación?',
        acciones: [ajusta, ...candidatos(c, { capacidad: e.capacidad, enLugarDe: s.id, filtro: (x) => dosisEnSegundos(x, et)[1] >= t * 0.85 }, 2).map((x) => cambiaPor(s, x))],
      })
    } else if (!enReps && e.dosis.por === 'repeticiones' && t < una * 0.9) {
      r.push({
        id: `esfuerzo:corto-${e.id}`, tono: 'revisa', tema: 'esfuerzo', estaciones: [s.id],
        titulo: `En ${t} s no da tiempo a completar ${minuscula(e.nombre)}`,
        porque: `Cada repetición, con la vuelta caminando, ocupa unos ${Math.round(una)} s.`,
        pregunta: '¿Cuántas veces quieren que lo haga cada persona?',
        acciones: candidatos(c, { capacidad: e.capacidad, enLugarDe: s.id, filtro: (x) => segundosPorRepeticion(x) < t / 2 }, 2).map((x) => cambiaPor(s, x)),
      })
    } else if (!enReps && e.capacidad === 'flexibilidad' && t < a * 0.8) {
      r.push({
        id: `esfuerzo:corto-${e.id}`, tono: 'idea', tema: 'esfuerzo', estaciones: [s.id],
        titulo: `${e.nombre}: ${t} s se quedan cortos`,
        porque: `Un estiramiento mantenido necesita unos segundos para notarse. La orientación es de ${textoDosis(e, et)}.`,
        acciones: comun ? [] : [{ texto: `Poner ${a5(a)} s`, aplica: (x) => cambia(x, s.id, { trabajo: a5(a) }) }],
      })
    }
  }

  const rapidas = c.estaciones.filter((s) => ejercicioDe(s).capacidad === 'velocidad' && ejercicioDe(s).esfuerzo === 3)
  const pesoVelocidad = repartoCapacidades(c).find((p) => p.id === 'velocidad')?.parte ?? 0
  // Si la velocidad es solo una parte del circuito, las estaciones suaves de alrededor ya dejan recuperar.
  const escasas = pesoVelocidad < 0.4 ? [] : rapidas.filter((s) => s.descanso < trabajoDe(s) * 1.2)
  if (escasas.length) {
    r.push({
      id: 'esfuerzo:velocidad', tono: 'revisa', tema: 'esfuerzo', estaciones: escasas.map((s) => s.id),
      titulo: 'La velocidad necesita más descanso',
      porque: 'Los esfuerzos muy rápidos gastan una energía que tarda en recuperarse. Con poca pausa dejan de ser velocidad y se convierten en resistencia.',
      pregunta: '¿Podrán correr igual de rápido en el último intento que en el primero?',
      acciones: [{
        texto: 'Trabajar 15 s y descansar 40 s',
        aplica: (x) => (FORMATO[x.formato].medida === 'tiempo' ? igualaTiempos(x, 15, 40)
          : { ...x, estaciones: x.estaciones.map((s) => (escasas.some((y) => y.id === s.id) ? { ...s, medida: 'tiempo', trabajo: 15, descanso: 40 } : s)) }),
      }],
    })
  }

  if (c.estaciones.length > 2) {
    const medio = c.estaciones.reduce((a, s) => a + ejercicioDe(s).esfuerzo, 0) / c.estaciones.length
    const trabajo = c.estaciones.reduce((a, s) => a + trabajoDe(s), 0)
    const pausa = c.estaciones.reduce((a, s) => a + s.descanso, 0)
    const razon = pausa / trabajo
    const minimo = et === 'primaria' ? 0.6 : 0.4
    if (medio >= 1.8 && razon < minimo && FORMATO[c.formato].turnos === 1) r.push({
      id: 'esfuerzo:poca-pausa', tono: 'revisa', tema: 'esfuerzo', estaciones: [],
      titulo: 'Poco descanso para la intensidad que piden',
      porque: `Por cada minuto de trabajo hay ${Math.round(razon * 60)} s de pausa. En la escuela conviene que el descanso permita repetir con buena técnica y hablar entre estaciones.`,
      pregunta: '¿Todo el grupo podrá acabar con buena técnica?',
      acciones: [{ texto: `Subir el descanso a ${a5(trabajo / c.estaciones.length)} s`, aplica: (x) => ({ ...x, estaciones: x.estaciones.map((s) => ({ ...s, descanso: Math.max(s.descanso, a5(trabajo / x.estaciones.length)) })) }) }],
    })
    else if (c.capacidades.includes('resistencia') && razon > 1.8 && c.formato !== 'intervalico') r.push({
      id: 'esfuerzo:mucha-pausa', tono: 'idea', tema: 'esfuerzo', estaciones: [],
      titulo: 'El descanso es muy largo para trabajar la resistencia',
      porque: 'La resistencia mejora manteniendo el esfuerzo. Con pausas que duplican el trabajo, el cuerpo se recupera del todo cada vez.',
      pregunta: '¿Prefieren un circuito interválico?',
      acciones: [{ texto: 'Igualar trabajo y descanso', aplica: (x) => ({ ...x, estaciones: x.estaciones.map((s) => ({ ...s, descanso: a5(trabajoDe(s)) })) }) }],
    })
    else if (!escasas.length && razon >= minimo) r.push({
      id: 'esfuerzo:bien', tono: 'bien', tema: 'esfuerzo', estaciones: [], acciones: [],
      titulo: 'El descanso está bien pensado', porque: 'La pausa permite llegar a la siguiente estación en condiciones de moverse bien.',
    })
  }
  return r
}
export function textoDosis(e: Ejercicio, et: 'primaria' | 'eso'): string {
  const [a, b] = e.dosis[et]
  return `${a === b ? a : `${a} a ${b}`} ${e.dosis.por === 'tiempo' ? 's' : 'repeticiones'}${e.dosis.porLado ? ' por lado' : ''}`
}

const seguridad: Regla = (c) => {
  const r: Observacion[] = []
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    if (!e.etapas.includes(c.etapa)) r.push({
      id: `seguridad:etapa-${e.id}`, tono: 'seguridad', tema: 'seguridad', estaciones: [s.id],
      titulo: `${e.nombre} se recomienda a partir de ${ETAPA[e.etapas[0]].nombre}`,
      porque: 'Pide más fuerza o control del que suele tener el alumnado de la etapa elegida.',
      acciones: candidatos(c, { capacidad: e.capacidad, enLugarDe: s.id }, 2).map((x) => cambiaPor(s, x)),
    })
  }
  const saltos = c.estaciones.filter((s) => ejercicioDe(s).impacto === 2)
  const n = c.estaciones.length
  const seguidos = c.estaciones.some((s, i) => ejercicioDe(s).impacto === 2 && n > 1 && ejercicioDe(c.estaciones[(i + 1) % n]).impacto === 2 && (i + 1 < n || enBucle(c)))
  if (saltos.length >= 3 || (seguidos && saltos.length > 1)) {
    const ultima = saltos.at(-1)!
    r.push({
      id: 'seguridad:impacto', tono: 'seguridad', tema: 'seguridad', estaciones: saltos.map((s) => s.id),
      titulo: saltos.length >= 3 ? `${saltos.length} estaciones de saltos exigentes` : 'Dos estaciones de saltos exigentes seguidas',
      porque: 'Caer de un salto carga tobillos y rodillas, y con el cansancio se amortigua peor. Mejor pocos saltos, separados y de calidad.',
      pregunta: '¿Cuántos saltos hará en total cada persona?',
      acciones: candidatos(c, { capacidad: ejercicioDe(ultima).capacidad, enLugarDe: ultima.id, impactoMax: 1 }, 2).map((x) => cambiaPor(ultima, x)),
    })
  }
  if (c.estaciones.length && c.calentamiento < 4) r.push({
    id: 'seguridad:calentamiento', tono: 'seguridad', tema: 'seguridad', estaciones: [],
    titulo: c.calentamiento ? 'El calentamiento es muy corto' : 'Falta el calentamiento',
    porque: 'Entre 5 y 10 minutos de movilidad y carrera suave preparan músculos, articulaciones y corazón para el esfuerzo.',
    acciones: [{ texto: 'Poner 6 minutos', aplica: (x) => ({ ...x, calentamiento: 6 }) }],
  })
  if (c.estaciones.length && !c.calma) r.push({
    id: 'seguridad:calma', tono: 'idea', tema: 'seguridad', estaciones: [],
    titulo: 'Falta la vuelta a la calma',
    porque: 'Unos minutos suaves al final ayudan a bajar pulsaciones, y son un buen momento para comentar cómo ha ido.',
    acciones: [{ texto: 'Poner 4 minutos', aplica: (x) => ({ ...x, calma: 4 }) }],
  })
  const pista = revisaPista(c)
  if (pista.length) {
    const solapes = pista.filter((p) => p.tipo === 'solape')
    const cabe = PISTAS.find((p) => p.largo > c.pista.largo && !revisaPista({ ...c, pista: p, estaciones: c.estaciones.map(({ pista: _, ...s }) => s) }).length)
      ?? [...PISTAS].reverse().find((p) => p.largo > c.pista.largo && !revisaPista({ ...c, pista: p, estaciones: c.estaciones.map(({ pista: _, ...s }) => s) }).length)
    const recoloca: Accion = {
      texto: 'Colocar automáticamente',
      aplica: (x) => { const d = distribuye(x); return { ...x, estaciones: x.estaciones.map((s) => ({ ...s, pista: d.get(s.id) })) } },
    }
    const auto = recoloca.aplica(c)
    r.push({
      id: `seguridad:${solapes.length ? 'solape' : 'fuera'}`, tono: 'seguridad', tema: 'seguridad', estaciones: [...new Set(pista.flatMap((p) => p.estaciones))],
      titulo: solapes.length ? 'Hay estaciones que se pisan' : 'Hay estaciones fuera de la pista',
      porque: 'Cada estación necesita su espacio para que nadie choque ni reciba un balón de otro grupo.',
      acciones: [
        ...(revisaPista(auto).length ? [] : [recoloca]),
        ...(cabe && revisaPista(auto).length ? [{ texto: `Usar ${minuscula(cabe.nombre)} (${cabe.largo} × ${cabe.ancho} m)`, aplica: (x: Circuito) => ({ ...x, pista: { largo: cabe.largo, ancho: cabe.ancho }, estaciones: x.estaciones.map(({ pista: _, ...s }) => s) }) }] : []),
      ],
    })
  }
  return r
}

const organizacion: Regla = (c) => {
  const r: Observacion[] = []
  const n = c.estaciones.length
  if (!n) return r
  const t = tiempos(c)
  const sobra = t.total / 60 - c.disponible
  if (sobra > 0.5) {
    const acciones: Accion[] = []
    if (c.rondas > 1) acciones.push({ texto: `Hacer ${c.rondas - 1 === 1 ? '1 ronda' : `${c.rondas - 1} rondas`}`, aplica: (x) => ({ ...x, rondas: x.rondas - 1 }) })
    if (n > 4) acciones.push({ texto: `Quitar ${minuscula(nombre(c.estaciones.at(-1)!))}`, aplica: (x) => quita(x, x.estaciones.at(-1)!.id) })
    r.push({
      id: 'organizacion:tiempo', tono: 'revisa', tema: 'organizacion', estaciones: [], acciones,
      titulo: `Se pasan ${min(sobra * 60)} del tiempo disponible`,
      porque: `El circuito completo dura ${min(t.total)} y cuentan con ${c.disponible}. Reserven también un rato para explicar y recoger.`,
      pregunta: '¿Qué quitarían sin perder el objetivo?',
    })
  } else if (t.total / 60 < c.disponible * 0.5 && n >= 4) r.push({
    id: 'organizacion:sobra', tono: 'idea', tema: 'organizacion', estaciones: [],
    titulo: `Quedan ${min((c.disponible * 60) - t.total)} libres`,
    porque: 'Pueden añadir una ronda, dar más tiempo a la explicación o dejar un rato para la coevaluación.',
    acciones: c.rondas < 3 ? [{ texto: 'Añadir una ronda', aplica: (x) => ({ ...x, rondas: x.rondas + 1 }) }] : [],
  })
  if (c.organizacion === 'rotacion') {
    const sitios = c.estaciones.reduce((a, s) => a + s.personas, 0)
    if (c.participantes > sitios) {
      const k = reparto(c.participantes, n)
      r.push({
        id: 'organizacion:sitios', tono: 'revisa', tema: 'organizacion', estaciones: [],
        titulo: `Faltan sitios para ${c.participantes - sitios === 1 ? '1 persona' : `${c.participantes - sitios} personas`}`,
        porque: `Son ${c.participantes} y en las estaciones caben ${sitios} a la vez.`,
        pregunta: '¿Qué harán las personas que esperan?',
        acciones: [{ texto: `Poner ${k} por estación`, aplica: (x) => ({ ...x, estaciones: x.estaciones.map((s) => ({ ...s, personas: ejercicioDe(s).personas === 2 && k % 2 ? k + 1 : k })) }) }],
      })
    } else if (c.participantes < n) r.push({
      id: 'organizacion:vacias', tono: 'idea', tema: 'organizacion', estaciones: [], acciones: [],
      titulo: 'Hay más estaciones que personas', porque: 'Algunas estaciones quedarán vacías en cada cambio.',
    })
    const tt = c.estaciones.map(trabajoDe)
    if (Math.max(...tt) - Math.min(...tt) > 10 && FORMATO[c.formato].medida === 'tiempo') r.push({
      id: 'organizacion:tiempos', tono: 'idea', tema: 'organizacion', estaciones: [],
      titulo: 'Las estaciones no duran lo mismo',
      porque: 'En una rotación todos los grupos cambian a la vez. Quien termina antes tendrá que esperar a la estación más larga.',
      pregunta: '¿Qué hará el grupo que termina antes?',
      acciones: [{ texto: `Igualar a ${a5(tt.reduce((a, b) => a + b, 0) / n)} s`, aplica: (x) => igualaTiempos(x, a5(tt.reduce((a, b) => a + b, 0) / n), Math.max(...x.estaciones.map((s) => s.descanso))) }],
    })
  } else {
    const plaza = Math.min(...c.estaciones.map((s) => s.personas))
    if (c.participantes > plaza) r.push({
      id: 'organizacion:tandas', tono: 'idea', tema: 'organizacion', estaciones: [],
      titulo: `Son ${c.participantes} y cada estación es para ${plaza}`,
      porque: 'Si todas las personas van a la vez, no caben en la misma estación. Pueden hacer tandas o repartirse por grupos.',
      acciones: [{ texto: 'Rotar por grupos', aplica: (x) => ({ ...x, organizacion: 'rotacion' }) }],
    })
  }
  for (const s of c.estaciones) {
    const e = ejercicioDe(s)
    if (e.personas === 2 && s.personas % 2) r.push({
      id: `organizacion:pareja-${s.id}`, tono: 'revisa', tema: 'organizacion', estaciones: [s.id],
      titulo: `${e.nombre} es en pareja y hay ${s.personas} ${s.personas === 1 ? 'persona' : 'personas'}`,
      porque: 'Alguien se queda sin pareja. Un trío que rota también funciona, si lo organizan antes.',
      acciones: [{ texto: `Poner ${s.personas + 1} personas`, aplica: (x) => cambia(x, s.id, { personas: s.personas + 1 }) }],
    })
  }
  const colas = c.estaciones.filter((s) => esRecorrido(ejercicioDe(s)) && puestosDe(c, s) / carrilesDe(c, s) > 3)
  if (colas.length) r.push({
    id: 'organizacion:cola', tono: 'idea', tema: 'organizacion', estaciones: colas.map((s) => s.id),
    titulo: `Habrá que esperar turno en ${lista(colas.map((s) => minuscula(nombre(s))))}`,
    porque: 'En los recorridos sale una persona cada vez. Quien espera puede observar la técnica, contar o animar.',
    pregunta: '¿Qué tarea tendrá quien espera?', acciones: [],
  })
  return r
}

const material: Regla = (c) => {
  const r: Observacion[] = []
  const total = materialTotal(c)
  for (const m of total.filter((x) => x.falta)) {
    const s = c.estaciones.find((x) => x.id === m.estaciones[0])!
    const e = ejercicioDe(s)
    r.push({
      id: `material:${m.id}`, tono: 'revisa', tema: 'material', estaciones: m.estaciones,
      titulo: `Necesitan ${minuscula(MAT[m.id].plural)} y no están en su lista`,
      porque: MAT[m.id].alternativa ? `Lo pide ${minuscula(e.nombre)}. Alternativa: ${minuscula(MAT[m.id].alternativa!)}` : `Lo pide ${minuscula(e.nombre)}.`,
      acciones: candidatos(c, { capacidad: e.capacidad, enLugarDe: s.id }, 2).map((x) => cambiaPor(s, x)),
    })
  }
  if (total.length >= 7) r.push({
    id: 'material:mucho', tono: 'idea', tema: 'material', estaciones: [], acciones: [],
    titulo: `${total.length} tipos de material para montar`,
    porque: 'Cuanto más material, más tiempo de montaje y de recogida. Repartan responsables o reutilicen el mismo en varias estaciones.',
    pregunta: '¿Quién coloca y quién recoge cada cosa?',
  })
  if (c.estaciones.length > 3 && !total.length) r.push({
    id: 'material:bien', tono: 'bien', tema: 'material', estaciones: [], acciones: [],
    titulo: 'No necesita material', porque: 'Se puede hacer en cualquier espacio y empezar enseguida.',
  })
  return r
}

const REGLAS: Regla[] = [seguridad, objetivo, musculos, esfuerzo, variedad, organizacion, material]
const ORDEN: Tono[] = ['seguridad', 'revisa', 'idea', 'bien']

export function analiza(c: Circuito): Observacion[] {
  if (!c.estaciones.length) return []
  return REGLAS.flatMap((f) => f(c)).sort((a, b) => ORDEN.indexOf(a.tono) - ORDEN.indexOf(b.tono))
}

/** Preguntas para preparar la presentación del circuito a la clase. */
export function preguntasDefensa(c: Circuito): string[] {
  if (!c.estaciones.length) return []
  const l: string[] = []
  const partes = repartoCapacidades(c)
  const primera = ejercicioDe(c.estaciones[0])
  const ultima = ejercicioDe(c.estaciones.at(-1)!)
  if (c.capacidades.length) l.push(`¿En qué estación se trabaja más ${conArticulo(c.capacidades[0])} y cómo lo notará quien la haga?`)
  if (c.estaciones.length > 2) l.push(`¿Por qué empiezan con ${minuscula(primera.nombre)} y terminan con ${minuscula(ultima.nombre)}?`)
  const dura = [...c.estaciones].sort((a, b) => ejercicioDe(b).esfuerzo + ejercicioDe(b).nivel - ejercicioDe(a).esfuerzo - ejercicioDe(a).nivel)[0]
  l.push(`¿Qué versión más sencilla ofrecerán en ${minuscula(nombre(dura))}?`)
  l.push('¿Qué indicación de seguridad darán antes de empezar?')
  if (partes.length > 1) l.push(`Si solo tuvieran la mitad del tiempo, ¿qué estaciones dejarían?`)
  if (c.estaciones.some((s) => materialDe(ejercicioDe(s)).length)) l.push('¿Cómo organizarán el montaje y la recogida del material?')
  return l
}
