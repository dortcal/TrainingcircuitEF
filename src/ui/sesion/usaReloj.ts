/** El reloj de la sesión dentro de React: señales, voz y memoria por si se recarga la página. */
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react'
import type { Tramo } from '../../dominio/circuitos/calculo'
import { cambiaDeLado, rotuloDe } from '../../dominio/circuitos/sesion'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { Cronometro } from '../../nucleo/cronometro'
import { calla, habla, preparaSonido, type Senal, SENALES } from '../../nucleo/sonido'

export type Avisa = 'silbato' | 'voz' | 'nada'

/** Lo que cambia, como mucho, una vez por segundo. El nivel del marcador se pinta aparte, en cada fotograma. */
export interface Instante {
  i: number
  tramo: Tramo
  /** Segundos enteros que quedan, como los cuenta la gente: 3, 2, 1. */
  queda: number
  lleva: number
  anda: boolean
  fin: boolean
  /** Ya ha pasado la mitad del tramo. */
  mitad: boolean
  /** Segundos que quedan de toda la sesión. */
  total: number
}

function fotoDe(crono: Cronometro, guia: Tramo[]): Instante {
  const { paso, lleva, anda, fin } = crono.lee()
  const tramo = guia[paso]
  const dura = tramo.segundos * 1000
  return {
    i: paso, tramo, anda, fin, lleva: Math.floor(lleva / 1000),
    queda: tramo.abierto ? tramo.segundos : Math.max(0, Math.ceil((dura - lleva) / 1000 - 1e-3)),
    mitad: !tramo.abierto && lleva >= dura / 2, total: Math.ceil(crono.restante()),
  }
}
/** Parte del tramo que queda, de 1 a 0. */
function nivelDe(crono: Cronometro, guia: Tramo[]) {
  const { paso, lleva } = crono.lee()
  const t = guia[paso]
  return t.abierto ? 1 : Math.max(0, 1 - lleva / (t.segundos * 1000))
}

// ---------------------------------------------------------------- sesión a medias

const CLAVE = 'tef.sesion'
interface Guardada { id: string; firma: string; i: number; lleva: number; cuando: number }
const firmaDe = (guia: Tramo[]) => guia.map((t) => t.segundos).join()

/** Sesión sin terminar de este mismo circuito, si se dejó hace menos de tres horas. */
export function aMedias(id: string, guia: Tramo[]): { i: number; lleva: number } | null {
  try {
    const g = JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') as Guardada | null
    if (!g || g.id !== id || g.firma !== firmaDe(guia) || Date.now() - g.cuando > 3 * 3600e3) return null
    return { i: g.i, lleva: g.lleva }
  } catch { return null }
}
function recuerda(g: Guardada | null) {
  try { g ? sessionStorage.setItem(CLAVE, JSON.stringify(g)) : sessionStorage.removeItem(CLAVE) } catch { /* navegación privada */ }
}

// ---------------------------------------------------------------- reloj

const SENAL_DE: Record<Tramo['tipo'], Senal> = {
  calentamiento: 'trabajo', preparacion: 'lado', trabajo: 'trabajo', cambio: 'lado', descanso: 'descanso', ronda: 'descanso', calma: 'descanso',
}

export function useReloj(c: Circuito, guia: Tramo[], avisa: Avisa, marco: RefObject<HTMLElement | null>) {
  const [crono, setCrono] = useState(() => new Cronometro(guia))
  const [empezada, setEmpezada] = useState(false)
  const [ahora, setAhora] = useState(() => fotoDe(crono, guia))
  const previo = useRef(ahora)
  const comoAvisa = useRef(avisa)
  comoAvisa.current = avisa

  const mira = useCallback(() => {
    const suena = (s: Senal, voz = '') => {
      if (comoAvisa.current !== 'nada') SENALES[s]()
      if (voz && comoAvisa.current === 'voz') setTimeout(() => habla(voz), 750)
    }
    const x = fotoDe(crono, guia)
    const antes = previo.current
    const lados = () => (c.organizacion === 'rotacion' ? c.estaciones.some(cambiaDeLado) : cambiaDeLado(c.estaciones[x.tramo.paso]))
    if (x.fin && !antes.fin) suena('fin', 'Sesión terminada. Buen trabajo.')
    else if (x.anda && x.i !== antes.i) suena(SENAL_DE[x.tramo.tipo], rotuloDe(c, x.tramo).voz)
    else if (x.anda && !x.tramo.abierto) {
      if (x.queda !== antes.queda && x.queda <= 3 && x.queda > 0) suena('cuenta')
      else if (x.mitad && !antes.mitad && x.tramo.tipo === 'trabajo' && lados()) suena('lado', 'Cambio de lado.')
    }
    if ((Object.keys(x) as (keyof Instante)[]).every((k) => x[k] === antes[k])) return
    previo.current = x
    setAhora(x)
    recuerda(x.fin ? null : { id: c.id, firma: firmaDe(guia), i: x.i, lleva: x.lleva * 1000, cuando: Date.now() })
  }, [crono, guia, c])

  // Las señales no dependen de los fotogramas: siguen aunque la pestaña quede detrás.
  useEffect(() => {
    if (!empezada) return
    mira()
    const id = setInterval(mira, 50)
    return () => clearInterval(id)
  }, [empezada, mira])

  // El nivel del marcador baja sin saltos y sin volver a componer la pantalla.
  useEffect(() => {
    const pinta = () => marco.current?.style.setProperty('--p', String(nivelDe(crono, guia)))
    pinta()
    if (!empezada || !ahora.anda) return
    let id = requestAnimationFrame(function sigue() {
      pinta()
      id = requestAnimationFrame(sigue)
    })
    return () => cancelAnimationFrame(id)
  }, [empezada, ahora.anda, ahora.i, crono, guia])

  useEffect(() => calla, [])

  const estrena = (n: Cronometro, enMarcha: boolean) => {
    const x = fotoDe(n, guia)
    // Al ponerse en marcha, el primer tramo también se anuncia.
    previo.current = enMarcha ? { ...x, i: -1 } : x
    setCrono(n)
    setAhora(x)
    setEmpezada(enMarcha)
  }
  return {
    ahora, empezada,
    empieza(inicio?: { i: number; lleva: number }) {
      preparaSonido()
      const n = new Cronometro(guia, undefined, inicio && { paso: inicio.i, lleva: inicio.lleva })
      n.sigue()
      estrena(n, true)
    },
    alterna() {
      preparaSonido()
      if (crono.lee().anda) crono.para(), calla()
      else crono.sigue()
      mira()
    },
    siguiente() { crono.siguiente(); mira() },
    anterior() { crono.anterior(); mira() },
    vuelve() { recuerda(null); calla(); estrena(new Cronometro(guia), false) },
  }
}
export type Reloj = ReturnType<typeof useReloj>
