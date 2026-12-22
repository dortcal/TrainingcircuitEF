/** Calcula animaciones fuera del hilo principal para que la interfaz no se detenga. */
import type { Horneado } from '../movimiento/clip'
import { CLIPS } from '../movimiento/clips'
import { POSES } from '../movimiento/clips/poses'
import { abrirFigura, Esqueleto } from '../movimiento/esqueleto'
import { Cuerpo } from '../movimiento/solver'
import { Sondas } from '../movimiento/sondas'
import { hornearTodo } from './horno.nucleo'

export type Encargo = { figura: Uint8Array } | { n: number; id: string }
export type Entrega = { n: number; h: Horneado[] } | { n: number; error: string }

let cuerpo: Cuerpo | null = null

const yo = self as unknown as { onmessage: (e: MessageEvent<Encargo>) => void; postMessage: (m: Entrega, t: Transferable[]) => void }
yo.onmessage = ({ data }) => {
  if ('figura' in data) {
    const archivo = abrirFigura(data.figura)
    cuerpo = new Cuerpo(new Esqueleto(archivo.cab))
    cuerpo.sondas = new Sondas(archivo)
    return
  }
  try {
    const h = hornearTodo(CLIPS[data.id] ?? POSES[data.id], cuerpo!)
    yo.postMessage({ n: data.n, h }, h.flatMap((x) => [x.raiz.buffer, x.rot.buffer]) as Transferable[])
  } catch (e) {
    yo.postMessage({ n: data.n, error: String(e) }, [])
  }
}
