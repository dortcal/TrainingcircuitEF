/** Preguntas con imagen que se escriben solas a partir de los apuntes: láminas de músculos y parejas de un movimiento. */
import { EJ } from '../ejercicios'
import { MUS, type MusculoId } from '../musculos'
import { type Curso, CURSO, type CursoId, nombres } from '../teoria'
import { imagenDe, type Rotulo, rotulos } from '../teoria/lamina'
import { baraja, dado, semillaDe } from './azar'
import { opcionesDe } from './examen'
import type { FiguraTest, PreguntaTest } from './tipos'

/** En la lámina no se distinguen: están debajo de otros músculos. */
const PROFUNDOS = new Set<MusculoId>(['psoasIliaco', 'transverso', 'manguito', 'romboides'])

const musculosDe = (c: Curso) => c.temas.flatMap((t) => t.bloques.flatMap((b) => (b.tipo === 'musculos' ? b.ids : [])))
const enumera = (l: MusculoId[]) => {
  const n = nombres(l)
  return n.map((x, i) => (i ? x.toLowerCase() : x)).join(' y ')
}

function deLamina(c: Curso, k: number): PreguntaTest[] {
  const tema = c.temas.find((t) => t.bloques.some((b) => b.tipo === 'musculos'))
  if (!tema) return []
  const ids = musculosDe(c)
  const cara = (id: MusculoId) => (MUS[id].vista > 110 ? 'espalda' : 'frente')
  return ids.filter((id) => !PROFUNDOS.has(id)).map((id): PreguntaTest => {
    const ficha = `${c.id}.${tema.id}.lamina-${id}`
    const d = dado(semillaDe(ficha))
    const otros = ids.filter((x) => x !== id && !PROFUNDOS.has(x))
    // primero los de la misma cara del cuerpo, que son los que de verdad se confunden
    const malos = [...baraja(otros.filter((x) => cara(x) === cara(id)), d), ...baraja(otros.filter((x) => cara(x) !== cara(id)), d)].slice(0, k - 1)
    return { id: ficha, tema: tema.id, texto: '¿Qué músculo señala la flecha?', opciones: [id, ...malos].map((x) => MUS[x].corto), figura: { tipo: 'lamina', curso: c.id, cara: cara(id), musculo: id } }
  })
}

function deParejas(c: Curso, k: number): PreguntaTest[] {
  return c.temas.flatMap((t) => t.bloques.flatMap((b) => {
    if (b.tipo !== 'parejas') return []
    return b.items.map((p, i): PreguntaTest => {
      const ficha = `${c.id}.${t.id}.imagen-${p.ejercicio}`
      const d = dado(semillaDe(ficha))
      // unas preguntan por quien tira y otras por quien cede
      const [buena, contraria] = i % 3 === 2 ? [p.antagonistas, p.agonistas] : [p.agonistas, p.antagonistas]
      const papel = i % 3 === 2 ? 1 : 0
      const ajenos = b.items.flatMap((x) => [x.agonistas, x.antagonistas]).filter((l) => !l.some((m) => buena.includes(m) || contraria.includes(m)))
      const vistos = new Set<string>()
      const malos = [contraria, ...baraja(ajenos, d)].map(enumera).filter((x) => !vistos.has(x) && vistos.add(x)).slice(0, k - 1)
      const pregunta = b.nombres[0] === 'Agonista'
        ? `¿${buena.length > 1 ? 'Qué músculos son los' : 'Qué músculo es el'} ${b.nombres[papel].toLowerCase()}${buena.length > 1 ? 's' : ''}?`
        : papel ? '¿Qué músculo cede y se alarga?' : '¿Qué músculo tira?'
      return { id: ficha, tema: t.id, texto: `${p.accion}, como en «${EJ.get(p.ejercicio)!.nombre}». ${pregunta}`, opciones: [enumera(buena), ...malos], figura: { tipo: 'ejercicio', id: p.ejercicio } }
    }).filter((p) => p.opciones.length === k)
  }))
}

export function preguntasConImagen(curso: CursoId): PreguntaTest[] {
  const c = CURSO.get(curso)!
  const k = opcionesDe(curso)
  return [...deLamina(c, k), ...deParejas(c, k)]
}

export interface Senal { imagen: string; rotulo: Rotulo }
/** La lámina y el punto que señala la flecha. */
export function senal(f: Extract<FiguraTest, { tipo: 'lamina' }>): Senal | null {
  const c = CURSO.get(f.curso)
  if (!c) return null
  const ids = musculosDe(c)
  const imagen = imagenDe(ids, f.cara)
  const rotulo = rotulos(ids, f.cara, 0.02).find((r) => r.id === f.musculo)
  return imagen && rotulo ? { imagen, rotulo } : null
}
