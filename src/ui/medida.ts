import { type RefObject, useEffect, useState } from 'react'

/** Tamaño útil de un elemento, siempre al día. */
export function useMedida(ref: RefObject<HTMLElement | null>, inicial = { w: 900, h: 560 }) {
  const [m, setM] = useState(inicial)
  useEffect(() => {
    if (!ref.current) return
    const o = new ResizeObserver(([e]) => setM({ w: e.contentRect.width, h: e.contentRect.height }))
    o.observe(ref.current)
    return () => o.disconnect()
  }, [])
  return m
}
