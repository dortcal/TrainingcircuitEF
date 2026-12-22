/**
 * Marcador de la sesión. El color dice qué toca sin leer nada: amarillo, trabajar; blanco, cambiar o recuperar.
 * El nivel baja con el tiempo y las cifras se leen desde el fondo de la pista.
 */
import type { ReactNode } from 'react'
import { ejercicioDe, type Tramo } from '../../dominio/circuitos/calculo'
import { cambiaDeLado, rotuloDe } from '../../dominio/circuitos/sesion'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { reloj } from '../../nucleo/formato'
import { clase } from '../controles'
import type { Instante } from './usaReloj'

export const tonoDe = (t: Tramo) => (t.tipo === 'trabajo' ? 'trabajo' : t.tipo === 'calentamiento' || t.tipo === 'calma' ? 'suave' : 'pausa')

export function Marcador({ c, x, detalle, extra }: { c: Circuito; x: Instante; detalle?: string; extra?: ReactNode }) {
  const r = rotuloDe(c, x.tramo)
  const s = c.estaciones[x.tramo.paso]
  const abierto = x.tramo.abierto
  const lado = x.tramo.tipo === 'trabajo' && c.organizacion === 'simultaneo' && cambiaDeLado(s) && x.mitad
  const cifra = abierto ? String(s.repeticiones) : x.queda < 60 ? String(x.queda) : reloj(x.queda)
  const titulo = !x.anda && !x.fin ? 'En pausa' : lado ? 'Ahora, el otro lado' : r.titulo
  const cara = (
    <>
      <b className="marcador-titulo">{titulo}</b>
      <span className={clase('cifra marcador-cifra', cifra.length > 3 && 'marcador-larga')} key={!abierto && x.queda <= 3 ? x.queda : 'c'}>{cifra}</span>
      <span className="marcador-detalle">
        {abierto && <>{ejercicioDe(s).dosis.porLado ? 'repeticiones por lado' : 'repeticiones'}, sin prisa. Llevan {reloj(x.lleva)}.<br /></>}
        {detalle ?? r.detalle}
      </span>
    </>
  )
  return (
    <section className={clase('marcador', `marcador-${tonoDe(x.tramo)}`, !x.anda && 'marcador-quieto', !abierto && x.anda && x.queda <= 3 && 'marcador-final')} aria-label="Marcador">
      <div className="marcador-cara" role="timer">{cara}</div>
      <div className="marcador-cara marcador-llena" aria-hidden>{cara}</div>
      <i className="marcador-linea" aria-hidden />
      <p className="solo-lector" aria-live="assertive">{titulo}. {detalle ?? r.detalle}.</p>
      {extra}
    </section>
  )
}
