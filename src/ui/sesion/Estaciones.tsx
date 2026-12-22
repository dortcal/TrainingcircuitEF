/** Todas las estaciones a la vez, en movimiento. En una rotación, el letrero de cada grupo viaja a su siguiente puesto. */
import { type CSSProperties, useLayoutEffect, useRef } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe, gruposDe, puestoDe } from '../../dominio/circuitos/calculo'
import { cambiaDeLado } from '../../dominio/circuitos/sesion'
import { medidaDe, retoDe } from '../../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../../dominio/circuitos/tipos'
import { movimientoReducido } from '../../nucleo/medios'
import { clase } from '../controles'
import { Figura } from '../Figura'
import { Icono } from '../iconos'
import { useMedida } from '../medida'

/** Columnas con las que las figuras quedan más grandes en el hueco disponible. */
function columnas(n: number, w: number, h: number, minimo: number) {
  let mejor = 1
  let lado = 0
  for (let k = 1; k <= n; k++) {
    const l = Math.min(w / k, h / Math.ceil(n / k) / 1.3)
    if (l > lado + 0.5) lado = l, mejor = k
  }
  // En pantallas pequeñas es preferible desplazarse a no ver nada.
  return lado < minimo ? Math.max(1, Math.floor(w / minimo)) : mejor
}

export function Estaciones({ c, paso, mitad, alAbrir }: { c: Circuito; paso: number; mitad?: boolean; alAbrir: (s: Estacion) => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const { w, h } = useMedida(ref, { w: 960, h: 600 })
  const n = c.estaciones.length
  const k = columnas(n, w, h, 158)
  const grupos = gruposDe(c)

  const antes = useRef(new Map<string, DOMRect>())
  useLayoutEffect(() => {
    const letreros = ref.current!.querySelectorAll<HTMLElement>('[data-grupo]')
    const ahora = new Map<string, DOMRect>()
    letreros.forEach((l) => {
      const id = l.dataset.grupo!
      const r = l.getBoundingClientRect()
      const a = antes.current.get(id)
      ahora.set(id, r)
      if (!a || movimientoReducido() || (Math.abs(a.x - r.x) < 2 && Math.abs(a.y - r.y) < 2)) return
      const dx = a.x - r.x
      const dy = a.y - r.y
      l.animate([
        { transform: `translate(${dx}px, ${dy}px)`, zIndex: 3 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 26}px) scale(1.16)`, zIndex: 3, offset: 0.5 },
        { transform: 'none', zIndex: 3 },
      ], { duration: 900, delay: 60 * Number(id), easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' })
    })
    antes.current = ahora
  }, [paso, k, w, h])

  return (
    <ol ref={ref} className={clase('puestos', n > 9 && 'puestos-muchos')} style={{ '--k': k, '--f': Math.ceil(n / k) } as CSSProperties}>
      {c.estaciones.map((s, i) => {
        const e = ejercicioDe(s)
        const m = medidaDe(s)
        const reto = retoDe(c, s)
        const grupo = Array.from({ length: grupos }, (_, g) => g).find((g) => puestoDe(c, g, paso) === i)
        return (
          <li key={s.id} style={{ '--c': CAP[e.capacidad].pintura } as CSSProperties}>
            <Figura e={e} clave={`sesion-${s.id}`} siempre perezosa={false} fps={n > 6 ? 30 : undefined} />
            <i className="cifra puestos-n">{i + 1}</i>
            {grupo !== undefined && <span className="letrero" data-grupo={grupo}><Icono nombre="personas" tamano={18} />Grupo {grupo + 1}</span>}
            <div>
              <button type="button" onClick={() => alAbrir(s)}><b>{e.nombre}</b></button>
              <p>
                {mitad && cambiaDeLado(s) ? <strong>Ahora, el otro lado</strong>
                  : reto ? <><span className="cifra">{reto}</span> en equipo</>
                  : <><span className="cifra">{m.cifra}</span> {s.medida === 'tiempo' && m.nota ? 'y cambio de lado' : m.nota}</>}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
