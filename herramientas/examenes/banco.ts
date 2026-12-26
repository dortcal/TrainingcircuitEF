/**
 * Cierra y abre el banco de preguntas. La contraseña se pasa en la variable CLAVE y no se escribe en ningún archivo.
 *
 *   CLAVE='…' node herramientas/examenes/banco.ts cierra <carpeta>   textos → public/docente/banco.json
 *   CLAVE='…' node herramientas/examenes/banco.ts abre <carpeta>     public/docente/banco.json → textos
 *   node herramientas/examenes/banco.ts revisa <carpeta>             solo comprueba los textos
 *
 * Para cambiar la contraseña: CLAVE='nueva' CLAVE_ANTERIOR='vieja' … cierra <carpeta>
 *
 * Los textos no se suben nunca al repositorio, que es público.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { createServer } from 'vite'
import { aTexto, deTexto, revisa } from './formato.ts'

const RAIZ = resolve(import.meta.dirname, '../..')
const SOBRE = join(RAIZ, 'public/docente/banco.json')
const [orden, carpeta] = process.argv.slice(2)
const { CLAVE, CLAVE_ANTERIOR } = process.env

const sal = (t: string): never => { console.error(t); process.exit(1) }
if (!['cierra', 'abre', 'revisa'].includes(orden) || !carpeta) sal('Uso: node herramientas/examenes/banco.ts cierra|abre|revisa <carpeta>')
if (!relative(RAIZ, resolve(carpeta)).startsWith('..')) sal('Esa carpeta está dentro del repositorio, que es público. Elige otra fuera de él.')
if (orden !== 'revisa' && !CLAVE) sal('Falta la contraseña en la variable CLAVE.')

// los módulos de la aplicación se cargan con Vite: así se revisa con los mismos temas, fuentes y cifrado
const vite = await createServer({ root: RAIZ, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  const cofre = await vite.ssrLoadModule('/src/persistencia/cofre.ts') as typeof import('../../src/persistencia/cofre.ts')
  const { CURSOS } = await vite.ssrLoadModule('/src/dominio/teoria/index.ts') as typeof import('../../src/dominio/teoria/index.ts')
  const { opcionesDe } = await vite.ssrLoadModule('/src/dominio/examenes/examen.ts') as typeof import('../../src/dominio/examenes/examen.ts')
  const { limpia } = await vite.ssrLoadModule('/src/pdf/hoja.ts') as typeof import('../../src/pdf/hoja.ts')
  const guardado = existsSync(SOBRE) ? JSON.parse(readFileSync(SOBRE, 'utf8')) : null

  if (orden === 'abre') {
    const dentro = guardado && await cofre.abreSobre(guardado, CLAVE!)
    if (!dentro) sal('La contraseña no abre el banco.')
    mkdirSync(carpeta, { recursive: true })
    for (const c of CURSOS) {
      const l = dentro!.preguntas.filter(([id]) => id.startsWith(`${c.id}.`))
      writeFileSync(join(carpeta, `${c.id}.txt`), aTexto(l))
      console.log(`${c.nombre}: ${l.length} preguntas`)
    }
  } else {
    const preguntas = readdirSync(carpeta).filter((f) => f.endsWith('.txt')).flatMap((f) => deTexto(readFileSync(join(carpeta, f), 'utf8')))
    const temas = Object.fromEntries(CURSOS.map((c) => [c.id, c.temas.map((t) => t.id)]))
    const fallos = revisa(preguntas, temas, (c) => opcionesDe(c as never), (t) => limpia(t) === t)
    if (fallos.length) sal(fallos.join('\n'))
    for (const c of CURSOS) {
      const l = preguntas.filter(([id]) => id.startsWith(`${c.id}.`))
      const largas = l.filter(([, , buena, ...malas]) => malas.every((x) => x.length < buena.length)).length
      const sin = c.temas.filter((t) => !l.some(([id]) => id.startsWith(`${c.id}.${t.id}.`))).map((t) => t.id)
      console.log(`${c.nombre}: ${l.length} preguntas; en ${Math.round((100 * largas) / l.length)} % la correcta es la más larga${sin.length ? `; sin preguntas: ${sin.join(', ')}` : ''}`)
    }
    if (orden === 'cierra') {
      // la llave de los datos se conserva: si cambiara, los exámenes guardados en los dispositivos no se podrían abrir
      const antes = guardado && await cofre.abreSobre(guardado, CLAVE_ANTERIOR ?? CLAVE!)
      if (guardado && !antes) sal('El banco actual no se abre con esa contraseña. Si la estás cambiando, pasa la vieja en CLAVE_ANTERIOR.')
      mkdirSync(join(RAIZ, 'public/docente'), { recursive: true })
      writeFileSync(SOBRE, JSON.stringify(await cofre.sella({ llave: antes?.llave ?? cofre.nuevaLlave(), preguntas }, CLAVE!)))
      console.log(`\nBanco cerrado: ${preguntas.length} preguntas en public/docente/banco.json`)
    }
  }
} finally {
  await vite.close()
}
