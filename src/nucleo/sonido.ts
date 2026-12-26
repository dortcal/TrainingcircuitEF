/** Señales de la sesión, sintetizadas al momento: no hay archivos que descargar y funcionan sin conexión. */
let contexto: AudioContext | null = null
let salida: GainNode | null = null

/** Los navegadores solo dejan sonar después de un toque: hay que llamarla desde el botón que empieza la sesión. */
export function preparaSonido() {
  try {
    if (!contexto) {
      contexto = new AudioContext()
      const limite = contexto.createDynamicsCompressor()
      salida = contexto.createGain()
      salida.gain.value = 0.9
      salida.connect(limite).connect(contexto.destination)
    }
    void contexto.resume()
  } catch { contexto = null }
}

interface Nota { hz: number; hasta?: number; en?: number; dura: number; volumen?: number; onda?: OscillatorType }
function nota({ hz, hasta, en = 0, dura, volumen = 0.5, onda = 'triangle' }: Nota) {
  if (!contexto || !salida) return
  const t = contexto.currentTime + en + 0.01
  const o = contexto.createOscillator()
  const g = contexto.createGain()
  o.type = onda
  o.frequency.setValueAtTime(hz, t)
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dura)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(volumen, t + 0.012)
  g.gain.setValueAtTime(volumen, t + Math.max(0.014, dura - 0.05))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura)
  o.connect(g).connect(salida)
  o.start(t)
  o.stop(t + dura + 0.02)
}

/** Silbato de bolita: dos silbidos muy juntos que la bolita interrumpe unas cuarenta veces por segundo. */
function silbato(dura: number, en = 0) {
  if (!contexto || !salida) return
  const t = contexto.currentTime + en + 0.01
  const bolita = contexto.createOscillator()
  const tiembla = contexto.createGain()
  const corta = contexto.createGain()
  const g = contexto.createGain()
  bolita.type = 'square'
  bolita.frequency.value = 41
  tiembla.gain.value = 95
  corta.gain.value = 0.16
  bolita.connect(tiembla)
  bolita.connect(corta).connect(g.gain)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.26, t + 0.02)
  g.gain.setValueAtTime(0.26, t + dura - 0.06)
  g.gain.linearRampToValueAtTime(0, t + dura)
  const cierre = contexto.createGain()
  cierre.gain.setValueAtTime(1, t + dura - 0.05)
  cierre.gain.linearRampToValueAtTime(0, t + dura)
  g.connect(cierre).connect(salida)
  for (const hz of [2520, 2790]) {
    const o = contexto.createOscillator()
    o.type = 'sine'
    o.frequency.value = hz
    tiembla.connect(o.frequency)
    o.connect(g)
    o.start(t)
    o.stop(t + dura + 0.02)
  }
  bolita.start(t)
  bolita.stop(t + dura + 0.02)
}

export const SENALES = {
  /** Tres, dos, uno. */
  cuenta: () => nota({ hz: 880, dura: 0.13, volumen: 0.45 }),
  trabajo: () => silbato(0.62),
  descanso: () => { silbato(0.16); silbato(0.3, 0.24) },
  /** A mitad de un ejercicio que se hace con los dos lados. */
  lado: () => { nota({ hz: 660, dura: 0.12 }); nota({ hz: 990, dura: 0.2, en: 0.15 }) },
  /** Una hoja de respuestas leída: se puede pasar la siguiente sin mirar la pantalla. */
  hoja: () => { nota({ hz: 880, dura: 0.08, volumen: 0.4 }); nota({ hz: 1320, dura: 0.12, en: 0.09, volumen: 0.4 }) },
  /** Una hoja que hay que mirar. */
  mira: () => nota({ hz: 330, dura: 0.22, volumen: 0.45 }),
  fin: () => { silbato(0.3); silbato(0.3, 0.42); silbato(0.95, 0.84) },
}
export type Senal = keyof typeof SENALES

// ---------------------------------------------------------------- voz del dispositivo

const vozEspanola = () => speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('es'))
/** Algunos navegadores tardan un momento en decir qué voces tienen. */
export async function hayVoz(): Promise<boolean> {
  if (!('speechSynthesis' in window)) return false
  if (speechSynthesis.getVoices().length) return !!vozEspanola()
  await new Promise<void>((r) => {
    speechSynthesis.addEventListener('voiceschanged', () => r(), { once: true })
    setTimeout(r, 1500)
  })
  return !!vozEspanola()
}
export function habla(texto: string) {
  const voz = vozEspanola()
  if (!voz) return
  const m = new SpeechSynthesisUtterance(texto)
  m.voice = voz
  m.lang = voz.lang
  speechSynthesis.cancel()
  speechSynthesis.speak(m)
}
export const calla = () => { if ('speechSynthesis' in window) speechSynthesis.cancel() }
