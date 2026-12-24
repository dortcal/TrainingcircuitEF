import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { aTexto, deTexto, revisa } from '../herramientas/examenes/formato'
import { dado } from '../src/dominio/examenes/azar'
import {
  ajusta, analiza, califica, cierra, claveDe, conResultado, copiaDe, elige, fichasDe, junta, mismo, montaModelo, nuevoExamen, opcionesDe, otra,
} from '../src/dominio/examenes/examen'
import { preguntasConImagen } from '../src/dominio/examenes/figuras'
import { aTabla } from '../src/dominio/examenes/tabla'
import { BLANCO, DOBLE, type Examen, MAX_LISTA, MAX_PREGUNTAS, type PreguntaTest } from '../src/dominio/examenes/tipos'
import { CURSOS } from '../src/dominio/teoria'
import { abreSobre, cifra, descifra, llaveDatos, nuevaLlave, sella } from '../src/persistencia/cofre'
import { aCopia, aEnlace, deCopia, deEnlace, mezcla } from '../src/persistencia/examenes'

const TEMAS = ['a', 'b', 'c', 'd']
const BANCO: PreguntaTest[] = TEMAS.flatMap((tema) => [...Array(12).keys()].map((i) => ({ id: `eso-1.${tema}.${i}`, tema, texto: `¿${tema}${i}?`, opciones: ['bien', 'mal 1', 'mal 2', 'mal 3'] })))
const examenDe = (n = 20, semilla = 7): Examen => ({ ...nuevoExamen('eso-1', []), semilla, preguntas: elige(BANCO, TEMAS, n, dado(semilla)) })
const hoja = (numero: number, modelo: number, respuestas: number[], cuando = '2026-12-24T10:00:00.000Z') => ({ numero, modelo, respuestas, cuando })
const cuenta = (l: PreguntaTest[]) => TEMAS.map((t) => l.filter((p) => p.tema === t).length)

describe('elegir preguntas', () => {
  it('reparte por igual entre los temas y sin repetir', () => {
    const l = elige(BANCO, TEMAS, 22, dado(3))
    expect(cuenta(l).sort()).toEqual([5, 5, 6, 6])
    expect(new Set(l.map((p) => p.id)).size).toBe(22)
    expect(l.map((p) => p.tema)).toEqual([...l].sort((x, y) => x.tema.localeCompare(y.tema)).map((p) => p.tema))
  })
  it('se queda con las que hay si se piden más', () => expect(elige(BANCO.slice(0, 5), TEMAS, 20, dado(1))).toHaveLength(5))
  it('no pasa del máximo que cabe en la hoja', () => expect(elige(BANCO, TEMAS, 48, dado(1))).toHaveLength(MAX_PREGUNTAS))
  it('al ajustar toca lo mínimo y respeta las escritas a mano', () => {
    const propia: PreguntaTest = { id: 'propia-1', tema: '', texto: '¿Y esta?', opciones: ['sí', 'no', 'a veces', 'nunca'] }
    const l = [...elige(BANCO, TEMAS, 12, dado(2)), propia]
    const mas = ajusta(l, BANCO, TEMAS, 17, dado(4))
    expect(mas).toHaveLength(17)
    for (const p of l) expect(mas).toContain(p)
    const menos = ajusta(l, BANCO, TEMAS, 9, dado(4))
    expect(menos).toHaveLength(9)
    expect(menos).toContain(propia)
    expect(cuenta(menos)).toEqual([2, 2, 2, 2])
    const sinB = ajusta(l, BANCO, ['a', 'c', 'd'], 13, dado(4))
    expect(sinB.some((p) => p.tema === 'b')).toBe(false)
    expect(sinB).toHaveLength(13)
  })
  it('cambia una por otra del mismo tema que no estuviera', () => {
    const l = elige(BANCO, TEMAS, 8, dado(2))
    const q = otra(l, BANCO, l[3].id, dado(9))!
    expect(q.tema).toBe(l[3].tema)
    expect(l).not.toContain(q)
  })
})

describe('modelos', () => {
  it('con la misma semilla sale siempre lo mismo', () => {
    const e = examenDe()
    expect(montaModelo(e, 1)).toEqual(montaModelo(structuredClone(e), 1))
  })
  it('A y B llevan las mismas preguntas en otro orden, y todas conservan sus opciones', () => {
    const e = cierra(examenDe(30))
    expect(fichasDe(e, 1)).not.toEqual(fichasDe(e, 0))
    expect([...fichasDe(e, 1)].sort()).toEqual([...fichasDe(e, 0)].sort())
    for (const m of e.montaje!) for (const l of m.letras) expect([...l].sort()).toEqual([0, 1, 2, 3])
  })
  it('las respuestas correctas se reparten entre las letras y nunca hay tres iguales seguidas', () => {
    for (let s = 0; s < 60; s++) for (const m of [0, 1]) {
      const c = claveDe(examenDe(20, s), m)!
      for (let i = 2; i < c.length; i++) expect(c[i] === c[i - 1] && c[i] === c[i - 2]).toBe(false)
      expect([0, 1, 2, 3].map((k) => c.filter((x) => x === k).length)).toEqual([5, 5, 5, 5])
    }
  })
  it('una vez cerrado no cambia aunque cambien las preguntas del banco', () => {
    const e = cierra(examenDe())
    expect(cierra(e)).toBe(e)
    expect(copiaDe({ ...e, resultados: [hoja(1, 0, [])] }, [e.codigo])).toMatchObject({ montaje: undefined, resultados: [] })
  })
})

describe('notas', () => {
  const e = cierra(examenDe(10))
  const clave = claveDe(e, 0)!
  const con = (cambios: Record<number, number>) => clave.map((c, i) => cambios[i] ?? c)
  it('cuenta aciertos, errores, dobles y blancos', () => {
    expect(califica(e, hoja(1, 0, clave))).toMatchObject({ aciertos: 10, nota: 10 })
    expect(califica(e, hoja(1, 0, con({ 0: (clave[0] + 1) % 4, 1: DOBLE, 2: BLANCO })))).toEqual({ aciertos: 7, errores: 2, blancos: 1, total: 10, nota: 7 })
    expect(califica(e, hoja(1, 0, []))).toMatchObject({ blancos: 10, nota: 0 })
  })
  it('con descuento cada error resta un tercio con cuatro opciones y medio con tres, sin bajar de cero', () => {
    const r = hoja(1, 0, con({ 0: (clave[0] + 1) % 4, 1: (clave[1] + 1) % 4, 2: (clave[2] + 1) % 4, 3: BLANCO }))
    expect(califica({ ...e, descuento: true }, r)!.nota).toBe(5)
    expect(califica({ ...e, descuento: true, opciones: 3 }, r)!.nota).toBe(4.5)
    expect(califica({ ...e, descuento: true }, hoja(1, 0, clave.map((c) => (c + 1) % 4)))!.nota).toBe(0)
  })
  it('una pregunta anulada deja de contar en los dos modelos', () => {
    const ficha = fichasDe(e, 0)[4]
    const x = { ...e, anuladas: [ficha] }
    expect(califica(x, hoja(1, 0, con({ 4: BLANCO })))).toMatchObject({ aciertos: 9, total: 9, nota: 10 })
    const b = claveDe(e, 1)!
    expect(califica(x, hoja(2, 1, b.map((c, i) => (fichasDe(e, 1)[i] === ficha ? (c + 1) % 4 : c))))!.nota).toBe(10)
  })
  it('el análisis une los dos modelos y dice qué opción se ha elegido', () => {
    const b = claveDe(e, 1)!
    const lugarB = fichasDe(e, 1).indexOf(fichasDe(e, 0)[0])
    const mala = montaModelo(e, 0).letras[0].indexOf(2)
    const x = [hoja(1, 0, con({ 0: mala })), hoja(2, 1, b)].reduce(conResultado, e)
    const f = analiza(x)[0]
    expect(f).toMatchObject({ hojas: 2, aciertos: 1, lugar: `A1 · B${lugarB + 1}`, elegidas: [1, 0, 1, 0] })
  })
  it('la tabla se abre en una hoja de cálculo en español', () => {
    const x = conResultado(e, hoja(7, 0, con({ 0: DOBLE, 1: BLANCO, 2: (clave[2] + 1) % 4 })))
    const [cabecera, fila] = aTabla({ ...x, anuladas: [fichasDe(e, 0)[3]] }, ';').split('\r\n').map((l) => l.split(';'))
    expect(cabecera).toHaveLength(16)
    expect(fila.slice(0, 9)).toEqual(['7', 'A', '6,67', '6', '2', '1', 'doble', '', 'ABCD'[(clave[2] + 1) % 4]])
    expect(fila[9]).toBe('anulada')
  })
})

describe('juntar lo corregido en dos dispositivos', () => {
  const e = cierra(examenDe(10))
  const clave = claveDe(e, 0)!
  it('de cada hoja queda la lectura más reciente', () => {
    const a = [hoja(1, 0, clave, '2026-01-01'), hoja(2, 0, clave, '2026-01-03')].reduce(conResultado, e)
    const b = [hoja(2, 0, [], '2026-01-02'), hoja(3, 0, clave, '2026-01-02')].reduce(conResultado, e)
    expect(junta(a, b).resultados).toEqual([...a.resultados, b.resultados[1]])
  })
  it('un examen aprendido de su plantilla se completa con el original', () => {
    const suelto: Examen = { ...e, curso: '', preguntas: [], montaje: undefined, claves: [clave, null], resultados: [hoja(5, 0, clave)] }
    expect(mismo(suelto, e)).toBe(true)
    const { cambian, choques } = mezcla([suelto], [e])
    expect(choques).toEqual([])
    expect(cambian[0]).toMatchObject({ curso: 'eso-1', preguntas: e.preguntas, resultados: [{ numero: 5 }] })
    expect(cambian[0].claves).toBeUndefined()
  })
  it('dos exámenes distintos con el mismo código no se mezclan', () => {
    const otro = { ...cierra(examenDe(10, 99)), codigo: e.codigo }
    expect(mezcla([e], [otro])).toEqual({ cambian: [], choques: [otro] })
  })
})

describe('cifrado de la zona docente', () => {
  const interior = { llave: nuevaLlave(), preguntas: [['eso-1.a.01', '¿Qué es?', 'bien', 'mal']] as [string, ...string[]][] }
  it('solo se abre con la contraseña y no deja nada legible', async () => {
    const s = await sella(interior, 'una de prueba', 1000)
    expect(await abreSobre(s, 'una de prueba')).toEqual(interior)
    expect(await abreSobre(s, 'una de Prueba')).toBeNull()
    expect(atob(s.datos)).not.toContain('Qué')
  })
  it('la copia y el enlace llevan el examen, y otra llave no los abre', async () => {
    const [llave, ajena] = await Promise.all([llaveDatos(interior.llave), llaveDatos(nuevaLlave())])
    const e = conResultado(cierra({ ...examenDe(20), preguntas: [...examenDe(19).preguntas, { id: 'propia-1', tema: '', texto: '¿Mía?', opciones: ['a', 'b', 'c', 'd'] }] }), hoja(1, 0, []))
    const del = (id: string) => BANCO.find((p) => p.id === id)
    expect(await descifra(ajena, await cifra(llave, e))).toBeNull()
    expect(await deCopia(llave, await aCopia(llave, [e]))).toEqual([e])
    expect(await deCopia(llave, '{"tipo":"otro"}')).toBeNull()
    const enlace = await aEnlace(llave, e, del)
    expect(enlace).toMatch(/^[\w-]+$/)
    expect(enlace.length).toBeLessThan(1200)
    const vuelta = (await deEnlace(llave, enlace, del))!
    expect(vuelta).toMatchObject({ codigo: e.codigo, preguntas: e.preguntas, resultados: [] })
    expect([claveDe(vuelta, 0), claveDe(vuelta, 1)]).toEqual([claveDe(e, 0), claveDe(e, 1)])
    expect(await deEnlace(ajena, enlace, del)).toBeNull()
    expect(await deEnlace(llave, enlace.slice(0, -9), del)).toBeNull()
  })
  it('el banco publicado va cifrado y con las vueltas de verdad', () => {
    const s = JSON.parse(readFileSync('public/docente/banco.json', 'utf8'))
    expect(Object.keys(s).sort()).toEqual(['datos', 'iv', 'sal', 'v', 'vueltas'])
    expect(s.vueltas).toBeGreaterThanOrEqual(600_000)
    expect(s.datos).toMatch(/^[\w+/]+=*$/)
  })
})

describe('banco de preguntas', () => {
  const texto = '# eso-1\n\n## a\n01. ¿Una?\n= sí\n- no\n- quizá\n- nunca\n\n## b\n01. ¿Dos?\n= 1\n- 2\n- 3\n- 4\n'
  it('el formato de texto va y vuelve', () => {
    expect(deTexto(texto)).toEqual([['eso-1.a.01', '¿Una?', 'sí', 'no', 'quizá', 'nunca'], ['eso-1.b.01', '¿Dos?', '1', '2', '3', '4']])
    expect(aTexto(deTexto(texto))).toBe(texto)
    expect(() => deTexto('# eso-1\n## a\n01. ¿Una?\n- no')).toThrow('primero va la respuesta correcta')
  })
  it('avisa de lo que estropearía un examen', () => {
    const f = revisa([['eso-1.a.01', '¿Una?', 'sí', 'Sí'], ['eso-1.z.01', '¿Dos?', '1', '2', '3', 'Todas las anteriores']], { 'eso-1': ['a'] }, () => 4, () => true).join('\n')
    for (const x of ['tiene 2 opciones', 'dos opciones iguales', 'ese tema no está', 'todas las anteriores']) expect(f).toContain(x)
  })
  it.each(CURSOS.map((c) => [c.id, c] as const))('%s: las preguntas con imagen tienen opciones distintas y un tema de sus apuntes', (_, c) => {
    const l = preguntasConImagen(c.id)
    expect(l.length).toBeGreaterThan(0)
    expect(new Set(l.map((p) => p.id)).size).toBe(l.length)
    for (const p of l) {
      expect(p.opciones, p.id).toHaveLength(opcionesDe(c.id))
      expect(new Set(p.opciones).size, p.id).toBe(p.opciones.length)
      expect(c.temas.map((t) => t.id), p.id).toContain(p.tema)
    }
  })
  it('la lista cabe en las dos cifras de la hoja', () => expect(MAX_LISTA).toBe(39))
})
