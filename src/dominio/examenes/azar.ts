/** Azar repetible: con la misma semilla sale siempre lo mismo. */
export type Dado = () => number

export function dado(semilla: number): Dado {
  let s = semilla >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function semillaDe(texto: string): number {
  let h = 2166136261
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619)
  return h >>> 0
}
export function baraja<T>(l: readonly T[], d: Dado): T[] {
  const r = [...l]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(d() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
