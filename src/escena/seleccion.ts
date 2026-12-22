/** Qué músculo hay bajo el dedo: se dibuja un solo píxel, con un color distinto por pieza, y se lee. */
import * as THREE from 'three'
import type { Escena, Util } from './escena'

const CAPA = 1
const tinte = (valor: string) => {
  const m = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aDatos;\nflat out float vPieza;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPieza = ${valor};`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nflat in float vPieza;')
      .replace('#include <dithering_fragment>', 'gl_FragColor = vec4(vPieza / 255., 0., 0., 1.);')
  }
  m.customProgramCacheKey = () => `pieza:${valor}`
  return m
}
let recursos: { pieza: THREE.Material; cuerpo: THREE.Material; blanco: THREE.WebGLRenderTarget } | null = null

/** `x` e `y` en píxeles del lienzo de tamaño `w` × `h`, desde la esquina superior izquierda. */
export async function piezaEn(e: Escena, x: number, y: number, w: number, h: number, util?: Util): Promise<string | null> {
  // el maniquí tapa lo que queda detrás, pero no es ningún músculo
  const { pieza, cuerpo, blanco } = (recursos ??= { pieza: tinte('aDatos.x + 1.'), cuerpo: tinte('0.'), blanco: new THREE.WebGLRenderTarget(1, 1) })
  const r = e.motor.renderer
  const { scene, camera } = e
  const vuelve: (() => void)[] = []
  for (const a of e.actores) for (const [malla, m] of [[a.maniqui, cuerpo], [a.musculos, pieza]] as const) {
    const antes = malla.material
    malla.material = m
    malla.layers.enable(CAPA)
    vuelve.push(() => { malla.material = antes })
  }
  const fondo = scene.background
  scene.background = null
  camera.layers.set(CAPA)
  e.proporcion(w, h, { x: (util?.x ?? 0) - x, y: (util?.y ?? 0) - y, w: util?.w ?? w, h: util?.h ?? h }, [1, 1])
  r.shadowMap.autoUpdate = false
  r.setRenderTarget(blanco)
  r.clear()
  r.render(scene, camera)
  r.setRenderTarget(null)
  r.shadowMap.autoUpdate = true
  camera.layers.set(0)
  scene.background = fondo
  vuelve.forEach((f) => f())
  e.proporcion(w, h, util)
  const color = new Uint8Array(4)
  await r.readRenderTargetPixelsAsync(blanco, 0, 0, 1, 1, color)
  const p = e.horno.rec.archivo.cab.partes[color[0] - 1]
  return p && !p.neutra ? p.id : null
}
