/** Cuándo ha terminado de verse la primera pantalla, para no quitarle red con descargas que pueden esperar. */

let avisa = () => {}
const portada = new Promise<void>((si) => { avisa = si })
/** La llama la portada cuando su escena ya se ve, o cuando se sabe que no habrá, o al salir de ella. */
export const abiertaPortada = () => avisa()

const pausa = (ms: number) => new Promise<void>((si) => setTimeout(si, ms))
/** Con una red muy lenta tampoco se espera para siempre. */
const TOPE = 20_000

export async function arranque() {
  if (document.readyState !== 'complete') await new Promise((si) => addEventListener('load', si, { once: true }))
  await (/^#?\/?$/.test(location.hash) ? Promise.race([portada, pausa(TOPE)]) : pausa(2500))
}
