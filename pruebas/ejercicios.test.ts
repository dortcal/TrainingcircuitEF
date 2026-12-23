import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { CAP, SUB } from '../src/dominio/capacidades'
import { EJ, EJERCICIOS, filtra, materialDe, sinMaterial } from '../src/dominio/ejercicios'
import { MATERIALES } from '../src/dominio/materiales'
import { grupoDe, incluye, MUS, MUSCULOS } from '../src/dominio/musculos'
import { CLIPS } from '../src/movimiento/clips'

const clips = new Map(Object.entries(CLIPS))

/** Piezas del modelo anatómico, leídas del propio archivo de la figura. */
function piezas(): string[] {
  let b: Buffer = readFileSync(new URL('../public/figura/figura.bin', import.meta.url))
  if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b)
  const texto = b.toString('latin1')
  return [...new Set([...texto.matchAll(/"((?:[a-z][A-Za-z]+)(?:\.[A-Za-z]+)?)"/g)].map((m) => m[1]))]
}

describe('biblioteca de ejercicios', () => {
  it('cada ficha tiene su animación y cada animación su ficha', () => {
    expect(EJERCICIOS.map((e) => e.id).filter((id) => !clips.has(id))).toEqual([])
    expect(Object.keys(CLIPS).filter((id) => !EJ.has(id))).toEqual([])
    expect(new Set(EJERCICIOS.map((e) => e.id)).size).toBe(EJERCICIOS.length)
    expect(EJERCICIOS.length).toBeGreaterThanOrEqual(80)
  })

  it('los textos anuncian el número real de ejercicios', () => {
    for (const f of ['src/ui/marco.tsx', 'src/ui/paginas/Inicio.tsx', 'index.html', 'public/app.webmanifest', 'README.md']) {
      expect(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), f).toContain(`${EJERCICIOS.length} ejercicios`)
    }
  })

  it('no repite nombres ni descripciones', () => {
    for (const campo of ['nombre', 'resumen', 'objetivo'] as const) {
      const v = EJERCICIOS.map((e) => e[campo])
      expect(v.filter((x, i) => v.indexOf(x) !== i), campo).toEqual([])
    }
  })

  it('las fichas están completas', () => {
    const mal: string[] = []
    for (const e of EJERCICIOS) {
      if (!CAP[e.capacidad] || e.sub.some((s) => !SUB[s])) mal.push(`${e.id}: capacidad`)
      if (e.pasos.length < 3) mal.push(`${e.id}: pasos`)
      if (e.claves.length < 3) mal.push(`${e.id}: claves`)
      if (e.errores.length < 2) mal.push(`${e.id}: errores`)
      if (e.facil.length < 2 || e.dificil.length < 2) mal.push(`${e.id}: variantes`)
      if (e.adapta.length < 2) mal.push(`${e.id}: adaptaciones`)
      if (e.seguridad.length < 1) mal.push(`${e.id}: seguridad`)
      if (!e.principales.length && !e.estira.length) mal.push(`${e.id}: músculos`)
      if (e.tambien.includes(e.capacidad)) mal.push(`${e.id}: capacidad repetida`)
      for (const r of [e.dosis.primaria, e.dosis.eso]) if (r[0] > r[1]) mal.push(`${e.id}: dosis`)
      if (e.dosis.primaria[1] > e.dosis.eso[1]) mal.push(`${e.id}: dosis mayor en Primaria que en ESO`)
    }
    expect(mal).toEqual([])
  })

  it('un músculo no aparece en dos grupos a la vez y existe en el modelo', () => {
    const p = piezas()
    const mal: string[] = []
    for (const e of EJERCICIOS) {
      const todos = [...e.principales, ...e.secundarios, ...e.estira]
      for (const m of todos) {
        if (!MUS[grupoDe(m)]) mal.push(`${e.id}: ${m}`)
        if (!p.some((x) => incluye(m, x))) mal.push(`${e.id}: ${m} sin pieza`)
      }
      todos.forEach((a, i) => todos.forEach((b, j) => {
        if (i < j && (incluye(a, b) || incluye(b, a))) mal.push(`${e.id}: ${a} y ${b}`)
      }))
    }
    expect(mal).toEqual([])
    expect(MUSCULOS.filter((m) => !p.some((x) => incluye(m.id, x))).map((m) => m.id)).toEqual([])
  })

  it('el material y las personas coinciden con lo que se ve en la animación', () => {
    const equivale: Record<string, string> = { 'peto-cola': 'peto', 'peto-manos': 'peto', 'pica-manos': 'pica' }
    const mal: string[] = []
    for (const e of EJERCICIOS) {
      const c = clips.get(e.id)!
      if (c.actores.length !== e.personas) mal.push(`${e.id}: personas`)
      const visto = new Set((c.utileria ?? [])
        .map((u) => (u.tipo === 'balon' && u.medicinal ? 'balon-medicinal' : equivale[u.tipo] ?? u.tipo))
        .filter((t) => t !== 'linea'))
      const dicho = new Set(e.material.map((m) => m.id))
      for (const v of visto) if (!dicho.has(v as never)) mal.push(`${e.id}: se ve ${v} y no está en la ficha`)
      for (const d of dicho) if (!visto.has(d as never)) mal.push(`${e.id}: la ficha pide ${d} y no se ve`)
    }
    expect(mal).toEqual([])
  })

  it('hay propuestas sin material y con cada material', () => {
    expect(EJERCICIOS.filter(sinMaterial).length).toBeGreaterThan(30)
    for (const m of MATERIALES) expect(filtra({ conMaterial: m.id }).length, m.id).toBeGreaterThan(0)
    expect(filtra({ disponible: [] }).every((e) => materialDe(e).every((m) => m.opcional))).toBe(true)
  })

  it('busca sin tildes y por varios criterios', () => {
    expect(filtra({ texto: 'plancha pareja' }).length + filtra({ texto: 'plancha' }).length).toBeGreaterThan(2)
    expect(filtra({ texto: 'gluteo' }).map((e) => e.id)).toContain('puente-gluteos')
    expect(filtra({ capacidad: 'fuerza', etapa: 'ciclo2', disponible: [] }).length).toBeGreaterThan(3)
  })
})
