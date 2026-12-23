/**
 * Banco de trabajo para revisar animaciones: dibuja hojas de contacto con varios instantes.
 * Se usa desde el navegador o desde herramientas/taller/fotos.mjs.
 */
import { abrirFigura } from '../../src/movimiento/esqueleto'
import { type Clip, leer } from '../../src/movimiento/clip'
import { Horno } from '../../src/escena/horno'
import { AIRE, Escena, LABORATORIO, PISTA } from '../../src/escena/escena'
import { Motor } from '../../src/escena/motor'
import { CLIPS } from '../../src/movimiento/clips'
import { auditar } from '../../src/movimiento/auditoria'

interface Toma { clip: string; tiempos?: number[]; n?: number; az?: number; el?: number; vista?: 'tecnica' | 'musculos'; aire?: boolean; principales?: string[]; secundarios?: string[]; estira?: string[]; carga?: [string, number][]; margen?: number; zoom?: number; mira?: [number, number, number]; k?: number }

const hoja = document.getElementById('hoja') as HTMLCanvasElement
const bin = new Uint8Array(await (await fetch('/figura/figura.bin')).arrayBuffer())
const horno = new Horno(abrirFigura(bin))
const motor = new Motor(undefined, { conservar: true })
const escena = new Escena(motor, horno)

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
  x.fillStyle = '#e9eef6'
  let previo: Toma | null = null
  celdas.forEach((q, i) => {
    if (previo !== q.o) {
      escena.cargar(q.c)
      escena.ambiente(q.o.aire ? AIRE : q.o.vista === 'musculos' ? LABORATORIO : PISTA)
      escena.colorLinea('#ffd21f')
      escena.encuadrar(w / h, q.o.margen ?? 1.08, q.o.az ?? q.c.camara?.azimut ?? 35, q.o.el ?? q.c.camara?.elevacion ?? 9)
      if (q.o.zoom) escena.distancia /= q.o.zoom
      if (q.o.mira) escena.objetivo.set(...q.o.mira)
      escena.colocarCamara()
      for (const a of escena.actores) a.transicion(q.o.k ?? (q.o.vista === 'musculos' ? 1 : 0))
      if (q.o.carga) escena.carga(q.o.carga.map(([ref, carga]) => ({ ref, carga })))
      else escena.papeles({ principales: q.o.principales ?? [], secundarios: q.o.secundarios ?? [], estira: q.o.estira ?? [] })
      previo = q.o
    }
    escena.poner(q.t)
    escena.dibuja(w, h)
    const cx = (i % cols) * w, cy = Math.floor(i / cols) * h
    motor.copia(x, w, h, cx, cy)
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
/** Instante más distinto del inicial: el que mejor cuenta el ejercicio en una sola imagen. */
function instante(id: string) {
  const c = CLIPS[id], N = 48, H = horno.preparar(c)
  const clave = ['cabeza', 'manoI', 'manoD', 'antebrazoI', 'antebrazoD', 'piernaI', 'piernaD', 'pieI', 'pieD', 'pelvis', 'toraxAlto']
  const foto = (t: number) => H.flatMap((h) => {
    horno.cuerpo.cargar(leer(h, t, !c.corte))
    horno.cuerpo.mundo()
    const b = horno.cuerpo.pm('pelvis')
    return clave.map((n) => horno.cuerpo.pm(n)).map((p) => [p[0] - b[0], p[1], p[2] - b[2]])
  })
  const base = foto(0)
  let mejor = 0, max = -1
  for (let i = 0; i < N; i++) {
    const t = (i / N) * c.dur, f = foto(t)
    const d = f.reduce((s, p, j) => s + Math.hypot(p[0] - base[j][0], p[1] - base[j][1], p[2] - base[j][2]), 0)
    if (d > max + 1e-4) max = d, mejor = t
  }
  return Math.round(mejor * 100) / 100
}
/** Miniatura de la biblioteca: fondo transparente, misma escala y pies a la misma altura en todas. */
function cartel(id: string, t: number, alto = 2.3, w = 512, h = 512) {
  const c = CLIPS[id], f = 2
  escena.cargar(c)
  escena.ambiente(AIRE)
  for (const a of escena.actores) a.transicion(0), a.parpadeo(0), a.mirada(0, 0)
  escena.encuadrar(w / h, 1.1, c.camara?.azimut ?? 35, c.camara?.elevacion ?? 9, { alto, suelo: 0.12 })
  escena.poner(t)
  escena.colocarCamara()
  escena.dibuja(w * f, h * f)
  const g = document.createElement('canvas')
  g.width = w * f, g.height = h * f
  motor.copia(g.getContext('2d')!, w * f, h * f)
  const p = document.createElement('canvas')
  p.width = w, p.height = h
  const x = p.getContext('2d')!
  x.imageSmoothingQuality = 'high'
  x.drawImage(g, 0, 0, w, h)
  return p.toDataURL('image/webp', 0.84)
}
Object.assign(window, { cartel, instante, medir, pintar, clips: Object.keys(CLIPS), revisar: (ids: string[]) => ids.map((i) => auditar(CLIPS[i], horno)), listo: true })
