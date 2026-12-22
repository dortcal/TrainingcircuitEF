/** Genera el PDF en el propio navegador. La parte pesada solo se descarga al pulsar. */
import { useState } from 'react'
import type { Circuito } from '../dominio/circuitos/tipos'
import { nombreArchivo } from '../nucleo/formato'
import { descarga } from '../persistencia/compartir'
import { avisa, clase } from './controles'
import { Icono } from './iconos'

const TIPOS = {
  documento: { texto: 'Descargar PDF', aviso: 'PDF descargado.', archivo: '' },
  carteles: { texto: 'Carteles', aviso: 'Carteles descargados, uno por estación.', archivo: '-carteles' },
}

export function BotonPdf({ c, tipo = 'documento', className = 'boton boton-linea', texto = TIPOS[tipo].texto, preparando = 'Preparando ' }: {
  c: Circuito
  tipo?: keyof typeof TIPOS
  className?: string
  texto?: string
  /** Texto que acompaña al porcentaje mientras se crea. */
  preparando?: string
}) {
  const { aviso, archivo } = TIPOS[tipo]
  const [hecho, setHecho] = useState<number | null>(null)
  const genera = async () => {
    setHecho(0)
    try {
      const { creaPdf } = await import('../pdf/documento')
      descarga(await creaPdf(c, tipo, setHecho), `${nombreArchivo(c.nombre)}${archivo}.pdf`)
      avisa(aviso)
    } catch (e) {
      console.error(e)
      avisa('No se ha podido crear el PDF en este navegador. Prueba con Chrome, Edge, Firefox o Safari actualizados.')
    }
    setHecho(null)
  }
  return (
    <button type="button" className={clase(className, 'boton-pdf')} onClick={genera} disabled={hecho !== null || !c.estaciones.length}>
      <Icono nombre="documento" /><span>{hecho === null ? texto : `${preparando}${Math.round(hecho * 100)} %`}</span>
    </button>
  )
}
