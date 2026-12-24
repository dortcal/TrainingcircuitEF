/**
 * El banco en texto, un archivo por curso, para escribirlo y corregirlo sin programar:
 *
 *   # eso-1
 *   ## agonista
 *   01. ¿Qué…?
 *   = La respuesta correcta
 *   - Una incorrecta
 *   - Otra incorrecta
 */
type Fila = [string, ...string[]]

export function deTexto(t: string): Fila[] {
  const l: Fila[] = []
  let curso = ''
  let tema = ''
  t.split(/\r?\n/).forEach((cruda, i) => {
    const s = cruda.trim()
    const mal = (que: string): never => { throw new Error(`${curso || 'sin curso'}, línea ${i + 1}: ${que}`) }
    const m = /^(\d+)\.\s+(.+)$/.exec(s)
    const ultima = l.at(-1)
    if (!s) return
    if (s.startsWith('## ')) tema = s.slice(3).trim()
    else if (s.startsWith('# ')) curso = s.slice(2).trim()
    else if (m) curso && tema ? l.push([`${curso}.${tema}.${m[1]}`, m[2]]) : mal('falta el curso o el tema')
    else if (s.startsWith('= ')) ultima?.length === 2 ? ultima.push(s.slice(2)) : mal('la respuesta correcta va justo después de la pregunta y es una sola')
    else if (s.startsWith('- ')) ultima && ultima.length > 2 ? ultima.push(s.slice(2)) : mal('primero va la respuesta correcta, con «=»')
    else mal(`no se entiende «${s}»`)
  })
  return l
}

export function aTexto(l: Fila[]): string {
  const r: string[] = []
  let curso = ''
  let tema = ''
  for (const [id, texto, buena, ...malas] of l) {
    const [c, t, n] = id.split('.')
    if (c !== curso) r.push(`# ${c}`), curso = c, tema = ''
    if (t !== tema) r.push('', `## ${t}`), tema = t
    r.push(`${n}. ${texto}`, `= ${buena}`, ...malas.map((x) => `- ${x}`))
  }
  return r.join('\n') + '\n'
}

/** Fallos que estropearían un examen. `temas` son los de los apuntes de cada curso. */
export function revisa(l: Fila[], temas: Record<string, string[]>, opciones: (curso: string) => number, escribible: (t: string) => boolean): string[] {
  const fallos: string[] = []
  const vistos = new Set<string>()
  for (const [id, texto, ...o] of l) {
    const [c, t] = id.split('.')
    const di = (x: string) => fallos.push(`${id}: ${x}`)
    if (vistos.has(id)) di('número repetido')
    vistos.add(id)
    if (!temas[c]) di('ese curso no existe')
    else if (!temas[c].includes(t)) di('ese tema no está en los apuntes')
    if (o.length !== opciones(c)) di(`tiene ${o.length} opciones y son ${opciones(c)}`)
    if (new Set(o.map((x) => x.toLowerCase())).size !== o.length) di('hay dos opciones iguales')
    if (/(todas|ninguna) (las|de las) anteriores/i.test(o.join(' '))) di('«todas las anteriores» no sirve si las opciones se barajan')
    for (const x of [texto, ...o]) if (!escribible(x)) di(`el PDF no sabe escribir «${x}»`)
    if (texto.length > 170 || o.some((x) => x.length > 100)) di('texto demasiado largo')
  }
  return fallos
}
