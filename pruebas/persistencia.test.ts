import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EJEMPLOS } from '../src/dominio/circuitos/ejemplos'
import { anade, LIMITES, nuevoCircuito } from '../src/dominio/circuitos/operaciones'
import { colocaEstacion } from '../src/dominio/circuitos/pista'
import { type Circuito, ESQUEMA } from '../src/dominio/circuitos/tipos'
import { NORMA, REFERENCIAS } from '../src/dominio/evaluacion/curriculo'
import { aArchivo, aEnlace, deArchivo, deEnlace } from '../src/persistencia/compartir'
import { lee, PASOS } from '../src/persistencia/migraciones'

/** Lo que tiene que sobrevivir al viaje: todo menos los identificadores, las fechas y el origen. */
const contenido = ({ id: _, creado: _c, modificado: _m, origen: _o, razones: _r, estaciones, ...c }: Circuito) => ({ ...c, estaciones: estaciones.map(({ id: _i, ...s }) => s) })
const conPlano = (c: Circuito) => colocaEstacion(c, c.estaciones[0].id, { x: 6.5, y: 4, giro: 90 })

describe('lectura segura', () => {
  it('rechaza lo que no es un circuito', () => {
    for (const x of [null, 3, 'hola', [], {}, { estaciones: 'x' }]) expect(lee(x)).toBeNull()
  })

  it('corrige valores imposibles y no hereda campos del prototipo', () => {
    const { circuito: c } = lee({ estaciones: [{ ejercicio: 'sentadilla', trabajo: 9999, repeticiones: 'x', personas: -4, notas: 'a'.repeat(900) }], formato: 'constructor', etapa: '__proto__', rondas: Number.NaN, pista: { largo: 1e9, ancho: null }, capacidades: ['fuerza', 'toString', 'fuerza'] })!
    const [s] = c.estaciones
    expect(s.trabajo).toBe(LIMITES.trabajo[1])
    expect(s.personas).toBe(LIMITES.personas[0])
    expect(s.repeticiones).toBe(10)
    expect(s.notas).toHaveLength(400)
    expect(c.formato).toBe('estaciones')
    expect(c.capacidades).toEqual(['fuerza'])
    expect(c.pista.largo).toBe(60)
    expect(Number.isFinite(c.rondas)).toBe(true)
  })

  it('avisa si falta un ejercicio o si el circuito es de una versión posterior, y conserva el resto', () => {
    const { circuito, avisos } = lee({ esquema: ESQUEMA + 1, estaciones: [{ ejercicio: 'no-existe' }, { ejercicio: 'sentadilla' }] })!
    expect(circuito.estaciones.map((s) => s.ejercicio)).toEqual(['sentadilla'])
    expect(avisos).toHaveLength(2)
  })

  it('no repite identificadores de estación', () => {
    const { circuito } = lee({ estaciones: [{ id: 'a', ejercicio: 'sentadilla' }, { id: 'a', ejercicio: 'sentadilla' }] })!
    expect(new Set(circuito.estaciones.map((s) => s.id)).size).toBe(2)
  })

  it('hay un paso de migración para cada versión publicada', () => {
    for (let v = 1; v < ESQUEMA; v++) expect(PASOS[v], `de la versión ${v} a la ${v + 1}`).toBeTypeOf('function')
  })
})

describe('circuitos que viajan', () => {
  it('los ejemplos llegan iguales por enlace y por archivo', () => {
    for (const { circuito } of EJEMPLOS) {
      const c = conPlano(circuito)
      expect(contenido(deEnlace(aEnlace(c))!.circuito), circuito.nombre).toEqual(contenido(c))
      expect(contenido(deArchivo(aArchivo([c]))[0].circuito), circuito.nombre).toEqual(contenido(c))
    }
  })

  it('el enlace cabe en un código QR y solo usa caracteres seguros', () => {
    for (const { circuito } of EJEMPLOS) {
      const datos = aEnlace(conPlano(circuito))
      expect(datos).toMatch(/^[\w-]+$/)
      expect(datos.length, circuito.nombre).toBeLessThan(1400)
    }
  })

  it('un archivo con varios circuitos entra como copias nuevas', () => {
    const l = deArchivo(aArchivo(EJEMPLOS.map((e) => e.circuito)))
    expect(l).toHaveLength(EJEMPLOS.length)
    expect(l.some((x) => EJEMPLOS.some((e) => e.circuito.id === x.circuito.id))).toBe(false)
  })

  it('un enlace cortado o un archivo ajeno no rompen nada', () => {
    const datos = aEnlace(EJEMPLOS[0].circuito)
    for (const x of ['', 'abc', '%%%', datos.slice(0, -20), datos.slice(5)]) expect(deEnlace(x)).toBeNull()
    for (const x of ['', '{', '[]', '{"circuitos":[1,null]}']) expect(deArchivo(x)).toEqual([])
  })
})

describe('circuitos del equipo', () => {
  let m: typeof import('../src/estado/circuitos')
  beforeEach(async () => {
    vi.resetModules()
    vi.stubGlobal('addEventListener', () => {})
    vi.stubGlobal('document', { addEventListener: () => {}, hidden: false })
    vi.stubGlobal('window', globalThis)
    m = await import('../src/estado/circuitos')
    await m.abre()
  })
  const nuevo = () => { const c = anade(nuevoCircuito(), 'sentadilla'); m.guarda(c); return c.id }
  const ejercicios = (id: string) => m.estado.lee().lista.find((c) => c.id === id)?.estaciones.map((s) => s.ejercicio)

  it('sin almacenamiento sigue funcionando y lo dice', () => expect(m.estado.lee()).toMatchObject({ listo: true, permanente: false }))

  it('deshace y rehace paso a paso', () => {
    const id = nuevo()
    m.edita(id, (c) => anade(c, 'plancha-frontal'))
    m.edita(id, (c) => anade(c, 'saltos-tijera'))
    m.deshace(id)
    m.deshace(id)
    expect(ejercicios(id)).toEqual(['sentadilla'])
    m.rehace(id)
    expect(ejercicios(id)).toEqual(['sentadilla', 'plancha-frontal'])
    m.edita(id, (c) => anade(c, 'comba-basica'))
    m.rehace(id)
    expect(ejercicios(id)).toEqual(['sentadilla', 'plancha-frontal', 'comba-basica'])
  })

  it('lo borrado pasa a la papelera y se puede recuperar', () => {
    const id = nuevo()
    m.borra(id)
    expect(ejercicios(id)).toBeUndefined()
    expect(m.estado.lee().papelera.map((b) => b.circuito.id)).toEqual([id])
    m.recupera(id)
    expect(ejercicios(id)).toEqual(['sentadilla'])
    m.borra(id)
    m.borraDelTodo(id)
    expect(m.estado.lee().papelera).toEqual([])
  })
})

it('cada referencia curricular procede de una norma leída en su fuente oficial', () => {
  expect(new Set(REFERENCIAS.map((r) => r.id)).size).toBe(REFERENCIAS.length)
  for (const r of REFERENCIAS) {
    const n = NORMA.get(r.norma)
    expect(n?.leida, r.id).toBe(true)
    expect(n?.etapas, r.id).toContain(r.etapa)
    expect(r.textoLiteral.length, r.id).toBeGreaterThan(20)
    expect(r.evidencia.length, r.id).toBeGreaterThan(20)
  }
})
