/** Complementos de Vite que solo actúan al compilar. */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

type Archivo = [ruta: string, huella: string]
const huella = (dato: string | Uint8Array) => createHash('sha256').update(dato).digest('hex').slice(0, 10)

/** Lo que no hace falta para empezar: se descarga después, sin retrasar la instalación. */
const PUEDE_ESPERAR = /^(carteles|fuentes|docente|teoria)\/|^licencias|-latin-ext-/
/** Letras que el español no usa: se piden solo si aparecen y hay conexión. */
const SOBRA = /-vietnamese-/

/** Escribe `sw.js` con la lista exacta de archivos de esta compilación. */
export function sinConexion(): Plugin {
  let publica = ''
  return {
    name: 'training-ef:sin-conexion',
    apply: 'build',
    enforce: 'post',
    configResolved(c) { publica = c.publicDir },
    generateBundle(_, paquete) {
      const esenciales: Archivo[] = []
      const resto: Archivo[] = []
      const anade = (ruta: string, dato: string | Uint8Array, espera = PUEDE_ESPERAR.test(ruta)) => {
        // la página se pide como «./»: algunos alojamientos redirigen «index.html»
        if (!SOBRA.test(ruta)) (espera ? resto : esenciales).push([ruta === 'index.html' ? '' : ruta, huella(dato)])
      }
      for (const [ruta, f] of Object.entries(paquete)) {
        if (f.type === 'chunk') anade(ruta, f.code, f.moduleIds.some((m) => /\/src\/pdf\/|\/jspdf\//.test(m)))
        else anade(ruta, f.source)
      }
      for (const f of readdirSync(publica, { recursive: true, withFileTypes: true })) {
        if (!f.isFile() || f.name.startsWith('.')) continue
        const completa = join(f.parentPath, f.name)
        anade(completa.slice(publica.length + 1).replaceAll('\\', '/'), readFileSync(completa))
      }
      const plantilla = readFileSync(join(import.meta.dirname, 'trabajador.js'), 'utf8')
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: plantilla.replace('__COPIA__', JSON.stringify({ esenciales: esenciales.sort(), resto: resto.sort() })) })
    },
  }
}

/**
 * Cierra la página a cualquier servidor ajeno: el navegador rechaza toda petición que no sea al
 * propio sitio, así que la promesa de privacidad no depende solo de nuestra palabra.
 */
export function soloEsteSitio(): Plugin {
  const politica = [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
    "object-src 'none'", "base-uri 'none'", "form-action 'none'",
  ].join('; ')
  return {
    name: 'training-ef:solo-este-sitio',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: politica }, injectTo: 'head-prepend' }],
  }
}
