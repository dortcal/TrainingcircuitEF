/** Los apuntes de un curso en papel: portada, temas, preguntas de repaso y, al final, las respuestas. */
import { encode } from 'uqr'
import { CAP } from '../dominio/capacidades'
import { EJ } from '../dominio/ejercicios'
import { MUS } from '../dominio/musculos'
import { type Bloque, type Curso, formatosDe, nombres, porZonas, relacion } from '../dominio/teoria'
import { CARAS, dosTonos, imagenDe, PROPORCION, rotulos } from '../dominio/teoria/lamina'
import { AUTORIA, LEMA, LICENCIA, NOMBRE, WEB } from '../marca'
import TIEMPOS from '../movimiento/carteles.json'
import { lista } from '../nucleo/formato'
import { cartel, type Foto, Fotos, SUELO_CARTEL } from './fotos'
import { CAL, CLARO, Hoja, limpia, mezcla, NOCHE, PISTA, SUAVE, TINTA } from './hoja'

const X = 16
const W = 178
const C = 10.5
const LINEA = '#c9d5ea'
/** Los mismos colores que en pantalla: quien tira y quien cede. */
const TIRA = '#ff3a21'
const CEDE = '#17cfe3'

interface Util { fotos: Fotos | null; hecho: () => void }
type De<T extends Bloque['tipo']> = Extract<Bloque, { tipo: T }>

/** Dibuja un trozo que no debe partirse: primero lo mide y, si no cabe, empieza página. `sigue` es lo que debe caber detrás. */
function junto(h: Hoja, pinta: () => void, sigue = 0) {
  const y = h.y
  h.seco = true
  pinta()
  h.seco = false
  const alto = h.y - y
  h.y = y
  h.reserva(alto + sigue)
  pinta()
}
const rotulo = (h: Hoja, t: string) => { h.y = h.texto(t, X, h.y, { fuente: 'negrita', cuerpo: 12, ancho: W }) + 2.2 }

/** Filas con columnas de ancho fijo. La cabecera nunca se queda sola al final de una página. */
function filas(h: Hoja, titulo: string | undefined, anchos: number[], cabecera: string[] | null, datos: string[][], color?: (i: number) => string | undefined) {
  const fila = (f: string[], i: number) => {
    h.caja(X, h.y, W, 0.3, LINEA)
    const y = h.y + 2
    const sangra = color ? 5 : 0
    let x = X + sangra
    let fin = y
    f.forEach((t, k) => {
      if (t) fin = Math.max(fin, h.texto(t, x, y, { cuerpo: C, fuente: k ? 'normal' : 'negrita', ancho: anchos[k] - 4 - (k ? 0 : sangra) }))
      x += anchos[k] - (k ? 0 : sangra)
    })
    const c = color?.(i)
    if (c) h.caja(X, y, 2.4, fin - y, c)
    h.y = fin + 1.9
  }
  junto(h, () => {
    if (titulo) rotulo(h, titulo)
    if (cabecera) {
      let x = X
      cabecera.forEach((t, k) => { h.texto(t, x, h.y, { cuerpo: 9, color: SUAVE }); x += anchos[k] })
      h.y += 5
    }
    if (datos.length) fila(datos[0], 0)
  })
  datos.slice(1).forEach((f, i) => junto(h, () => fila(f, i + 1)))
}

const ANCHOS: Record<number, number[]> = { 2: [62, 116], 3: [42, 68, 68], 4: [44, 46, 46, 42] }

async function bloque(h: Hoja, b: Bloque, u: Util) {
  switch (b.tipo) {
    case 'texto': junto(h, () => { h.y = h.texto(b.texto, X, h.y, { cuerpo: C, ancho: W }) }); break
    case 'ojo': junto(h, () => {
      const alto = h.lineas(b.texto, { cuerpo: C, ancho: W - 14 }).length * C * 0.48 + 6
      h.caja(X, h.y, W, alto, NOCHE, 1.2)
      h.texto(b.texto, X + 7, h.y + 3, { cuerpo: C, color: CAL, ancho: W - 14 })
      h.y += alto
    }); break
    case 'lista': b.items.forEach((t, i) => junto(h, () => {
      if (!i && b.titulo) rotulo(h, b.titulo)
      if (b.pasos) h.texto(String(i + 1), X, h.y - 0.3, { fuente: 'titulo', cuerpo: 11, color: PISTA })
      else h.caja(X, h.y + 1.6, 3.6, 1.2, PISTA)
      h.y = h.texto(t, X + 7, h.y, { cuerpo: C, ancho: W - 7 }) + 1.4
    })); break
    case 'terminos': filas(h, b.titulo || undefined, [48, 130], null, b.items.map((x) => [x.termino, x.texto]), b.items.some((x) => x.capacidad) ? (i) => b.items[i].capacidad && CAP[b.items[i].capacidad!].pintura : undefined); break
    case 'tabla': filas(h, b.titulo, ANCHOS[b.columnas.length], b.columnas, b.filas); break
    case 'formatos': filas(h, undefined, [48, 130], null, formatosDe(b).map((f) => [f.nombre, f.texto])); break
    case 'ejercicios': await figuras(h, b); break
    case 'musculos': await musculos(h, b); break
    case 'parejas': await parejas(h, b, u); break
    case 'ritmos': ritmos(h, b); break
  }
  h.y += 5
}

async function figuras(h: Hoja, b: De<'ejercicios'>) {
  const l = await Promise.all(b.ids.map(async (id) => ({ e: EJ.get(id)!, f: await cartel(id, '#ffffff') })))
  const paso = W / 4
  junto(h, () => {
    rotulo(h, b.titulo)
    let fin = 0
    l.forEach(({ e, f }, i) => {
      h.foto(f, X + paso * i + (paso - 38) / 2, h.y - 2, 38, 38)
      fin = Math.max(fin, h.texto(e.nombre, X + paso * (i + 0.5), h.y + 35.5, { cuerpo: 9.5, ancho: paso - 4, alinea: 'center', inter: 1.2 }))
    })
    h.y = fin
  })
}

/** El dibujo del cuerpo, sin fondo, listo para el papel. */
async function lamina(url: string): Promise<Foto> {
  const i = new Image()
  i.src = url
  await i.decode()
  const l = document.createElement('canvas')
  l.width = i.naturalWidth, l.height = i.naturalHeight
  const x = l.getContext('2d')!
  x.fillStyle = CLARO
  x.fillRect(0, 0, l.width, l.height)
  x.drawImage(i, 0, 0)
  return { url: l.toDataURL('image/jpeg', 0.9), alias: url }
}
async function musculos(h: Hoja, b: De<'musculos'>) {
  const caras = await Promise.all(CARAS.map(async (c) => ({ ...c, foto: await lamina(imagenDe(b.ids, c.id)!), l: rotulos(b.ids, c.id, 0.085) })))
  const alto = 97
  const ancho = alto * PROPORCION
  junto(h, () => {
    h.caja(X, h.y, W, alto + 13, CLARO, 1.2)
    const y0 = h.y + 3
    caras.forEach((c, k) => {
      const centro = X + W * (k ? 0.75 : 0.25)
      const x0 = centro - ancho / 2
      h.foto(c.foto, x0, y0, ancho, alto)
      for (const r of c.l) {
        const izq = r.lado === 'izquierda'
        const [px, py] = [x0 + r.punto[0] * ancho, y0 + r.punto[1] * alto]
        const borde = izq ? x0 - 0.5 : x0 + ancho + 0.5
        const y = y0 + r.y * alto
        h.quebrada([[borde, y], [px, py]], TINTA, 0.25)
        h.circulo(px, py, 0.75, { relleno: CAL, borde: TINTA, grosor: 0.3 })
        const o = { fuente: 'negrita', cuerpo: 7.8, ancho: 19.6, inter: 1.1 } as const
        const n = h.lineas(MUS[r.id].corto, o).length
        h.texto(MUS[r.id].corto, izq ? borde - 0.8 : borde + 0.8, y - 1.7 * n, { ...o, alinea: izq ? 'right' : 'left' })
      }
      h.texto(c.nombre, centro, y0 + alto + 2.5, { cuerpo: 9, color: SUAVE, alinea: 'center' })
    })
    h.y += alto + 13
  })
  if (dosTonos(b.ids)) h.y = h.texto('Los dos colores solo sirven para separar cada músculo de su vecino.', X, h.y + 1.5, { cuerpo: 9, color: SUAVE })
  h.y += 4
  for (const z of porZonas(b)) {
    const conSitio = z.musculos.some((m) => m.donde)
    filas(h, z.nombre, conSitio ? [44, 68, 66] : [48, 130], null, z.musculos.map((m) => conSitio ? [m.nombre, m.donde, m.funcion] : [m.nombre, m.funcion]))
    h.y += 3
  }
}

async function parejas(h: Hoja, b: De<'parejas'>, u: Util) {
  const lado = 34
  const paso = (W + 6) / 2
  const l: { p: (typeof b.items)[number]; f?: Foto }[] = []
  for (const p of b.items) {
    l.push({ p, f: u.fotos ? await u.fotos.pareja(p.ejercicio, (TIEMPOS as Record<string, number>)[p.ejercicio], p.agonistas, p.antagonistas, p.plano, CLARO) : await cartel(p.ejercicio, CLARO) })
    u.hecho()
  }
  for (let i = 0; i < l.length; i += 2) junto(h, () => {
    if (!i) {
      h.caja(X, h.y + 0.6, 3, 3, TIRA), h.texto(b.nombres[0], X + 5, h.y, { fuente: 'negrita', cuerpo: C })
      h.caja(X + 40, h.y + 0.6, 3, 3, CEDE), h.texto(b.nombres[1], X + 45, h.y, { fuente: 'negrita', cuerpo: C })
      h.y += 8
    }
    l.slice(i, i + 2).forEach(({ p, f }, k) => {
      const x = X + paso * k
      h.foto(f, x, h.y, lado, lado)
      const tx = x + lado + 4
      const ancho = paso - 6 - lado - 4
      let y = h.texto(p.accion, tx, h.y + 1, { fuente: 'negrita', cuerpo: C, ancho, inter: 1.2 }) + 2
      for (const [color, m] of [[TIRA, p.agonistas], [CEDE, p.antagonistas]] as const) {
        h.caja(tx, y + 0.6, 2.4, 2.4, color)
        y = h.texto(lista(nombres(m)), tx + 4, y, { cuerpo: 9.5, ancho: ancho - 4, inter: 1.2 }) + 1.6
      }
      h.texto(EJ.get(p.ejercicio)!.nombre, tx, y, { cuerpo: 8.5, color: SUAVE, ancho, inter: 1.2 })
    })
    h.y += lado + 4
  })
}

function ritmos(h: Hoja, b: De<'ritmos'>) {
  const max = Math.max(...b.items.map((r) => r.trabajo + r.descanso))
  b.items.forEach((r, i) => junto(h, () => {
    if (!i) rotulo(h, 'Relación entre trabajo y descanso')
    h.texto(r.nombre, X, h.y, { fuente: 'negrita', cuerpo: C })
    if (relacion(r.trabajo, r.descanso)) h.texto(relacion(r.trabajo, r.descanso), X + W, h.y - 0.4, { fuente: 'titulo', cuerpo: 12, alinea: 'right' })
    const w = (s: number) => (s / max) * W
    h.marco(X, h.y + 6, w(r.trabajo + r.descanso), 6, TINTA, 0.35, '#ffffff', 0.01)
    h.marco(X, h.y + 6, w(r.trabajo), 6, TINTA, 0.35, CAP[r.capacidad].pintura, 0.01)
    h.y = h.texto(`${r.trabajo} s de trabajo y ${r.descanso} s de descanso. ${r.texto}`, X, h.y + 13.5, { cuerpo: C, ancho: W }) + 4
  }))
  h.y = h.texto('Son ejemplos para clase. La parte de color es el trabajo y la blanca, el descanso.', X, h.y, { cuerpo: 9, color: SUAVE })
}

// ---------------------------------------------------------------- portada y cierre

function qr(h: Hoja, t: string, x: number, y: number, lado: number) {
  const { data, size } = encode(t, { border: 0, ecc: 'M' })
  h.caja(x - 3, y - 3, lado + 6, lado + 6, '#ffffff', 1.5)
  const m = lado / size
  data.forEach((f, j) => f.forEach((v, i) => v && h.caja(x + i * m, y + j * m, m + 0.02, m + 0.02, NOCHE)))
}

async function portada(h: Hoja, c: Curso) {
  const suave = mezcla(PISTA, CAL, 0.78)
  h.caja(0, 0, h.W, h.H, PISTA)
  h.marca(17, 17, 13, CAL)
  h.texto(NOMBRE, 33, 18.6, { fuente: 'titulo', cuerpo: 13, color: CAL })
  h.texto(LEMA, 33, 24.6, { cuerpo: 9, color: suave })
  h.texto(WEB, 192, 20.4, { fuente: 'negrita', cuerpo: 13, color: CAL, alinea: 'right' })

  h.texto('Apuntes de Educación Física', 18, 52, { fuente: 'negrita', cuerpo: 15, color: suave })
  h.texto(c.numero, 16, 58, { fuente: 'titulo', cuerpo: 118, color: CAL })
  h.texto(c.nombre.replace(`${c.numero} de `, ''), 98, 84, { fuente: 'titulo', cuerpo: 34, color: CAL })
  let y = h.texto(c.entrada, 18, 106, { cuerpo: 13, color: CAL, ancho: 160, inter: 1.4 }) + 7
  c.temas.forEach((t, i) => {
    h.texto(String(i + 1), 18, y - 0.4, { fuente: 'titulo', cuerpo: 12, color: CAL })
    y = h.texto(t.titulo, 27, y, { cuerpo: 12, color: CAL }) + 2.2
  })

  const suelo = 246
  const l = c.temas.flatMap((t) => t.bloques.flatMap((b) => b.tipo === 'ejercicios' ? b.ids : [])).slice(0, 4)
  const lado = Math.min(56, (suelo - y) / (1 - SUELO_CARTEL))
  for (const [i, id] of l.entries()) h.foto(await cartel(id), 18 + 33 * i + 16 - lado / 2, suelo - lado * (1 - SUELO_CARTEL), lado, lado)
  h.caja(0, suelo, h.W, 2, CAL)
  h.texto('Nombre', 18, 262, { cuerpo: 11, color: suave })
  h.caja(35, 266.4, 70, 0.25, suave)
  h.texto('Grupo', 112, 262, { cuerpo: 11, color: suave })
  h.caja(126, 266.4, 26, 0.25, suave)
  h.texto(`Diseñado por ${AUTORIA}. Licencia ${LICENCIA.corta}.`, 18, 277, { cuerpo: 9, color: suave })
  qr(h, `https://${WEB}/#/apuntes/${c.id}`, 165, 213, 26)
}

export async function creaApuntes(c: Curso, avance: (v: number) => void): Promise<Blob> {
  const total = 2 + c.temas.reduce((n, t) => n + 1 + t.bloques.reduce((m, b) => m + (b.tipo === 'parejas' ? b.items.length : 0), 0), 0)
  let pasos = 0
  const hecho = () => avance(Math.min(1, ++pasos / total))
  const conParejas = c.temas.some((t) => t.bloques.some((b) => b.tipo === 'parejas'))
  const [h, fotos] = await Promise.all([Hoja.crea(), conParejas ? Fotos.prepara() : null])
  hecho()
  try {
    await portada(h, c)
    hecho()
    h.pagina()
    for (const [i, t] of c.temas.entries()) {
      if (i) h.y += 6
      junto(h, () => {
        h.caja(X, h.y, W, 1.4, PISTA)
        h.y += 5
        h.texto(String(i + 1), X, h.y, { fuente: 'titulo', cuerpo: 20, color: PISTA })
        h.y = h.texto(t.titulo, X + 11, h.y, { fuente: 'titulo', cuerpo: 20, ancho: W - 11, inter: 1.1 }) + 3
        h.y = h.texto(t.idea, X, h.y, { fuente: 'negrita', cuerpo: 12, ancho: W, inter: 1.3 }) + 5
      }, 42)
      for (const b of t.bloques) await bloque(h, b, { fotos, hecho })
      hecho()
    }
  } finally {
    fotos?.libera()
  }

  h.pagina()
  h.y = h.texto('Comprueba lo que sabes', X, h.y, { fuente: 'titulo', cuerpo: 20 }) + 2
  h.y = h.texto('Contesta de memoria. Las respuestas están en las páginas siguientes.', X, h.y, { cuerpo: C, color: SUAVE }) + 6
  let n = 0
  for (const t of c.temas) {
    t.repaso.forEach((r, i) => junto(h, () => {
      if (!i) rotulo(h, t.titulo)
      h.texto(`${n + i + 1}.`, X, h.y, { fuente: 'negrita', cuerpo: C })
      h.y = h.texto(r.pregunta, X + 8, h.y, { cuerpo: C, ancho: W - 8 }) + 7
      for (let k = 0; k < 2; k++) h.caja(X + 8, h.y + k * 7, W - 8, 0.2, '#9fb0d2')
      h.y += 11.5
    }))
    n += t.repaso.length
  }
  h.pagina()
  h.y = h.texto('Respuestas', X, h.y, { fuente: 'titulo', cuerpo: 20 }) + 5
  n = 0
  for (const t of c.temas) for (const r of t.repaso) {
    n++
    junto(h, () => {
      h.texto(`${n}.`, X, h.y, { fuente: 'negrita', cuerpo: C })
      h.y = h.texto(r.respuesta, X + 8, h.y, { cuerpo: C, ancho: W - 8 }) + 2.2
    })
  }
  h.y += 6
  junto(h, () => {
    h.y = h.texto(`Hecho con ${NOMBRE}, ${WEB}. Diseñado por ${AUTORIA}, © David 2026, licencia Creative Commons ${LICENCIA.corta}. Es material educativo para grupos, no un plan de entrenamiento individual. Figuras: MakeHuman (CC0). Músculos: a partir de BodyParts3D, © The Database Center for Life Science, CC Attribution 4.0 International (creativecommons.org/licenses/by/4.0), con modificaciones.`, X, h.y, { cuerpo: 8, color: SUAVE, ancho: W })
  })

  const paginas = h.doc.getNumberOfPages()
  for (let i = 2; i <= paginas; i++) {
    h.doc.setPage(i)
    h.texto(`Apuntes de ${c.nombre}`, X, h.H - 11, { cuerpo: 8.5, color: SUAVE })
    h.texto(WEB, h.W / 2, h.H - 11, { fuente: 'negrita', cuerpo: 9.5, color: PISTA, alinea: 'center' })
    h.doc.link(h.W / 2 - 25, h.H - 13, 50, 7, { url: `https://${WEB}/` })
    h.texto(`${i} de ${paginas}`, X + W, h.H - 11, { cuerpo: 8.5, color: SUAVE, alinea: 'right' })
  }
  h.doc.setProperties({ title: limpia(`Apuntes de ${c.nombre}`), author: AUTORIA, creator: NOMBRE, subject: WEB })
  return h.doc.output('blob')
}
