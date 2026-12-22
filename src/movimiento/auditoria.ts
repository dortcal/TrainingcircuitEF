/** Control automático de una animación: suelo, apoyos que resbalan y límites articulares. */
import { type V3, largo, qconj, qmul, qrot, restar } from './mat'
import { LADOS } from './esqueleto'
import { type Clip, type Horneado, leer } from './clip'
import { esApoyoPie } from './postura'
import type { Cuerpo } from './solver'

export interface Informe {
  id: string
  /** Mayor profundidad bajo el suelo (cm) y dónde. */
  hundido: number
  hueso: string
  cuando: number
  /** Mayor distancia del cuerpo al suelo sin estar saltando (cm). */
  flota: number
  avisos: string[]
}

const angX = (q: readonly number[]) => {
  const a = (2 * Math.atan2(q[0], q[3]) * 180) / Math.PI
  return a > 180 ? a - 360 : a < -180 ? a + 360 : a
}

export function auditar(clip: Clip, horno: { cuerpo: Cuerpo; preparar(c: Clip): Horneado[] }): Informe[] {
  const H = horno.preparar(clip)
  const c = horno.cuerpo
  return H.map((h, k) => {
    let hundido = 0, hueso = '', cuando = 0, flota = 0
    const avisos = new Set<string>()
    const pista = clip.actores[k]
    const pasos = Math.min(48, h.n)
    const antes: Record<string, { p: V3; q: number }> = {}
    const pisaAlgo = pista.cuadros.some(({ p }) => esApoyoPie(p.pierna) || esApoyoPie(p.piernaI) || esApoyoPie(p.piernaD) || p.apoyo !== 'libre')
    for (let i = 0; i < pasos; i++) {
      const t = (i / pasos) * clip.dur
      c.cargar(leer(h, t))
      c.mundo()
      const S = c.sondas!
      let y0 = Infinity, b = 0
      for (let j = 0; j < S.n; j++) {
        const y = S.posicion(c, j)[1]
        if (y < y0) (y0 = y), (b = S.dom[j])
      }
      if (-y0 > hundido) (hundido = -y0), (hueso = c.e.huesos[b].nombre), (cuando = t)
      let q = 0
      while (q < pista.cuadros.length - 1 && t >= pista.cuadros[q + 1].t) q++
      if (pisaAlgo && !clip.cinta && !pista.cuadros[q].vuela) flota = Math.max(flota, y0)
      for (const l of LADOS) {
        const rod = angX(c.q[c.e.indice[`pierna${l}`]])
        if (rod > 158) avisos.add(`rodilla ${l} ${rod.toFixed(0)}° en ${t.toFixed(2)}`)
        const cod = -angX(c.q[c.e.indice[`antebrazo${l}`]])
        if (cod > 153) avisos.add(`codo ${l} ${cod.toFixed(0)}° en ${t.toFixed(2)}`)
        const tob = -angX(c.q[c.e.indice[`pie${l}`]])
        if (tob > 42 || tob < -62) avisos.add(`tobillo ${l} ${tob.toFixed(0)}° en ${t.toFixed(2)}`)
        // cadera: ángulo del muslo respecto a la pelvis
        const d = qrot(qmul(qconj(c.qm('pelvis')), c.qm(`musloGiro${l}`)), [0, -1, 0])
        const flex = (Math.atan2(d[2], -d[1]) * 180) / Math.PI
        if (flex < -32 && d[1] < 0.2) avisos.add(`cadera ${l} extendida ${flex.toFixed(0)}° en ${t.toFixed(2)}`)
        // muñeca
        const m = c.q[c.e.indice[`mano${l}`]]
        const mu = qrot(m, [0, -1, 0])
        const am = (Math.acos(Math.min(1, -mu[1])) * 180) / Math.PI
        if (am > 98) avisos.add(`muñeca ${l} ${am.toFixed(0)}° en ${t.toFixed(2)}`)
        // apoyo que resbala
        const K = pista.cuadros, A = K[q].p, B = (K[q + 1] ?? K[0]).p
        const pa = (l === 'I' ? A.piernaI : A.piernaD) ?? A.pierna, pb = (l === 'I' ? B.piernaI : B.piernaD) ?? B.pierna
        const n = `puntera${l}`
        const p = c.pm(n)
        if (!clip.cinta && esApoyoPie(pa) && esApoyoPie(pb) && antes[n]?.q === q && Math.hypot(pa.pie[0] - pb.pie[0], pa.pie[1] - pb.pie[1]) < 1e-3 && !A.sitio && !B.sitio) {
          const r = largo(restar([p[0], 0, p[2]], [antes[n].p[0], 0, antes[n].p[2]]))
          if (r > 0.012) avisos.add(`pie ${l} resbala ${(r * 100).toFixed(1)} cm en ${t.toFixed(2)}`)
        }
        antes[n] = { p, q }
      }
    }
    return { id: clip.id + (k ? '#2' : ''), hundido: +(hundido * 100).toFixed(1), hueso, cuando: +cuando.toFixed(2), flota: +(flota * 100).toFixed(1), avisos: [...avisos].slice(0, 5) }
  })
}
