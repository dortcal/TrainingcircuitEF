import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EJ } from '../src/dominio/ejercicios'
import { CURSOS, relacion } from '../src/dominio/teoria'
import { MUSCULOS_DE } from '../src/dominio/teoria/comun'
import { CARAS, imagenDe, rotulos } from '../src/dominio/teoria/lamina'
import { MUS, MUSCULOS } from '../src/dominio/musculos'
import { limpia } from '../src/pdf/hoja'

const bloques = CURSOS.flatMap((c) => c.temas.flatMap((t) => t.bloques.map((b) => ({ c, t, b }))))
/** Todo lo que se lee: así una errata de datos no llega a la pantalla ni al papel. */
const textos = (x: unknown): string[] => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : []
const peso = (c: (typeof CURSOS)[number]) => textos(c).join(' ').length

describe('apuntes por cursos', () => {
  it('hay ocho cursos, de 3.º de Primaria a 4.º de ESO', () => {
    expect(CURSOS.map((c) => c.nombre)).toEqual(['3.º de Primaria', '4.º de Primaria', '5.º de Primaria', '6.º de Primaria', '1.º de ESO', '2.º de ESO', '3.º de ESO', '4.º de ESO'])
  })
  it('cada curso amplía el anterior y 3.º de Primaria es muy reducido', () => {
    for (let i = 1; i < CURSOS.length; i++) expect(peso(CURSOS[i]), CURSOS[i].id).toBeGreaterThan(peso(CURSOS[i - 1]))
    expect(peso(CURSOS[0]) * 4).toBeLessThan(peso(CURSOS[7]))
    const l = Object.values(MUSCULOS_DE)
    for (let i = 1; i < l.length; i++) expect(l[i].slice(0, l[i - 1].length)).toEqual(l[i - 1])
    expect(new Set(MUSCULOS_DE.e4)).toEqual(new Set(MUSCULOS.map((m) => m.id)))
  })
  it.each(CURSOS.map((c) => [c.id, c] as const))('%s trata capacidades, músculos, circuitos y trabajo y descanso', (_, c) => {
    const tipos = c.temas.flatMap((t) => t.bloques.map((b) => b.tipo))
    for (const t of ['musculos', 'ejercicios', 'ritmos'] as const) expect(tipos).toContain(t)
    expect(new Set(c.temas.map((t) => t.id)).size).toBe(c.temas.length)
    for (const t of c.temas) expect(t.repaso.length, t.id).toBeGreaterThan(0)
  })
  it('agonista y antagonista se nombran desde 6.º y nunca coinciden', () => {
    for (const { c, b } of bloques) if (b.tipo === 'parejas') {
      expect(b.nombres[0]).toBe(c.id === 'primaria-5' ? 'Tira' : 'Agonista')
      for (const p of b.items) expect(p.agonistas.some((m) => p.antagonistas.includes(m)), p.accion).toBe(false)
    }
  })
  it('todos los ejercicios existen, son adecuados para la etapa y las parejas usan músculos ya vistos', () => {
    for (const { c, b } of bloques) {
      const ids = b.tipo === 'ejercicios' ? b.ids : b.tipo === 'parejas' ? b.items.map((p) => p.ejercicio) : []
      if (b.tipo === 'ejercicios') expect(b.ids.length).toBeLessThanOrEqual(4)
      for (const id of ids) {
        expect(EJ.has(id), id).toBe(true)
        expect(EJ.get(id)!.etapas, `${c.id}: ${id}`).toContain(c.etapa)
      }
      if (b.tipo !== 'parejas') continue
      const vistos = c.temas.flatMap((t) => t.bloques.flatMap((x) => x.tipo === 'musculos' ? x.ids : []))
      for (const p of b.items) for (const m of [...p.agonistas, ...p.antagonistas]) expect(vistos, `${c.id}: ${p.accion}`).toContain(m)
    }
  })
  it('las tablas están completas', () => {
    for (const { b } of bloques) if (b.tipo === 'tabla') for (const f of b.filas) expect(f.length, b.titulo).toBe(b.columnas.length)
  })
  it('las fuentes del PDF saben escribir todos los textos', () => {
    for (const t of new Set(textos(CURSOS))) expect(limpia(t)).toBe(t.trim())
  })
  it('cada lámina existe y rotula todos sus músculos sin pisarse', () => {
    for (const ids of Object.values(MUSCULOS_DE)) {
      const l = CARAS.map((c) => {
        expect(existsSync(`public/${imagenDe(ids, c.id)}`)).toBe(true)
        const r = rotulos(ids, c.id, 0.105)
        for (const lado of ['izquierda', 'derecha']) {
          const y = r.filter((x) => x.lado === lado).map((x) => x.y).sort((a, b) => a - b)
          y.forEach((v, i) => i && expect(v - y[i - 1]).toBeGreaterThan(0.09))
        }
        return r
      }).flat()
      expect(new Set(l.map((r) => r.id))).toEqual(new Set(ids))
      expect(l.every((r) => MUS[r.id])).toBe(true)
    }
  })
  it('la relación entre trabajo y descanso se escribe bien', () => {
    expect([relacion(30, 30), relacion(45, 15), relacion(6, 30), relacion(35, 25)]).toEqual(['1:1', '3:1', '1:5', ''])
  })
})
