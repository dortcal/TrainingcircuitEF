import { describe, expect, it } from 'vitest'
import { analiza, preguntasDefensa } from '../src/dominio/circuitos/analisis'
import { guion, materialTotal, repartoCapacidades, repartoZonas, tiempos, trabajoDe } from '../src/dominio/circuitos/calculo'
import { EJEMPLOS } from '../src/dominio/circuitos/ejemplos'
import { FORMATOS } from '../src/dominio/circuitos/formatos'
import {
  anade, cambia, cambiaFormato, copiaDe, duplica, LIMITES, mueve, nuevoCircuito, quita, sustituye,
} from '../src/dominio/circuitos/operaciones'
import { distribuye, plano, revisaPista } from '../src/dominio/circuitos/pista'
import { candidatos } from '../src/dominio/circuitos/sugerencias'
import type { Circuito } from '../src/dominio/circuitos/tipos'
import { EJ, EJERCICIOS } from '../src/dominio/ejercicios'

const con = (ids: string[], datos: Partial<Circuito> = {}) =>
  ids.reduce((c, id) => anade(c, id), nuevoCircuito({ participantes: ids.length * 4, ...datos }))
const ids = (c: Circuito) => c.estaciones.map((s) => s.ejercicio)
const avisos = (c: Circuito) => analiza(c).map((o) => o.id)

describe('operaciones', () => {
  const base = con(['sentadilla', 'flexiones-rodillas', 'saltos-tijera'])

  it('añade, mueve, duplica y quita sin tocar el circuito original', () => {
    const antes = JSON.stringify(base)
    expect(ids(mueve(base, 0, 2))).toEqual(['flexiones-rodillas', 'saltos-tijera', 'sentadilla'])
    const d = duplica(base, base.estaciones[0].id)
    expect(ids(d)).toEqual(['sentadilla', 'sentadilla', 'flexiones-rodillas', 'saltos-tijera'])
    expect(new Set(d.estaciones.map((s) => s.id)).size).toBe(4)
    expect(ids(quita(base, base.estaciones[1].id))).toEqual(['sentadilla', 'saltos-tijera'])
    expect(JSON.stringify(base)).toBe(antes)
  })
  it('mantiene los valores dentro de sus límites', () => {
    const c = cambia(base, base.estaciones[0].id, { trabajo: 9999, descanso: -4, personas: 0, repeticiones: Number.NaN })
    expect(c.estaciones[0]).toMatchObject({ trabajo: LIMITES.trabajo[1], descanso: 0, personas: 1, repeticiones: 1 })
  })
  it('no pasa del máximo de estaciones ni admite ejercicios que no existen', () => {
    const lleno = EJERCICIOS.slice(0, 20).reduce((c, e) => anade(c, e.id), nuevoCircuito())
    expect(lleno.estaciones).toHaveLength(LIMITES.estaciones[1])
    expect(anade(base, 'no-existe')).toBe(base)
  })
  it('los ejercicios en pareja reciben un número par de personas', () => {
    const c = cambia(base, base.estaciones[2].id, { personas: 5 })
    expect(sustituye(c, c.estaciones[2].id, 'sombra-espejo').estaciones[2].personas).toBe(6)
  })
  it('cambiar de formato conserva ejercicios, orden, personas y notas', () => {
    const c = cambia(base, base.estaciones[1].id, { notas: 'Rodillas en la colchoneta', personas: 6 })
    for (const f of FORMATOS) {
      const x = cambiaFormato(c, f.id)
      expect(ids(x)).toEqual(ids(c))
      expect(x.estaciones[1]).toMatchObject({ notas: 'Rodillas en la colchoneta', personas: 6 })
      expect(x.organizacion).toBe(f.organizacion)
    }
  })
  it('una copia es independiente y tiene identificadores nuevos', () => {
    const c = copiaDe(base, { nombre: 'Copia' })
    expect(c.id).not.toBe(base.id)
    expect(c.estaciones.some((s) => base.estaciones.some((b) => b.id === s.id))).toBe(false)
    expect(ids(c)).toEqual(ids(base))
  })
})

describe('tiempos', () => {
  it('suma preparación, trabajo, descansos, rondas, calentamiento y calma', () => {
    const c = con(['sentadilla', 'flexiones-rodillas', 'saltos-tijera'], { formato: 'tiempo', rondas: 2, descansoRonda: 90, calentamiento: 6, calma: 4 })
    const e = c.estaciones[0]
    const ronda = 3 * e.trabajo + 2 * e.descanso
    expect(tiempos(c).practica).toBe(10 + 2 * ronda + 90)
    expect(tiempos(c).total).toBe(10 + 2 * ronda + 90 + 600)
    expect(tiempos(c).trabajo).toBe(6 * e.trabajo)
  })
  it('en una rotación manda la estación más larga', () => {
    const c = con(['sentadilla', 'saltos-tijera'])
    const largo = cambia(c, c.estaciones[0].id, { trabajo: 60 })
    expect(guion(largo).filter((t) => t.tipo === 'trabajo').map((t) => t.segundos)).toEqual([60, 60])
  })
  it('todos a la vez y por repeticiones: cada estación dura lo suyo y espera al grupo', () => {
    const c = con(['sentadilla', 'flexiones-rodillas'], { formato: 'repeticiones', organizacion: 'simultaneo', rondas: 1 })
    const t = guion(c).filter((x) => x.tipo === 'trabajo')
    expect(t.map((x) => x.segundos)).toEqual(c.estaciones.map(trabajoDe))
    expect(t.every((x) => x.abierto)).toBe(true)
  })
  it('por parejas hay dos turnos con su cambio', () => {
    const t = guion(con(['sentadilla'], { formato: 'parejas', rondas: 1, calentamiento: 0, calma: 0 })).map((x) => x.tipo)
    expect(t).toEqual(['preparacion', 'trabajo', 'cambio', 'trabajo'])
  })
})

describe('repartos y material', () => {
  it('las partes suman el circuito entero', () => {
    for (const { circuito: c } of EJEMPLOS) {
      expect(repartoCapacidades(c).reduce((s, p) => s + p.parte, 0)).toBeCloseTo(1, 6)
      const z = repartoZonas(c)
      expect(z.superior + z.tronco + z.inferior).toBeCloseTo(1, 6)
    }
  })
  it('cuenta el material según las personas de cada estación y avisa de lo que falta', () => {
    const c = con(['sentadilla-balon', 'plancha-frontal'], { material: ['colchoneta'] })
    expect(materialTotal(c)).toMatchObject([
      { id: 'balon-medicinal', n: 4, falta: true },
      { id: 'colchoneta', n: 4, falta: false },
    ].sort((a, b) => materialTotal(c).findIndex((m) => m.id === a.id) - materialTotal(c).findIndex((m) => m.id === b.id)))
    expect(avisos(c)).toContain('material:balon-medicinal')
  })
})

describe('plano de la pista', () => {
  it('coloca los ejemplos sin solapes ni estaciones fuera', () => {
    for (const { circuito: c } of EJEMPLOS) expect(revisaPista(c), c.nombre).toEqual([])
  })
  it('respeta lo que se coloca a mano y detecta los choques', () => {
    const c = con(['sentadilla', 'saltos-tijera'])
    const p = distribuye(c).get(c.estaciones[0].id)!
    const x = { ...c, estaciones: c.estaciones.map((s) => ({ ...s, pista: p })) }
    expect(plano(x)[1].p).toEqual(p)
    expect(revisaPista(x)[0].tipo).toBe('solape')
    expect(avisos(x)).toContain('seguridad:solape')
  })
})

describe('análisis', () => {
  it('un circuito vacío no recibe observaciones', () => expect(analiza(nuevoCircuito())).toEqual([]))

  it('los circuitos de ejemplo no tienen nada que revisar y caben en su sesión', () => {
    for (const { circuito: c } of EJEMPLOS) {
      const pendientes = analiza(c).filter((o) => o.tono === 'revisa' || o.tono === 'seguridad')
      expect(pendientes.map((o) => o.titulo), c.nombre).toEqual([])
      expect(tiempos(c).total / 60).toBeLessThanOrEqual(c.disponible)
      expect(c.estaciones.every((s) => EJ.get(s.ejercicio)!.etapas.includes(c.etapa)), c.nombre).toBe(true)
    }
  })
  it('detecta un objetivo sin ejercicios y propone candidatos que lo trabajan', () => {
    const c = con(['sentadilla', 'flexiones-rodillas'], { capacidades: ['fuerza', 'velocidad'] })
    const o = analiza(c).find((x) => x.id === 'objetivo:velocidad')!
    expect(o.acciones.length).toBeGreaterThan(0)
    expect(avisos(o.acciones[0].aplica(c))).not.toContain('objetivo:velocidad')
  })
  it('detecta músculos seguidos y el nuevo orden lo resuelve', () => {
    const c = con(['sentadilla', 'zancada-atras', 'flexiones-inclinadas', 'plancha-frontal'], { capacidades: ['fuerza'] })
    const o = analiza(c).find((x) => x.id === 'musculos:seguidos')!
    const nuevo = o.acciones[0].aplica(c)
    expect([...ids(nuevo)].sort()).toEqual([...ids(c)].sort())
    expect(avisos(nuevo)).not.toContain('musculos:seguidos')
  })
  it('pide descanso para la velocidad', () => {
    const c = con(['salida-aceleracion', 'reaccion-colores', 'salida-espaldas'], { capacidades: ['velocidad'], formato: 'tiempo' })
    const o = analiza(c).find((x) => x.id === 'esfuerzo:velocidad')!
    expect(avisos(o.acciones[0].aplica(c))).not.toContain('esfuerzo:velocidad')
  })
  it('avisa de ejercicios para otra etapa, saltos acumulados y falta de calentamiento', () => {
    const c = con(['sentadilla-salto', 'vallas-frontal', 'salto-recepcion'], { etapa: 'ciclo2', calentamiento: 0 })
    expect(avisos(c)).toEqual(expect.arrayContaining(['seguridad:etapa-sentadilla-salto', 'seguridad:impacto', 'seguridad:calentamiento']))
  })
  it('cada cambio propuesto se puede aplicar y deja un circuito válido', () => {
    const c = con(EJERCICIOS.filter((_, i) => i % 9 === 0).map((e) => e.id), { capacidades: ['fuerza', 'flexibilidad'], etapa: 'ciclo2', material: ['cono'], calentamiento: 0, calma: 0, disponible: 10 })
    const todas = analiza(c).flatMap((o) => o.acciones)
    expect(todas.length).toBeGreaterThan(8)
    for (const a of todas) {
      const x = a.aplica(c)
      expect(x.estaciones.every((s) => EJ.has(s.ejercicio)), a.texto).toBe(true)
      expect(() => analiza(x)).not.toThrow()
    }
  })
  it('las sugerencias respetan etapa, material disponible y no repiten ejercicio', () => {
    const c = con(['sentadilla', 'plancha-frontal'], { etapa: 'ciclo2', material: [] })
    for (const e of candidatos(c, { capacidad: 'fuerza' }, 20)) {
      expect(e.etapas).toContain('ciclo2')
      expect(e.material.filter((m) => !m.opcional && m.id !== 'pared')).toEqual([])
      expect(ids(c)).not.toContain(e.id)
    }
  })
  it('las preguntas para defender el circuito hablan de sus ejercicios', () => {
    expect(preguntasDefensa(EJEMPLOS[0].circuito).join(' ')).toContain('sentadilla')
  })
})
