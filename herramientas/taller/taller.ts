/**
 * Banco de trabajo para revisar animaciones: dibuja hojas de contacto con varios instantes.
 * Se usa desde el navegador o desde herramientas/taller/fotos.mjs.
 */
import { abrirFigura } from '../../src/movimiento/esqueleto'
import { type Clip, leer } from '../../src/movimiento/clip'
import { Horno } from '../../src/escena/horno'
import { Escena, LABORATORIO, PISTA } from '../../src/escena/escena'
import { CLIPS } from '../../src/movimiento/clips'
import { auditar } from '../../src/movimiento/auditoria'

interface Toma { clip: string; tiempos?: number[]; n?: number; az?: number; el?: number; vista?: 'tecnica' | 'musculos'; principales?: string[]; secundarios?: string[]; margen?: number; zoom?: number; mira?: [number, number, number]; k?: number }

const hoja = document.getElementById('hoja') as HTMLCanvasElement
const lienzo = document.createElement('canvas')
const bin = new Uint8Array(await (await fetch('/figura/figura.bin')).arrayBuffer())
const horno = new Horno(abrirFigura(bin))
const escena = new Escena(horno, lienzo, { conservar: true })

function pintar(tomas: Toma[], w = 300, h = 300, cols = 6) {
  const celdas: { c: Clip; t: number; o: Toma }[] = []
  for (const o of tomas) {
    const c = CLIPS[o.clip]
    if (!c) throw new Error('No existe ' + o.clip)
    const ts = o.tiempos ?? Array.from({ length: o.n ?? 6 }, (_, i) => (i / (o.n ?? 6)) * c.dur)
    for (const t of ts) celdas.push({ c, t, o })
  }
  hoja.width = cols * w
  hoja.height = Math.ceil(celdas.length / cols) * h
  const x = hoja.getContext('2d')!
  escena.tamano(w, h, 1)
  let previo: Toma | null = null
  celdas.forEach((q, i) => {
    if (previo !== q.o) {
      escena.cargar(q.c)
      escena.ambiente(q.o.vista === 'musculos' ? LABORATORIO : PISTA)
      escena.colorLinea('#ffd21f')
      escena.encuadrar(w / h, q.o.margen ?? 1.08, q.o.az ?? q.c.camara?.azimut ?? 35, q.o.el ?? q.c.camara?.elevacion ?? 9)
      if (q.o.zoom) escena.distancia /= q.o.zoom
      if (q.o.mira) escena.objetivo.set(...q.o.mira)
      escena.colocarCamara()
      const partes = horno.rec.archivo.cab.partes
      for (const a of escena.actores) {
        a.transicion(q.o.k ?? (q.o.vista === 'musculos' ? 1 : 0))
        partes.forEach((p, j) => {
          const es = (L?: string[]) => !!L?.some((g) => p.id === g || p.id.startsWith(g + '.'))
          const v = a.musculo.uParte.value[j]
          v.x = p.neutra ? 0 : es(q.o.principales) ? 1 : es(q.o.secundarios) ? 2 : 0
          v.y = 0.85
        })
      }
      previo = q.o
    }
    escena.poner(q.t)
    escena.render()
    const cx = (i % cols) * w, cy = Math.floor(i / cols) * h
    x.drawImage(lienzo, cx, cy)
    x.fillStyle = 'rgba(8,16,50,.75)'
    x.fillRect(cx, cy, 128, 17)
    x.fillStyle = '#fff'
    x.font = '11px system-ui'
    x.fillText(`${q.c.id}  ${q.t.toFixed(2)}`, cx + 4, cy + 12)
  })
  return [hoja.width, hoja.height]
}
/** Posición (cm) de las articulaciones y ángulos principales en un instante. */
function medir(id: string, t: number, k = 0) {
  const h = horno.preparar(CLIPS[id])[k], c = horno.cuerpo
  c.cargar(leer(h, t))
  c.mundo()
  const p = (n: string) => c.pm(n), cm = (n: string) => p(n).map((v) => Math.round(v * 1000) / 10).join(' ')
  const ang = (a: string, b: string, d: string) => {
    const A = p(a), B = p(b), D = p(d)
    const u = A.map((v, i) => v - B[i]), w = D.map((v, i) => v - B[i])
    return Math.round((Math.acos((u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI)
  }
  const fila = ['pelvis', 'toraxAlto', 'cabeza', 'brazoI', 'antebrazoI', 'manoI', 'medio3I', 'musloI', 'piernaI', 'pieI', 'punteraI', 'brazoD', 'antebrazoD', 'manoD', 'medio3D', 'musloD', 'piernaD', 'pieD', 'punteraD'].map((n) => `${n}: ${cm(n)}`)
  for (const l of ['I', 'D']) fila.push(`${l} codo ${ang('brazo' + l, 'antebrazo' + l, 'mano' + l)} rodilla ${ang('muslo' + l, 'pierna' + l, 'pie' + l)} cadera(hombro-cadera-rodilla) ${ang('brazo' + l, 'muslo' + l, 'pierna' + l)}`)
  return fila.join('\n')
}
Object.assign(window, { medir, pintar, clips: Object.keys(CLIPS), revisar: (ids: string[]) => ids.map((i) => auditar(CLIPS[i], horno)), listo: true })
