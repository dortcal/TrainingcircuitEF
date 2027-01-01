/**
 * Copia de la aplicación en el dispositivo: tras la primera visita funciona sin conexión.
 *
 * La compilación escribe en COPIA la lista de archivos con su huella (`complementos.ts`). La huella
 * forma parte de la clave, así que una versión nueva solo descarga lo que ha cambiado y convive con
 * la anterior hasta que se cierran sus ventanas o alguien pulsa «Actualizar».
 */
const COPIA = __COPIA__
const CACHE = 'training-ef'
const BASE = new URL('./', self.location).href

const clave = ([ruta, huella]) => `${BASE}${ruta}?huella=${huella}`
const TODOS = [...COPIA.esenciales, ...COPIA.resto]
const CLAVES = new Map(TODOS.map((f) => [BASE + f[0], clave(f)]))

/** Los nombres de `assets/` cambian con su contenido; los demás hay que contrastarlos con el servidor. */
async function baja(cache, f) {
  // prioridad baja: lo que se está viendo en pantalla va primero
  const r = await fetch(BASE + f[0], { priority: 'low', cache: f[0].startsWith('assets/') ? 'default' : 'no-cache' })
  if (!r.ok) throw new Error(`${f[0]}: ${r.status}`)
  await cache.put(clave(f), r)
}

async function faltan(cache, lista) {
  const hay = new Set((await cache.keys()).map((r) => r.url))
  return lista.filter((f) => !hay.has(clave(f)))
}

/** Descarga lo que falte de cinco en cinco, para no acaparar la red del centro. */
async function completa(lista, alAvanzar) {
  const cache = await caches.open(CACHE)
  const cola = await faltan(cache, lista)
  const tanda = async () => {
    for (let f = cola.shift(); f; f = cola.shift()) {
      await baja(cache, f)
      alAvanzar?.()
    }
  }
  await Promise.all(Array.from({ length: 5 }, tanda))
}

async function cuenta() {
  return { total: TODOS.length, hechos: TODOS.length - (await faltan(await caches.open(CACHE), TODOS)).length }
}

self.addEventListener('install', (e) => e.waitUntil(completa(COPIA.esenciales)))

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE)
  const vigentes = new Set(CLAVES.values())
  await Promise.all((await cache.keys()).filter((r) => !vigentes.has(r.url)).map((r) => cache.delete(r)))
  await self.clients.claim()
})()))

self.addEventListener('message', (e) => {
  const [puerto] = e.ports
  if (e.data === 'actualiza') return void self.skipWaiting()
  if (e.data !== 'completa') return
  e.waitUntil((async () => {
    const estado = await cuenta()
    puerto?.postMessage(estado)
    // si se corta la red a medias no es un fallo: se sigue en la próxima visita
    await completa(COPIA.resto, () => { estado.hechos++; puerto?.postMessage(estado) }).catch(() => {})
    puerto?.postMessage({ ...(await cuenta()), fin: true })
  })())
})

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const { origin, pathname } = new URL(e.request.url)
  const ruta = origin + pathname
  const guardada = CLAVES.get(ruta === `${BASE}index.html` ? BASE : ruta)
  if (!guardada) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const copia = await cache.match(guardada)
    if (copia) return copia
    const r = await fetch(e.request)
    if (r.ok) e.waitUntil(cache.put(guardada, r.clone()))
    return r
  })())
})
