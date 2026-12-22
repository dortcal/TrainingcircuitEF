/**
 * Materiales de la figura. Todo se pinta por código (sin texturas): zonas de color, ribetes, cara,
 * mechones y fibras musculares, de modo que la descarga es mínima y el dibujo es nítido a cualquier tamaño.
 */
import * as THREE from 'three'
import type { Cabecera } from '../movimiento/esqueleto'

export interface Aspecto {
  piel: string
  labio: string
  pelo: string
  peloLuz: string
  iris: string
  camiseta: string
  franja: string
  pantalon: string
  vivo: string
  calcetin: string
  zapatilla: string
  suela: string
  goma: string
}

/** Boca en la malla de reposo: altura de la unión, borde superior, borde inferior y media anchura. */
export const BOCA = [1.383, 1.3962, 1.3712, 0.0232] as const

const lineal = (c: string) => new THREE.Color(c)

/** Corte del «escáner» que cambia de la figura vestida a la anatómica. */
export interface Escaner {
  uCorte: { value: number }
  uSentido: { value: number }
  uBrillo: { value: THREE.Color }
}
export const escaner = (): Escaner => ({ uCorte: { value: 9 }, uSentido: { value: 1 }, uBrillo: { value: new THREE.Color('#ffd21f') } })

const VERT_COMUN = /* glsl */ `
attribute vec4 aDatos;
out vec4 vDat;
out vec3 vRep;
out vec3 vNRep;
flat out float vZona;
`
const VERT = /* glsl */ `
vDat = aDatos / 255.0; vRep = position; vNRep = normal; vZona = aDatos.x;
`
const FRAG_COMUN = /* glsl */ `
in vec4 vDat;
in vec3 vRep;
in vec3 vNRep;
flat in float vZona;
uniform float uCorte, uSentido;
uniform vec3 uBrillo;
float banda(float x, float a, float b) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y); }
`
const ESCANER = /* glsl */ `
if ((vRep.y - uCorte) * uSentido > 0.0) discard;
`
const ESCANER_LUZ = /* glsl */ `
{ float d = abs(vRep.y - uCorte); totalEmissiveRadiance += uBrillo * (smoothstep(.022, .0, d) * 1.5 + smoothstep(.12, .0, d) * .18); }
`

function parchear(m: THREE.MeshStandardMaterial, u: Record<string, THREE.IUniform>, p: { vc?: string; v?: string; fc: string; color: string; rug?: string; luz?: string }, clave: string) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_COMUN + (p.vc ?? ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT + (p.v ?? ''))
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_COMUN + p.fc)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + ESCANER + p.color)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (p.rug ?? ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (p.luz ?? '') + ESCANER_LUZ)
  }
  m.customProgramCacheKey = () => clave
  return m
}

// ------------------------------------------------------------------ atleta vestido

/** Zonas: 0 piel · 1 ojo · 2 pelo · 3 camiseta · 4 pantalón · 5 calcetín · 6 zapatilla · 7 suela · 8 goma · 9 ribete */
export function materialAtleta(cab: Cabecera, a: Aspecto, esc: Escaner, cara: { uParpado: THREE.IUniform; uMirada: THREE.IUniform }) {
  const P = cab.puntos
  const u: Record<string, THREE.IUniform> = {
    ...(esc as unknown as Record<string, THREE.IUniform>),
    ...cara,
    uCol: { value: [a.piel, '#ffffff', a.pelo, a.camiseta, a.pantalon, a.calcetin, a.zapatilla, a.suela, a.goma, a.franja].map(lineal) },
    uRug: { value: [0.62, 0.12, 0.5, 0.86, 0.82, 0.9, 0.55, 0.7, 0.6, 0.8] },
    uLabio: { value: lineal(a.labio) },
    uFranja: { value: lineal(a.franja) },
    uVivo: { value: lineal(a.vivo) },
    uPeloLuz: { value: lineal(a.peloLuz) },
    uIris: { value: lineal(a.iris) },
    uOjo: { value: new THREE.Vector4(P.ojo[0], P.ojo[1], P.ojo[2], P.radioOjo) },
    uCeja: { value: [new THREE.Vector2(0.0165, 1.4714), new THREE.Vector2(0.0372, 1.4752), new THREE.Vector2(0.0560, 1.4688)] },
    uBoca: { value: new THREE.Vector4(...BOCA) },
  }
  const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.7 })
  return parchear(
    m,
    u,
    {
      fc: /* glsl */ `
uniform vec3 uCol[10]; uniform float uRug[10];
uniform vec3 uLabio, uFranja, uVivo, uPeloLuz, uIris;
uniform vec2 uCeja[3]; uniform vec4 uBoca, uOjo; uniform float uParpado; uniform vec2 uMirada;
float seg(vec2 p, vec2 a, vec2 b) { vec2 ab = b - a; float t = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); return length(p - a - ab * t); }
`,
      color: /* glsl */ `
int zz = int(vZona + .5);
float borde = vDat.y * 255.0, luzz = vDat.w;
vec3 col = uCol[zz];
vec3 rp = vec3(abs(vRep.x), vRep.yz);
float brilloExtra = 0.;
if (zz == 0) {
  // rubor y transiciones suaves de tono
  vec3 calido = col * vec3(1.06, .80, .74);
  float mej = exp(-dot(rp - vec3(.046, 1.424, .118), rp - vec3(.046, 1.424, .118)) / .00042);
  float nar = exp(-dot(rp - vec3(0., 1.418, .155), rp - vec3(0., 1.418, .155)) / .00022);
  float rod = exp(-dot(rp - vec3(.133, .447, .10), rp - vec3(.133, .447, .10)) / .0022);
  col = mix(col, calido, clamp(mej * .55 + nar * .35 + rod * .35, 0., .7));
  if (vRep.y > 1.30 && vRep.z > .05) {
    // labios: línea de unión con las comisuras levemente altas
    float w = clamp(rp.x / uBoca.w, 0., 1.);
    float yu = uBoca.x + .0022 * w * w;
    float cup = 1. - pow(w, 2.4);
    float sup = yu + (uBoca.y - uBoca.x + .0008) * cup * (1. - .16 * exp(-rp.x * rp.x / .00001));
    float inf = yu - (uBoca.x - uBoca.z - .0008) * cup;
    float dentro = 1. - smoothstep(.93, 1., rp.x / uBoca.w);
    float lab = smoothstep(inf - .0014, inf + .0014, rp.y) * (1. - smoothstep(sup - .0012, sup + .0012, rp.y)) * dentro;
    col = mix(col, uLabio, lab * .5);
    col = mix(col, uLabio * .3, (1. - smoothstep(.0003, .0013, abs(rp.y - yu))) * dentro * .8);
    // cejas
    float dc = min(seg(rp.xy, uCeja[0], uCeja[1]), seg(rp.xy, uCeja[1], uCeja[2]));
    float gc = mix(.0031, .0011, smoothstep(uCeja[0].x, uCeja[2].x, rp.x));
    float ceja = (1. - smoothstep(gc - .0016, gc + .0014, dc)) * (.84 + .16 * ruido(vec2(rp.x * 1500. + rp.y * 700., rp.y * 260.)));
    col = mix(col, uCol[2] * .8, ceja * .9 * smoothstep(.08, .1, vRep.z));
    // borde de los párpados
    vec2 eo = (rp.xy - uOjo.xy) / uOjo.w;
    float re = length(eo * vec2(.86, 1.35));
    float pest = (1. - smoothstep(.72, 1.06, re)) * smoothstep(-.1, .35, eo.y + .1 * eo.x);
    col = mix(col, uCol[2] * .35, pest * .9 * step(uOjo.z - .004, vRep.z));
    float som = exp(-dot(eo - vec2(0., .75), eo - vec2(0., .75)) * 1.6); col = mix(col, calido * .82, som * .35);
  }
} else if (zz == 1) {
  // ojo: esclerótica, iris y pupila según el ángulo respecto al centro
  vec3 d = (rp - uOjo.xyz) / uOjo.w;
  float sx = sign(vRep.x);
  vec2 g = d.xy - vec2(uMirada.x * sx + .02, uMirada.y - .02);
  float r = length(g);
  float aw = fwidth(r) + .01;
  vec3 iris = mix(uIris * 1.5, uIris * .55, smoothstep(.12, .46, r)) * (.86 + .28 * ruido(vec2(atan(g.y, g.x) * 7., r * 5.)));
  col = vec3(.93, .93, .92);
  col = mix(col, iris, 1. - smoothstep(.47 - aw, .47 + aw, r));
  col = mix(col, uIris * .18, smoothstep(.36, .47, r) * (1. - smoothstep(.47 - aw, .47 + aw, r)) * .8);
  col = mix(col, vec3(.012), 1. - smoothstep(.2 - aw, .2 + aw, r));
  float chispa = 1. - smoothstep(.07, .11, length(d.xy - vec2(uMirada.x * sx + .16 * sx, uMirada.y + .2)));
  brilloExtra = chispa;
  col *= mix(.62, 1., smoothstep(.62, .1, d.y));
  // parpadeo: el párpado baja pintado sobre el globo ocular
  float cierre = mix(1.1, -.55, uParpado);
  float tap = smoothstep(cierre - .03, cierre + .03, d.y + .06 * d.x * d.x);
  col = mix(col, uCol[0] * vec3(.97, .86, .82), tap);
  col = mix(col, uCol[2] * .3, (1. - smoothstep(.03, .13, abs(d.y + .06 * d.x * d.x - cierre))) * step(.02, uParpado));
  brilloExtra *= 1. - tap;
} else if (zz == 2) {
  float h = vDat.y * 255.;
  float m = ruido(vec2(h * .9, 0.)) * .55 + ruido(vec2(h * 2.7, vRep.y * 30.)) * .45;
  col = mix(col * .72, uPeloLuz, m * .6);
} else if (zz == 3) {
  // línea de pista en diagonal sobre el pecho y ribete de mangas y cuello
  float f = vRep.y * .94 + vRep.x * .34;
  float l1 = banda(f, 1.118, 1.142), l2 = banda(f, 1.098, 1.106);
  col = mix(col, uFranja, max(l1, l2));
  float hilo = .97 + .03 * sin(vRep.y * 3400.) * sin(vRep.x * 3400.);
  col *= hilo;
  col = mix(col, uFranja, 1. - smoothstep(6.4, 7.2, borde));
  col *= 1. - .2 * banda(borde, 8.2, 9.2);
} else if (zz == 4) {
  float ky = clamp((.8117 - vRep.y) / .365, -.4, 1.);
  float lat = banda(vRep.z - mix(.006, .036, ky), -.0105, .0105) * step(mix(.1, .125, ky), abs(vRep.x));
  col = mix(col, uVivo, lat);
  col *= 1. - .3 * banda(borde, 12., 13.4);
} else if (zz == 5) {
  col = mix(col, uFranja, banda(borde, 9., 14.) + banda(borde, 18., 21.));
  col *= .96 + .04 * sin(atan(vRep.z, vRep.x) * 320.);
}
float osc = mix(.38, 1., smoothstep(.0, .92, luzz));
vec3 tinte = zz == 0 ? vec3(1.04, .74, .66) : vec3(.86, .9, 1.04);
col *= mix(tinte * osc, vec3(1.), smoothstep(.25, 1., luzz));
if (zz == 1) col *= mix(.55, 1., luzz);
diffuseColor.rgb = col;
`,
      rug: /* glsl */ `roughnessFactor = uRug[zz];`,
      luz: /* glsl */ `
vec3 vv = normalize(vViewPosition);
float fr = pow(1. - clamp(dot(normal, vv), 0., 1.), 3.);
if (zz == 0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .5, .38) * (fr * .34 + .035);
else if (zz >= 3 && zz <= 5) totalEmissiveRadiance += diffuseColor.rgb * fr * .5;
else if (zz == 2) totalEmissiveRadiance += uPeloLuz * fr * .22;
totalEmissiveRadiance += vec3(brilloExtra);
`,
    },
    'atleta',
  )
}

// ------------------------------------------------------------------ anatomía

export function materialManiqui(esc: Escaner, tono = '#4a5468') {
  const m = new THREE.MeshStandardMaterial({ metalness: 0.05, roughness: 0.55 })
  return parchear(
    m,
    { ...(esc as unknown as Record<string, THREE.IUniform>), uBase: { value: lineal(tono) } },
    {
      fc: 'uniform vec3 uBase;',
      color: /* glsl */ `
int zz = int(vZona + .5);
vec3 col = zz == 1 ? uBase * .35 : zz == 2 ? uBase * .72 : uBase;
col *= mix(.45, 1., smoothstep(0., .9, vDat.w));
diffuseColor.rgb = col;`,
      luz: /* glsl */ `
float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6);
totalEmissiveRadiance += uBase * fr * .9;`,
    },
    'maniqui',
  )
}

export interface UniformesMusculo {
  /** x: 0 reposo, 1 principal, 2 secundario, 3 se estira, 4 mapa de carga · y: intensidad 0-1 · z: resaltado de la interfaz */
  uParte: { value: THREE.Vector4[] }
  uPrincipal: { value: THREE.Color }
  uSecundario: { value: THREE.Color }
  uEstira: { value: THREE.Color }
  uReposo: { value: THREE.Color }
}
export const COLOR_PAPEL = { principal: '#ff3a21', secundario: '#ffab2e', estira: '#17cfe3', reposo: '#8d97a8' } as const
export const uniformesMusculo = (n: number): UniformesMusculo => ({
  uParte: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uPrincipal: { value: lineal(COLOR_PAPEL.principal) },
  uSecundario: { value: lineal(COLOR_PAPEL.secundario) },
  uEstira: { value: lineal(COLOR_PAPEL.estira) },
  uReposo: { value: lineal(COLOR_PAPEL.reposo) },
})

const COLOR_MUSCULO = /* glsl */ `
int pz = int(vZona + .5);
vec4 est = uParte[pz];
float u = vDat.y, pp = vDat.z * 2. - 1., qq = vDat.w * 2. - 1.;
float tend = vExt.x / 255., luzz = vExt.y / 255.;
float hebra = ruido(vec2(pp * 26. + qq * 9., u * 5.)) * .6 + ruido(vec2(pp * 58. - qq * 21., u * 9.)) * .4;
float neutra = step(.5, est.w);
vec3 rep = uReposo * mix(.80, 1.12, hebra);
rep = mix(rep, vec3(.80, .83, .88), max(tend * .75, neutra * .55));
bool estira = est.x > 2.5 && est.x < 3.5, carga = est.x > 3.5;
vec3 act = estira ? uEstira : est.x > 1.5 && !carga ? uSecundario : uPrincipal;
vec3 vivo = act * mix(.62, 1.14, hebra);
// franjas a lo ancho de la fibra: el estiramiento se reconoce también sin distinguir los colores
if (estira) vivo = mix(vivo, vec3(.93, .99, 1.), .62 * smoothstep(.30, .40, abs(fract(u * 4.5) - .5)));
vivo = mix(vivo, mix(vec3(.96, .90, .86), act, .25), tend * .72);
float si = carga ? est.y : step(.5, est.x);
vec3 col = mix(rep, vivo, carga ? smoothstep(.02, .85, est.y) : si * mix(.72, 1., est.y));
col = mix(col, vec3(1., .82, .12), est.z * .75);
col *= mix(.4, 1., smoothstep(0., .85, luzz));
`

export function materialMusculos(u: UniformesMusculo, esc: Escaner, n: number) {
  const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.42 })
  return parchear(
    m,
    { ...(esc as unknown as Record<string, THREE.IUniform>), ...(u as unknown as Record<string, THREE.IUniform>) },
    {
      vc: 'attribute vec4 aExtra; out vec2 vExt;',
      v: 'vExt = aExtra.xy;',
      fc: `in vec2 vExt; uniform vec4 uParte[${n}]; uniform vec3 uPrincipal, uSecundario, uEstira, uReposo;`,
      color: COLOR_MUSCULO + 'diffuseColor.rgb = col;',
      rug: 'roughnessFactor = mix(.36, .56, hebra);',
      luz: /* glsl */ `
float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.4);
totalEmissiveRadiance += act * si * (1. - tend) * (.10 + .5 * est.y * est.y) * mix(.75, 1.1, hebra) * (est.x > 1.5 && !carga ? .55 : .8);
totalEmissiveRadiance += mix(uReposo * .35, act, si) * fr * .55 + vec3(1., .82, .12) * est.z * .22;`,
    },
    'musculos',
  )
}

/** Segunda pasada: los músculos profundos se dibujan por encima, como en una radiografía. */
export function materialProfundos(u: UniformesMusculo, esc: Escaner, n: number) {
  const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.6, transparent: true, depthWrite: false, depthTest: false })
  return parchear(
    m,
    { ...(esc as unknown as Record<string, THREE.IUniform>), ...(u as unknown as Record<string, THREE.IUniform>) },
    {
      vc: 'attribute vec4 aExtra; out vec2 vExt;',
      v: 'vExt = aExtra.xy;',
      fc: `in vec2 vExt; uniform vec4 uParte[${n}]; uniform vec3 uPrincipal, uSecundario, uEstira, uReposo;`,
      color: COLOR_MUSCULO + /* glsl */ `
if ((est.x < .5 || (carga && est.y < .2)) && est.z < .05) discard;
diffuseColor.rgb = col;`,
      luz: /* glsl */ `
float fr = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), 1.6);
totalEmissiveRadiance += mix(act, vec3(1., .82, .12), est.z) * (.25 + fr * .9);
diffuseColor.a = clamp(.26 + fr * .5 + hebra * .16, 0., .92) * (carga ? max(est.y, est.z) : 1.);`,
    },
    'profundos',
  )
}
