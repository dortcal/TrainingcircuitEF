/**
 * Un único contexto WebGL para toda la aplicación. Cada pantalla tiene su propio lienzo 2D: el motor dibuja la
 * escena y la copia allí. Así no hay límite de vistas simultáneas ni programas compilados dos veces.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export class Motor {
  readonly renderer: THREE.WebGLRenderer
  readonly lienzo: HTMLCanvasElement
  readonly entorno: THREE.Texture
  /** Dibujo por software: conviene bajar la calidad desde el principio. */
  readonly lento: boolean
  private w = 0
  private h = 0

  constructor(lienzo = document.createElement('canvas'), opciones: { conservar?: boolean } = {}) {
    this.lienzo = lienzo
    const r = new THREE.WebGLRenderer({
      canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: opciones.conservar,
    })
    this.renderer = r
    r.setPixelRatio(1)
    r.setClearColor(0, 0)
    r.toneMapping = THREE.NeutralToneMapping
    r.toneMappingExposure = 1
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap
    r.setScissorTest(true)
    const pm = new THREE.PMREMGenerator(r)
    this.entorno = pm.fromScene(new RoomEnvironment(), 0.05).texture
    pm.dispose()
    const gl = r.getContext()
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const nombre = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    this.lento = /swiftshader|llvmpipe|software|basic render/i.test(nombre)
  }

  /** Dibuja en la esquina inferior izquierda; el lienzo solo crece, para no reservar memoria en cada vista. */
  dibuja(escena: THREE.Scene, camara: THREE.Camera, w: number, h: number) {
    if (w > this.w || h > this.h) {
      this.w = Math.max(w, this.w)
      this.h = Math.max(h, this.h)
      this.renderer.setSize(this.w, this.h, false)
    }
    this.renderer.setViewport(0, 0, w, h)
    this.renderer.setScissor(0, 0, w, h)
    this.renderer.render(escena, camara)
  }
  copia(destino: CanvasRenderingContext2D, w: number, h: number, x = 0, y = 0) {
    destino.clearRect(x, y, w, h)
    destino.drawImage(this.lienzo, 0, this.h - h, w, h, x, y, w, h)
  }
  liberar() {
    this.entorno.dispose()
    this.renderer.dispose()
  }
}
