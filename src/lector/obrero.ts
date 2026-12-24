/** Lee las hojas en segundo plano para que la cámara y los botones no se detengan. La imagen no sale del dispositivo. */
import { grises } from './imagen'
import { mira } from './vista'

export interface Encargo { w: number; h: number; puntos: ArrayBuffer }

addEventListener('message', ({ data: { w, h, puntos } }: MessageEvent<Encargo>) => postMessage(mira(grises(new Uint8ClampedArray(puntos), w, h))))
