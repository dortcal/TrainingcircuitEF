import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { BRAZOS, COLGANDO, RB, alterno, ang, ciclo, fase, fasesAlternas, k, pareja, pisa, solo } from '../base'
import { ESTILOS, type Bote, type Estilo, aSaltos, enCinta } from '../marcha'
import { colcha, dos, enTodos, mano, mezcla } from '../originales/comun'

const E = ESTILOS, PI2 = 2 * Math.PI
const ciclico = (nombre: string) => [fase(0, nombre, 'ciclica' as const)]

// ------------------------------------------------------------------ en el sitio

/** Paso lateral doble mientras el brazo hace girar el lazo por encima de la cabeza. */
const TV = 2.4
const lazo = (x: number): Brazo => { const w = PI2 * 4 * x; return mano([-0.14 + 0.13 * Math.cos(w), 0.46, 0.05 + 0.13 * Math.sin(w)], [0.2, 0.3, 1], [-0.3 * Math.cos(w), 1, 0.3 * Math.sin(w)], [-1, 0.1, 0.1], 'torax', 'agarre') }
const PV: [number, number, number, number][] = [[0, -0.34, -0.5, 18], [0.11, -0.18, -0.5, 30], [0.22, -0.18, -0.28, 14], [0.33, 0.2, -0.28, 30], [0.44, 0.2, 0.04, 14], [0.5, 0.2, 0.04, 20], [0.61, 0.2, -0.14, 30], [0.72, -0.06, -0.14, 14], [0.83, -0.06, -0.5, 30], [0.94, -0.34, -0.5, 14]]
const vaquero: Cuadro[] = PV.map(([x, xi, xd, fl]) => k(x * TV, {
  piernaI: pisa(xi + 0.15, 0.05, { giro: 10, alza: 0.06 }), piernaD: pisa(xd + 0.15, 0.05, { giro: 10, alza: 0.06 }), flexion: fl, cabeza: [-4, 0, x < 0.5 ? 14 : -14], tronco: [2, x < 0.5 ? 3 : -3], brazoI: BRAZOS.caderas, brazoD: lazo(x),
}))
// la mano gira más deprisa que los pies: se intercalan posiciones del brazo
const conLazo: Cuadro[] = Array.from({ length: 32 }, (_, i) => {
  const x = i / 32, t = x * TV
  let a = vaquero.length - 1
  for (let j = 0; j < vaquero.length; j++) if (vaquero[j].t <= t + 1e-6) a = j
  const A = PV[a], B = PV[(a + 1) % PV.length], x1 = a + 1 < PV.length ? B[0] : 1, s = (x - A[0]) / (x1 - A[0]), m = s * s * (3 - 2 * s), sube = (p: number, q: number) => (Math.abs(p - q) > 0.01 ? 0.06 * Math.sin(Math.PI * s) : 0)
  return k(t, { piernaI: pisa(mezcla(A[1], B[1], m) + 0.15, 0.05, { giro: 10, y: sube(A[1], B[1]), talon: 8 }), piernaD: pisa(mezcla(A[2], B[2], m) + 0.15, 0.05, { giro: 10, y: sube(A[2], B[2]), talon: 8 }), flexion: mezcla(A[3], B[3], m), cabeza: [-4, 0, 14 * Math.cos(PI2 * (x - 0.2))], tronco: [2], equilibrio: [mezcla((A[1] + A[2]) / 2, (B[1] + B[2]) / 2, m) + 0.15, 0.01], brazoI: BRAZOS.caderas, brazoD: lazo(x) })
})

const remo = (t: number, sube = 0): Postura => ({
  apoyo: 'libre', pierna: pisa(0.16, 0.05, { giro: 10 }), pelvis: { x: 0, y: mezcla(0.55, 0.8, t), z: mezcla(-0.24, -0.03, t), inclina: mezcla(44, -3, t) }, tronco: [mezcla(12, -4, t)], cabeza: [mezcla(-34, -2, t)],
  ...dos(mano([0.12, mezcla(0.6, 0.98, t) + sube, mezcla(0.5, 0.2, t)], [0, -0.9, mezcla(0.3, -0.1, t)], [-0.15, 0.1, 1], [0.8, mezcla(-0.3, 0.1, t), -1], 'mundo', 'agarre')),
})

const TCU = 0.76
const trepa: Cuadro[] = ((): Cuadro[] => {
  const p = (s: number, sube: number): Postura => ({
    piernaD: pisa(-0.07, 0.05, { giro: 5, talon: 26 * sube }), piernaI: ang([mezcla(8, 96, s), 6, 6], mezcla(14, 96, s), 0), flexion: mezcla(18, 6, sube), apoyoEn: 'D', pelvis: { inclina: 2 }, tronco: [2, -5 * s, 0], cabeza: [-20],
    brazoD: mano([-0.03, mezcla(0.1, 0.5, s), 0.25], [0.9, -0.1, 0.5], [0.3, 0.9, 0.4], [-1, -0.7, 0], 'torax', 'agarre'), brazoI: mano([0.03, mezcla(0.44, 0.08, s), 0.25], [-0.9, -0.1, 0.5], [-0.3, 0.9, 0.4], [1, -0.7, 0], 'torax', 'agarre'),
  })
  const cero: Postura = { ...p(0, 0), piernaI: pisa(0.07, 0.05, { giro: 5, talon: 20 }) }
  return [k(0, cero), k(0.2, p(0.7, 0.5)), k(0.36, p(1, 1)), k(0.5, p(0.94, 0.6)), k(0.64, { ...p(0.3, 0.1) })]
})()

/** A horcajadas: los pies suben de uno en uno al banco y vuelven a los lados. */
const HB = 0.3
const cab = (I: [number, number], D: [number, number], y: number, x = 0, inc = 12): Postura => ({ apoyo: 'libre', pelvis: { x, y, z: -0.02, inclina: inc }, tronco: [4], cabeza: [-10], piernaI: pisa(I[0], 0.05, { y: I[1], giro: 5, alza: 0.07 }), piernaD: pisa(D[0], 0.05, { y: D[1], giro: 5, alza: 0.07 }), brazo: { hombro: [14, 20, 0], codo: 74, prono: 80, mano: 'corre' } })
const SU: [number, number] = [0.3, 0], SD: [number, number] = [-0.3, 0], BI: [number, number] = [0.075, HB], BD: [number, number] = [-0.075, HB]
const caballo: Cuadro[] = [k(0, cab(SU, SD, 0.74)), k(0.18, { ...cab(SU, SD, 0.78, -0.02, 16), piernaI: ang([84, 8, 0], 92, 0) }), k(0.36, cab(BI, SD, 0.87, 0.05, 20)), k(0.46, cab(BI, SD, 0.92, 0.06, 20)), k(0.78, cab(BI, BD, 1.1, 0, 4)), k(0.92, cab(BI, BD, 1.11, 0, 3)), k(1.08, { ...cab(BI, BD, 1.07, -0.03, 10), piernaI: ang([40, 18, 0], 46, -6) }), k(1.28, cab(SU, BD, 0.85, -0.02, 14)), k(1.36, cab(SU, BD, 0.82, 0.0, 15)), k(1.7, cab(SU, SD, 0.73, 0, 13))]

const molino = (t: number): Postura => ({
  apoyo: 'libre', pierna: pisa(0.33, 0.03, { giro: 16 }), pelvis: { x: -0.02 * t, y: mezcla(0.755, 0.7, t), z: mezcla(0, -0.15, t), inclina: mezcla(2, 70, t) }, tronco: [mezcla(0, 14, t), 0, 46 * t], cabeza: [-6, 0, 30 * t],
  brazoD: t > 0.9 ? mano([0.29, 0.14, 0.14], [0.2, -1, -0.1], [0.3, -0.3, 1], [-0.6, 0, -0.6]) : { hombro: [0, 88, 0], codo: 6, prono: 92, mano: 'plana' }, brazoI: { hombro: [-6 * t, 90, 0], codo: 6, prono: 92, mano: 'plana' },
})

const pt = (I: number, D: number, fl: number, x: number, palmas: number, tI = 0, tD = 0): Postura => ({
  piernaI: pisa(I, 0.05, { giro: 8, talon: tI, alza: 0.05 }), piernaD: pisa(D, 0.05, { giro: 8, talon: tD, alza: 0.05 }), flexion: fl, apoyoEn: tI ? 'D' : tD ? 'I' : undefined, equilibrio: [x, 0.01], cabeza: [-3], tronco: [2],
  ...dos(mano([mezcla(0.3, 0.018, palmas), mezcla(-0.02, 0.06, palmas), 0.3], [-1, 0, 0], [0, 0.6, 0.8], [1, -0.7, 0], 'torax')),
})
const paso2: Cuadro[] = [k(0, pt(0.12, -0.12, 20, 0, 0)), k(0.3, pt(0.34, -0.12, 24, 0.14, 0.1)), k(0.56, pt(0.34, 0.18, 10, 0.32, 1, 0, 26)), k(0.66, pt(0.34, 0.18, 10, 0.32, 0.9, 0, 26)), k(0.96, pt(0.34, -0.12, 24, 0.08, 0.1)), k(1.22, pt(0.12, -0.12, 20, 0, 0))]
const pasoD: Cuadro[] = paso2.slice(0, 5)

// ------------------------------------------------------------------ con material

const volE: Estilo = { ...E.suave, paso: 0.38, delante: 0.16, detras: -0.22 }
const gv = (x: number) => 30 * Math.sin(PI2 * x)
const vol = enCinta(volE, { ciclos: 4, extra: () => ({}) })
const volante: Cuadro[] = vol.cuadros.map((c) => {
  const a = (gv(c.t / vol.dur) * Math.PI) / 180, R = 0.27, h = (s: number): Brazo => mano([s * R * Math.cos(a), 1.02 + s * R * Math.sin(a), 0.43], [-s * Math.cos(a), -s * Math.sin(a), 0.25], [0, 0.35, 1], [s, -0.8, -0.3], 'mundo', 'agarre')
  return { ...c, p: { ...c.p, brazo: undefined, brazoI: h(1), brazoD: h(-1), tronco: [2, gv(c.t / vol.dur) * -0.12, 0], cabeza: [-3, 0, 0] } }
})

const trote = enCinta(E.suave, { ciclos: 2 })
const conCuerda = (l: 'I' | 'D'): Cuadro[] => trote.cuadros.map((c) => ({ ...c, p: { ...c.p, sitio: { x: l === 'I' ? -0.55 : 0.55 }, ...(l === 'I' ? { brazoI: { hombro: [6, 30, 0], codo: 52, prono: 80, mano: 'agarre' } as Brazo } : { brazoD: { hombro: [6, 30, 0], codo: 52, prono: 80, mano: 'agarre' } as Brazo }) } }))

const camE: Estilo = { ...E.marcha, paso: 0.46, bote: 0.006, delante: 0.2, detras: -0.2 }
const ZC = 0.78
const porta = (s: 1 | -1) => enCinta(camE, { extra: () => ({ cabeza: [s > 0 ? -2 : -12, 0, 0], ...(s > 0 ? dos(mano([0.16, 0.72, -0.1], [-1, 0, 0], [0, -0.9, -0.3], [0.5, -0.3, -1], 'mundo', 'agarre')) : dos(mano([0.16, 0.72, 0.16], [-1, 0, 0], [0, -0.5, 0.8], [0.5, -0.6, -1], 'mundo', 'agarre'))), brazo: undefined }) })
const cam = porta(1)
const barra = (x: number) => ({ tipo: 'pica' as const, de: [x, 0.72, -ZC + 0.02] as V3, a: [x, 0.72, ZC + 0.04] as V3, color: 'rojo' as const })

const can: Bote[] = [0, 1, 2, 3].map((i) => ({ t: -0.1 + i * 0.52, dura: 0.22, x: 0, z: -0.75 + i * 0.5, pies: '2', abre: 0.075 }))
const canguro = aSaltos(can, { dur: 1.6, abierto: true, recoge: 10, inclina: 10, brazos: (v) => ({ brazo: { hombro: [44 + 18 * v, 10, 0], codo: 104, prono: 120, mano: 'relajada' } }), extra: (_t, p) => ({ ...p }) })

// ------------------------------------------------------------------ parejas

const ZT = 0.16
const esp = (o: Partial<Postura>): Postura => ({ pierna: pisa(0.17, 0.03, { giro: 9 }), flexion: 8, cabeza: [-4], ...o })
const arribaP: Postura = esp({ tronco: [-10], cabeza: [-16], ...dos(mano([RB, 1.62, -0.16 + 0.0], [-1, 0, 0], [0, 0.9, -0.4], [0.8, 0, 0.6], 'mundo', 'balon')) })
const frenteP: Postura = esp({ flexion: 12, ...dos(mano([RB, 1.02, 0.36], [-1, 0, 0], [0, 0.2, 1], [0.8, -0.8, -0.2], 'mundo', 'balon')) })
const bajoP: Postura = { apoyo: 'libre', pierna: pisa(0.27, 0.03, { giro: 16 }), pelvis: { x: 0, y: 0.58, z: -0.05, inclina: 86 }, tronco: [36], cabeza: [10], ...dos(mano([RB, 0.34, -0.1], [-1, 0, 0], [0, -0.7, -0.7], [0.8, 0, 0.5], 'mundo', 'balon')) }
const piernasAb: Postura = esp({ pierna: pisa(0.27, 0.03, { giro: 16 }), flexion: 12, brazo: COLGANDO })
const tuA: Cuadro[] = [k(0, frenteP), k(0.55, arribaP), k(0.75, arribaP), k(1.15, piernasAb), k(1.55, bajoP), k(1.75, bajoP), k(2.3, frenteP)]
const tuB: Cuadro[] = [k(0, piernasAb), k(0.5, arribaP), k(0.75, arribaP), k(1.15, frenteP), k(1.55, bajoP), k(1.75, bajoP), k(2.3, piernasAb)]

const TB = 1.7, SB = 0.86
/** Tumbados, planta con planta: un pie empuja mientras el otro cede. */
const bici = (f: number): Cuadro[] => ciclo(TB, 12, (x) => {
  const w = PI2 * (x + f), P = (q: number): V3 => [0, 0.5 + 0.14 * Math.cos(w + q), 0.14 * Math.sin(w + q)]
  const l = (s: number, q: number) => { const c = P(q); return { pie: [s * 0.09, SB + (f ? -c[2] : c[2])] as [number, number], y: c[1], giro: 0, pared: true as const, rodilla: [0, 0.3, 1] as V3 } }
  return { apoyo: 'libre', pelvis: { x: 0, y: 0.1, z: 0.38, inclina: -90 }, cabeza: [10], piernaI: l(1, 0), piernaD: l(-1, Math.PI), brazo: { hombro: [-6, 30, 0], codo: 6, prono: 150, mano: 'plana' } } as Postura
})

const aroV: ClavePieza[] = Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * vol.dur, a = (gv(i / 16) * Math.PI) / 180; return { t, p: [0, 1.02, 0.455], eje: [0.0001, 0, 1], voltea: 0, a } as unknown as ClavePieza }).map(({ t, p, eje }) => ({ t, p, eje }))

export const RESISTENCIA_TERCERA: Clip[] = [
  solo('vaquero', 'yaiza', TV, conLazo, ciclico('Dos pasos a cada lado mientras el lazo da vueltas'), { camara: { azimut: 24, elevacion: 6 }, poses: [0.5, 1.7] }),
  solo('remero-pie', 'airam', 2.2, [k(0, remo(0)), k(0.55, remo(0.65, 0.02)), k(0.85, remo(1)), k(1.05, remo(1)), k(1.9, remo(0))], [fase(0, 'Empuja con las piernas y tira hacia la cintura', 'concentrica'), fase(0.95, 'Alarga los brazos y vuelve a flexionar', 'excentrica')], { camara: { azimut: 64, elevacion: 7 }, poses: [0, 0.95] }),
  solo('trepa-cuerda', 'yaiza', TCU * 2, alterno(trepa, TCU), fasesAlternas([fase(0, 'Mano arriba y rodilla contraria arriba: trepa', 'ciclica')], TCU), { camara: { azimut: 52, elevacion: 5 }, poses: [0.36, 1.12] }),
  solo('caballo-banco', 'airam', 2.0, caballo, [fase(0, 'Sube un pie y después el otro', 'concentrica'), fase(0.85, 'Baja uno a cada lado, sin dejarte caer', 'excentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, 0.05], giro: 90, largo: 1.6 }], camara: { azimut: 32, elevacion: 9 }, poses: [0, 0.4, 0.85] }),
  solo('volante-aro', 'yaiza', vol.dur, volante, ciclico('Trota y gira el volante para trazar las curvas'), { cinta: vol.cinta, utileria: [{ tipo: 'aro', en: [0, 1.02, 0.45], diametro: 0.56, color: 'rojo', mueve: aroV }], camara: { azimut: 48, elevacion: 7 }, poses: [0.2, 1.6] }),
  pareja('trote-cuerda', trote.dur, { cuadros: conCuerda('I') }, { cuadros: conCuerda('D') }, ciclico('Mismo paso: la cuerda ni se tensa ni toca el suelo'), { cinta: trote.cinta, utileria: [{ tipo: 'cuerda', puntos: ['manoI', [-0.12, 0.66, 0.2], [0, 0.62, 0.2], [0.12, 0.66, 0.2], 'manoD2'] }], camara: { azimut: 28, elevacion: 7 }, poses: [0, 0.4] }),
  solo('molino', 'airam', 2.8, alterno([k(0, molino(0)), k(0.55, molino(1)), k(0.7, molino(1)), k(1.25, molino(0))], 1.4), fasesAlternas([fase(0, 'Gira y lleva la mano al pie contrario', 'excentrica'), fase(0.7, 'Sube con los brazos abiertos', 'concentrica')], 1.4), { camara: { azimut: 22, elevacion: 8 }, poses: [0, 0.62] }),
  solo('paso-toque', 'yaiza', 1.96, [...pasoD.slice(0, 4), k(0.98, pt(0.12, -0.12, 22, 0.02, 0)), k(1.28, pt(0.12, -0.34, 24, -0.14, 0.1)), k(1.54, pt(-0.18, -0.34, 10, -0.32, 1, 26, 0)), k(1.64, pt(-0.18, -0.34, 10, -0.32, 0.9, 26, 0))], [fase(0, 'Abre a un lado, junta y da una palmada', 'ciclica'), fase(0.98, 'Lo mismo hacia el otro lado', 'ciclica')], { camara: { azimut: 20, elevacion: 7 }, poses: [0.3, 0.6] }),
  pareja('tunel-puente', 2.6, { cuadros: enTodos(tuA, ZT) }, { cuadros: enTodos(tuB, -ZT, 180) }, [fase(0, 'Espalda con espalda: el balón pasa por arriba', 'ciclica'), fase(0.9, 'Flexionen y pásenlo por debajo, entre las piernas', 'ciclica')], { utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.66, en: 'manos2' }, { t: 1.66, en: 'manos' }] }], camara: { azimut: 78, elevacion: 8 }, poses: [0.65, 1.65] }),
  pareja('camilla-picas', cam.dur, { cuadros: enTodos(cam.cuadros, ZC + 0.02) }, { cuadros: enTodos(porta(-1).cuadros, -ZC - 0.1) }, ciclico('Pasos cortos y las picas siempre a la misma altura'), { cinta: cam.cinta, utileria: [barra(0.16), barra(-0.16), { tipo: 'balon', radio: 0.17, color: 'naranja', vida: [{ t: 0, en: 'suelo', p: [0, 0.785, 0] }] }], camara: { azimut: 58, elevacion: 10 }, poses: [0, 0.45] }),
  solo('canguro-balon', 'airam', 1.6, canguro, [fase(0, 'Aprieta el balón con las rodillas y salta', 'ciclica')], { corte: true, utileria: [{ tipo: 'balon', radio: 0.085, vida: [{ t: 0, en: 'rodillas' }] }], camara: { azimut: 56, elevacion: 7, sigue: true }, poses: [0.25, 0.77] }),
  pareja('bici-dos', TB, { cuadros: enTodos(bici(0), -SB), suelo: true }, { cuadros: enTodos(bici(0.5), SB, 180), suelo: true }, ciclico('Pedaleen sin que se separen las plantas'), { utileria: [colcha(-0.95, 1.5), colcha(0.95, 1.5)], camara: { azimut: 74, elevacion: 13 }, poses: [0, 0.85] }),
]
