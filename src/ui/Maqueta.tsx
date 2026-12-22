/** El circuito como una maqueta: la pista en perspectiva y, de pie sobre cada estación, quien la demuestra. */
import '../estilos/maqueta.css'
import type { CSSProperties } from 'react'
import { CAP } from '../dominio/capacidades'
import { ejercicioDe } from '../dominio/circuitos/calculo'
import { lineasDePista, plano, type Punto } from '../dominio/circuitos/pista'
import type { Circuito } from '../dominio/circuitos/tipos'
import { plural } from '../nucleo/formato'
import { clase } from './controles'
import { Figura } from './Figura'

const ANCHO = 1000
const ALTO = 560
const INCLINA = (42 * Math.PI) / 180
/** Franja de suelo que rodea las líneas de la pista, en metros por cada metro de largo. */
const BORDE = 0.045
/** La miniatura mide 2,3 m de alto y deja un 12 % por debajo del suelo (véase `ENCUADRE`). */
const BAJO_SUELO = 0.12

/** Proyecta metros de la pista en la caja de la maqueta. El borde cercano ocupa todo el ancho. */
function camara({ largo: L, ancho: A }: Circuito['pista']) {
  const borde = L * BORDE
  const R = L * 1.45
  const cerca = A / 2 + borde
  const k = (ANCHO * (R - cerca * Math.cos(INCLINA))) / (L + 2 * borde)
  const lejos = (y: number) => R - (y - A / 2) * Math.cos(INCLINA)
  const crudo = (x: number, y: number): Punto => [ANCHO / 2 + ((x - L / 2) * k) / lejos(y), ((y - A / 2) * Math.sin(INCLINA) * k) / lejos(y)]
  const baja = ALTO - 16 - crudo(0, A + borde)[1]
  return {
    borde,
    punto: (x: number, y: number): Punto => { const [a, b] = crudo(x, y); return [a, b + baja] },
    /** Tamaño relativo de lo que está en esa fila: 1 en el centro de la pista. */
    escala: (y: number) => R / lejos(y),
  }
}

const camino = (l: Punto[]) => `M${l.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`
const ladoPara = (n: number) => (n <= 4 ? 0.33 : n <= 6 ? 0.285 : n <= 8 ? 0.245 : n <= 10 ? 0.21 : 0.185)

export function Maqueta({ c, perezosa = true, className }: { c: Circuito; perezosa?: boolean; className?: string }) {
  const { largo: L, ancho: A } = c.pista
  const cam = camara(c.pista)
  const b = cam.borde
  const suelo = [[-b, -b], [L + b, -b], [L + b, A + b], [-b, A + b]].map(([x, y]) => cam.punto(x, y))
  const sitios = plano(c).map(({ s, p, r }, i) => ({ s, p, r, i, e: ejercicioDe(s) }))
  const lado = ladoPara(sitios.length) * ANCHO
  return (
    <span className={clase('maqueta', className)} role="img" aria-label={sitios.length ? `Pista con ${plural(sitios.length, 'estación', 'estaciones')}: ${sitios.map((x) => x.e.nombre.toLowerCase()).join(', ')}` : 'Pista todavía vacía'}>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden>
        <path className="maqueta-canto" d={`${camino([suelo[3], suelo[2]])}v14H${suelo[3][0].toFixed(1)}z`} />
        <path className="maqueta-suelo" d={`${camino(suelo)}z`} />
        <path className="maqueta-lineas" d={lineasDePista(c.pista).map((l) => camino(l.map(([x, y]) => cam.punto(x, y)))).join('')} />
        {sitios.map(({ s, r, e, i, p }) => {
          const zona = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]].map(([x, y]) => cam.punto(x, y))
          const [x, y] = cam.punto(r.x, r.y + r.h)
          // El número se pinta tumbado en el suelo: se inclina con la misma perspectiva que la pista.
          const [ax, ay] = cam.punto(r.x + 1, r.y + r.h)
          const [bx, by] = cam.punto(r.x, r.y + r.h + 1)
          const [px, py] = cam.punto(p.x, p.y)
          const t = lado * cam.escala(p.y)
          return (
            <g key={s.id} style={{ '--c': CAP[e.capacidad].pintura } as CSSProperties}>
              <path className="maqueta-zona" d={`${camino(zona)}z`} />
              <ellipse className="maqueta-sombra" cx={px} cy={py} rx={t * 0.17} ry={t * 0.045} />
              <text className="cifra" transform={`matrix(${ax - x} ${ay - y} ${bx - x} ${by - y} ${x} ${y})`} fontSize={L * 0.074} x={0} y={L * 0.066}>{i + 1}</text>
            </g>
          )
        })}
      </svg>
      {[...sitios].sort((m, n) => m.p.y - n.p.y).map(({ s, p, e }) => {
        const [x, y] = cam.punto(p.x, p.y)
        const t = lado * cam.escala(p.y)
        return (
          <span key={s.id} className="maqueta-figura" style={{ left: `${(x - t / 2) / ANCHO * 100}%`, top: `${((y - t * (1 - BAJO_SUELO)) / ALTO) * 100}%`, width: `${(t / ANCHO) * 100}%` }}>
            <Figura e={e} clave={`${c.id}/${s.id}`} boton={false} perezosa={perezosa} fps={30} />
          </span>
        )
      })}
    </span>
  )
}
