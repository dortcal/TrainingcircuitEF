import type { Clip, Cuadro } from '../clip'
import type { V3 } from '../mat'
import type { Brazo, Postura } from '../postura'
import { BRAZOS, COLGANDO, CUATRO, DE_PIE, alterno, ang, ciclo, espejo, fase, fasesAlternas, k, manoSuelo, pisa, solo, tabla } from './base'

const RAD = Math.PI / 180
const mano = (en: V3, palma: V3, dedos: V3, codoHacia: V3, rel: 'mundo' | 'torax' | 'pelvis' | 'cabeza' = 'mundo', forma: 'plana' | 'agarre' | 'relajada' = 'plana'): Brazo => ({ en, rel, palma, dedos, codoHacia, mano: forma })
const colcha = (z: number, largo = 1.9) => ({ tipo: 'colchoneta' as const, en: [0, 0, z] as V3, largo })
const cadera = (l: 'I' | 'D'): Brazo => (l === 'I' ? BRAZOS.caderas : espejo({ brazoI: BRAZOS.caderas }).brazoD!)

// ------------------------------------------------------------------ columna

/** t = 1 espalda redondeada (gato); t = -1 espalda extendida (vaca). */
const gv = (t: number): Postura => {
  const i = 80 - 20 * t
  return { ...CUATRO, pelvis: { x: 0, y: 0.418, z: 0, inclina: i }, pierna: ang([i, 0, 0], 90, -52), columna: t > 0 ? [15 * t, 17 * t, 13 * t] : [13 * t, 10 * t, 6 * t], cabeza: [-12 + 34 * Math.max(0, t) - 12 * Math.max(0, -t)], brazo: manoSuelo(0.155, 0.39, { codo: [0.5, 0, -1] }) }
}
const gato: Cuadro[] = [k(0, gv(0)), k(1.3, gv(1)), k(1.9, gv(1)), k(3.6, gv(-1)), k(4.2, gv(-1))]

/** A cuatro apoyos: una mano pasa por debajo y después se abre hacia el techo. */
const base4: Postura = { ...CUATRO, brazo: undefined, brazoI: manoSuelo(0.12, 0.41, { codo: [0.6, 0, -1] }) }
const abre4 = (g: number, b: Brazo, cab: number): Postura => ({ ...base4, tronco: [2, 0, g], cabeza: [-10, 0, cab], brazoD: b })
const toracica: Cuadro[] = [
  k(0, abre4(0, manoSuelo(-0.155, 0.41, { codo: [-0.5, 0, -1] }), 0)),
  k(1.0, abre4(34, mano([0.2, 0.16, 0.33], [0, -0.4, -1], [1, -0.1, 0], [-0.7, 0.2, 0.4]), 14)), k(1.35, abre4(36, mano([0.22, 0.15, 0.33], [0, -0.4, -1], [1, -0.1, 0], [-0.7, 0.2, 0.4]), 14)),
  k(1.95, abre4(4, mano([-0.2, 0.34, 0.4], [0.3, -0.5, -0.8], [0.6, -0.8, 0.1], [-0.9, 0.5, -0.2]), -6)), k(2.7, abre4(-42, { hombro: [2, 92, 0], codo: 10, prono: 84, mano: 'plana' }, -34)), k(3.5, abre4(-44, { hombro: [0, 95, 0], codo: 8, prono: 84, mano: 'plana' }, -36)),
]

const giroT = (g: number): Postura => {
  const b: Brazo = { hombro: [62, 58, 0], codo: 92, prono: 92, mano: 'plana' }
  return { ...DE_PIE, pierna: pisa(0.15, 0.05, { giro: 10 }), flexion: 12, pelvis: { gira: g * 0.22, inclina: 3 }, tronco: [2, 0, g], cabeza: [-4, 0, g * 0.25], brazoI: b, brazoD: b }
}
const rota: Cuadro[] = [k(0, giroT(0)), k(0.7, giroT(42)), k(0.85, giroT(42)), k(1.6, giroT(0)), k(2.3, giroT(-42)), k(2.45, giroT(-42))]

// ------------------------------------------------------------------ hombros

const circulo = ciclo(2.6, 14, (x) => {
  const w = 2 * Math.PI * x, s = Math.sin(w), at = Math.max(0, -s)
  // sube por delante y baja por fuera, con el brazo estirado
  const v: V3 = [0.16 + 0.86 * at, -Math.cos(w), s > 0 ? s : s * 0.16]
  const l = Math.hypot(...v), d = v.map((e) => (e / l) * 0.475) as V3
  const m = at
  const p: V3 = [-1 * (1 - m) , -m * 0.75, m * 0.7]
  const brazo = (g: number): Brazo => ({ en: [g * (0.158 + d[0]), 0.062 + d[1], 0.03 + d[2]], rel: 'torax', palma: [g * p[0], p[1], p[2]], dedos: [g * d[0], d[1], d[2]], codoHacia: [g * 0.4, -0.4 + 0.2 * s, -1], mano: 'plana' })
  return { ...DE_PIE, pierna: pisa(0.12, 0.05, { giro: 8 }), flexion: 6, hombros: [6 * (0.5 - 0.5 * Math.cos(w))], cabeza: [-3], brazoI: brazo(1), brazoD: brazo(-1) } as Postura
})

const pica = (f: number): Postura => ({ ...DE_PIE, pierna: pisa(0.13, 0.05, { giro: 8 }), flexion: 5, tronco: [f > 150 ? -2 : 0], cabeza: [-3], brazo: { hombro: [f, 25, 0], codo: 4, prono: 172 - 0.06 * f, mano: 'agarre' } })
const picaH: Cuadro[] = [k(0, pica(24)), k(1.5, pica(176)), k(2.1, pica(184)), k(3.6, pica(24))]

// ------------------------------------------------------------------ cadera y tobillo

const ZB = -0.42
const agarra = (y = 1.05): Brazo => mano([ZB + 0.055, y, 0.1], [-0.9, -0.35, 0], [0.1, -0.35, 0.95], [-0.5, -1, -0.4], 'mundo', 'agarre')
const bal = (f: number, r: number, b: number): Postura => ({ piernaD: pisa(-0.08, 0.05, { giro: 6 }), piernaI: ang([f, 2, 0], r, f > 0 ? 4 : -22), flexion: 6, apoyoEn: 'D', equilibrio: [-0.08, 0.01], pelvis: { inclina: f < 0 ? 5 : -3 }, tronco: [1, 0, b * 0.2], cabeza: [-2], brazoD: agarra(), brazoI: { hombro: [b, 26, 0], codo: 18, prono: 84 } })
const balanceo: Cuadro[] = [k(0, bal(58, 7, -26)), k(0.38, bal(16, 13, -2)), k(0.72, bal(-24, 24, 26)), k(1.1, bal(18, 20, 0))]

const circCad = ciclo(2.6, 12, (x) => {
  const w = 2 * Math.PI * x
  return { ...DE_PIE, pierna: pisa(0.16, 0.05, { giro: 8 }), flexion: 9, apoyo: 'pies', equilibrio: [0.055 * Math.cos(w), 0.03 + 0.035 * Math.sin(w)], pelvis: { inclina: -9 * Math.sin(w), ladea: 5 * Math.cos(w) }, tronco: [9 * Math.sin(w), -6 * Math.cos(w), 0], cabeza: [-2], brazoI: cadera('I'), brazoD: cadera('D') } as Postura
})
const circTob = ciclo(2.4, 12, (x) => {
  const w = 2 * Math.PI * x
  return { piernaD: pisa(-0.09, 0.02, { giro: 6 }), piernaI: pisa(0.11, 0.2, { talon: 42 + 13 * Math.sin(w), giro: 6 + 22 * Math.cos(w), rodilla: [0.28 * Math.cos(w), 0, 1] }), flexion: 6, apoyoEn: 'D', equilibrio: [-0.075, 0.0], pelvis: { inclina: 1 }, cabeza: [6], brazoI: cadera('I'), brazoD: cadera('D') } as Postura
})

const prof = (t: number, mueve = 0): Postura => ({
  pierna: pisa(0.19, 0.05, { giro: 22 }), flexion: 8 + 112 * t, pelvis: { inclina: 34 * t, x: mueve }, tronco: [8 * t], cabeza: [-26 * t],
  brazoI: mano([0.014, 0.02 - 0.03 * t, 0.2 + 0.08 * t], [-1, 0, 0], [0, 0.86, 0.5], [1, -0.7, 0.1], 'torax'), brazoD: mano([-0.014, 0.02 - 0.03 * t, 0.2 + 0.08 * t], [1, 0, 0], [0, 0.86, 0.5], [-1, -0.7, 0.1], 'torax'),
})
const profunda: Cuadro[] = [k(0, prof(0)), k(1.5, prof(1)), k(2.3, prof(1, 0.035)), k(3.3, prof(1, -0.035)), k(4.1, prof(1)), k(5.4, prof(0.02))]

const act = (f: number): Postura => ({ apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, cabeza: [6], piernaI: ang([f, 0, 0], 3, 8), piernaD: ang([0, 5, 4], 3, -10), brazo: { hombro: [-6, 26, 0], codo: 5, prono: 150, mano: 'plana' } })
const activa: Cuadro[] = [k(0, act(4)), k(1.4, act(74)), k(2.2, act(76)), k(3.8, act(4))]

// ------------------------------------------------------------------ cadenas completas

/** Cuerpo en V invertida: pies y manos en el suelo con piernas y brazos estirados. */
const enV = (zh: number, zf: number, talon: number, rod = 8): Postura => {
  const h = talon * RAD
  const ty = 0.038 + 0.044 * Math.cos(h) + 0.119 * Math.sin(h), tz = zf + 0.044 * Math.sin(h) - 0.119 * Math.cos(h)
  const a = 0.756 * Math.cos((rod * RAD) / 2), b = 0.845, wy = 0.055, wz = zh - 0.06
  const D = Math.hypot(wz - tz, wy - ty), c = Math.min(a + b - 0.002, D)
  const al = Math.acos((a * a + c * c - b * b) / (2 * a * c)), be = Math.atan2(wy - ty, wz - tz)
  const y = ty + a * Math.sin(be + al), z = tz + a * Math.cos(be + al)
  const inc = 90 + Math.atan2(y - wy, wz - z) / RAD
  return { apoyo: 'libre', pelvis: { x: 0, y, z, inclina: inc - 6 }, tronco: [8], cabeza: [Math.min(12, (inc - 100) * 0.3)], pierna: pisa(0.085, zf, { talon, giro: 2 }), brazo: manoSuelo(0.165, zh, { gira: 4, codo: [0.6, 0, -1] }) }
}
const ZF = -0.62
const dePie: Postura = { ...DE_PIE, pierna: pisa(0.085, ZF, { giro: 4 }) }
const plancha: Postura = { ...tabla(0.488, { zPie: ZF, talon: 74 }), pierna: pisa(0.085, ZF, { talon: 74, giro: 2 }), brazo: manoSuelo(0.165, 0.475, { gira: 4, codo: [0.75, 0, -1] }) }
/** Manos en zI y zD (una puede ir levantada); el tronco se coloca para que los brazos lleguen estirados. */
const anda = (zI: number, zD: number, sube?: 'I' | 'D'): Postura => {
  const m = (zI + zD) / 2, u = Math.min(1, Math.max(0, (m + 0.12) / 0.56))
  const P = enV(m + 0.02, ZF, 4 + 62 * u, 24 - 14 * u)
  const b = (z: number, alto: boolean) => manoSuelo(0.165, z, { gira: 4, codo: [0.6, 0, -1], y: alto ? 0.05 : 0 })
  return { ...P, pelvis: { ...P.pelvis, x: sube ? (sube === 'I' ? -0.018 : 0.018) : 0 }, brazo: undefined, brazoI: b(zI, sube === 'I'), brazoD: espejo({ brazoI: b(zD, sube === 'D') }).brazoD }
}
const cuelga = (y: number, z: number): Brazo => mano([0.16, y, z], [0, -0.6, -0.8], [0.05, -0.8, 0.6], [0.6, 0, -1])
const baja: Postura = { apoyo: 'libre', pierna: pisa(0.085, ZF, { giro: 4 }), pelvis: { x: 0, y: 0.8, z: ZF - 0.14, inclina: 64 }, tronco: [30], cabeza: [12], brazo: cuelga(0.3, -0.22) }
const gusano: Cuadro[] = [
  k(0, dePie), k(0.85, baja), k(1.4, anda(-0.12, -0.12)),
  k(1.62, anda(0.0, -0.12, 'I')), k(1.82, anda(0.12, -0.12)), k(2.02, anda(0.12, 0.08, 'D')), k(2.22, anda(0.12, 0.3)), k(2.42, anda(0.3, 0.3, 'I')), k(2.62, anda(0.475, 0.3)), k(2.84, plancha), k(3.5, plancha),
  k(3.74, anda(0.475, 0.3)), k(3.94, anda(0.3, 0.3, 'I')), k(4.14, anda(0.12, 0.3)), k(4.34, anda(0.12, 0.08, 'D')), k(4.54, anda(0.12, -0.12)), k(4.74, anda(0.0, -0.12, 'I')), k(4.94, anda(-0.12, -0.12)),
  k(5.45, baja), k(6.2, dePie),
]

/** Paso largo hacia delante: el pie de atrás no se mueve de su sitio. */
const ZA = -0.3
const zan = (t: number, g: number, o: { z: number; alza?: number; talon?: number }): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.812 - 0.315 * t, z: ZA + 0.3 * t, inclina: 2 + 6 * t }, tronco: [2, 0, g], cabeza: [-4, 0, g * 0.45],
  piernaI: pisa(0.095, o.z, { giro: 3, y: o.alza, talon: o.talon }), piernaD: pisa(-0.095, ZA - 0.02, { giro: 4, talon: 60 * t }),
})
const frente: Brazo = { hombro: [88, 6, 0], codo: 6, prono: 92, mano: 'plana' }
const medioB: Brazo = { hombro: [42, 8, 0], codo: 14, prono: 88, mano: 'plana' }
const abreI: Brazo = { hombro: [84, 82, 0], codo: 8, prono: 92, mano: 'plana' }, cruzaD: Brazo = { hombro: [92, -8, 0], codo: 8, prono: 92, mano: 'plana' }
const ZD = ZA + 0.7
const quieta: Postura = { ...DE_PIE, pierna: undefined, piernaI: pisa(0.095, ZA - 0.02, { giro: 4 }), piernaD: pisa(-0.095, ZA - 0.02, { giro: 4 }), brazo: COLGANDO }
const zancada: Cuadro[] = [
  k(0, quieta), k(0.45, { ...zan(0.36, 0, { z: ZA + 0.36, alza: 0.075, talon: 6 }), brazo: medioB }), k(0.95, { ...zan(1, 0, { z: ZD }), brazo: frente }), k(1.15, { ...zan(1, 0, { z: ZD }), brazo: frente }),
  k(1.95, { ...zan(1, 46, { z: ZD }), brazoI: abreI, brazoD: cruzaD }), k(2.35, { ...zan(1, 47, { z: ZD }), brazoI: abreI, brazoD: cruzaD }), k(3.05, { ...zan(1, 0, { z: ZD }), brazo: frente }),
  k(3.55, { ...zan(0.36, 0, { z: ZA + 0.36, alza: 0.075, talon: 6 }), brazo: medioB }), k(3.95, quieta),
]

/** Bisagra de cadera con la pica apoyada en cabeza, espalda y sacro. */
const bis = (i: number): Postura => ({
  pierna: pisa(0.11, 0.05, { giro: 6 }), flexion: 8 + 14 * (i / 60), pelvis: { inclina: i }, tronco: [0], cabeza: [0],
  brazoI: mano([0.02, -0.02, -0.115], [0, 0, 1], [-0.9, 0.4, 0], [1, -0.4, -0.4], 'pelvis', 'agarre'), brazoD: mano([-0.02, 0.215, -0.09], [0, 0, 1], [0.85, 0.5, 0], [-1, 0.5, 0.1], 'torax', 'agarre'),
})
const bisagra: Cuadro[] = [k(0, bis(2)), k(1.6, bis(60)), k(2.1, bis(62)), k(3.6, bis(2))]

export const MOVILIDAD: Clip[] = [
  solo('gato-vaca', 'airam', 4.8, gato, [fase(0, 'Empuja el suelo y redondea la espalda', 'concentrica'), fase(1.9, 'Lleva el pecho hacia delante y mira al frente', 'concentrica'), fase(4.2, 'Vuelve a la espalda neutra', 'transicion')], { utileria: [colcha(0.05)], camara: { azimut: 78, elevacion: 11 }, poses: [1.6, 3.9] }),
  solo('rotacion-toracica', 'yaiza', 9.4, alterno(toracica, 4.7), fasesAlternas([fase(0, 'Pasa la mano por debajo del cuerpo', 'excentrica'), fase(1.4, 'Abre el brazo hacia el techo y síguelo con la mirada', 'concentrica'), fase(3.6, 'Vuelve al centro', 'excentrica')], 4.7), { utileria: [colcha(0.05)], camara: { azimut: 312, elevacion: 12 }, poses: [1.2, 3.1] }),
  solo('rotaciones-tronco', 'airam', 3.2, rota, [fase(0, 'Gira el tronco con la cadera casi quieta', 'ciclica')], { camara: { azimut: 18, elevacion: 7, zoom: 0.92 }, poses: [0.75, 2.4] }),
  solo('circulos-brazos', 'yaiza', 2.6, circulo, [fase(0, 'Círculos amplios: sube por delante y baja por fuera', 'ciclica')], { camara: { azimut: 38, elevacion: 5 }, poses: [0.5, 1.3, 2.0] }),
  solo('pica-hombros', 'airam', 3.9, picaH, [fase(0, 'Sube la pica con los brazos estirados', 'concentrica'), fase(1.6, 'Llega arriba sin arquear la espalda', 'isometrica'), fase(2.2, 'Baja despacio', 'excentrica')], { utileria: [{ tipo: 'pica-manos', largo: 1.1, color: 'rojo' }], camara: { azimut: 34, elevacion: 5, zoom: 0.92 }, poses: [0, 0.9, 1.8] }),
  solo('bisagra-pica', 'yaiza', 4, bisagra, [fase(0, 'Lleva la cadera atrás sin despegar la pica', 'excentrica'), fase(1.6, 'Pica en contacto con cabeza, espalda y sacro', 'isometrica'), fase(2.2, 'Sube empujando la cadera hacia delante', 'concentrica')], { utileria: [{ tipo: 'pica-manos', largo: 1.05, color: 'amarillo' }], camara: { azimut: 104, elevacion: 8 }, poses: [0, 1.9] }),
  solo('balanceo-pierna', 'yaiza', 2.94, [...balanceo, ...balanceo.map((c) => ({ ...c, t: c.t + 1.47 }))], [fase(0, 'Balancea la pierna suelta, con el tronco quieto', 'ciclica')], { utileria: [{ tipo: 'espaldera', en: [ZB, 0, 0.1], giro: 90 }], camara: { azimut: 62, elevacion: 6 }, poses: [0, 0.72] }),
  solo('circulos-cadera', 'airam', 2.6, circCad, [fase(0, 'Dibuja un círculo con la cadera; hombros quietos', 'ciclica')], { camara: { azimut: 26, elevacion: 8 }, poses: [0, 0.65, 1.3] }),
  solo('circulos-tobillo', 'yaiza', 2.4, circTob, [fase(0, 'La punta del pie no se mueve: gira el talón', 'ciclica')], { camara: { azimut: 34, elevacion: 8, mira: [0.02, 0.36, 0.1], zoom: 1.75 }, poses: [0, 0.6, 1.2] }),
  solo('sentadilla-profunda', 'airam', 5.8, profunda, [fase(0, 'Baja despacio hasta donde llegues sin levantar los talones', 'excentrica'), fase(1.5, 'Pasa el peso de un pie al otro', 'isometrica'), fase(4.2, 'Sube empujando el suelo', 'concentrica')], { camara: { azimut: 32, elevacion: 8 }, poses: [0, 2.0] }),
  solo('elevacion-activa', 'yaiza', 8.4, alterno(activa, 4.2), fasesAlternas([fase(0, 'Sube la pierna estirada con tu propia fuerza', 'concentrica'), fase(1.5, 'Mantén un momento arriba', 'isometrica'), fase(2.3, 'Baja muy despacio', 'excentrica')], 4.2), { suelo: true, utileria: [colcha(-0.05, 2)], camara: { azimut: 66, elevacion: 14 }, poses: [0, 1.8] }),
  solo('gusano', 'airam', 6.8, gusano, [fase(0, 'Dobla la cadera y apoya las manos', 'excentrica'), fase(1.4, 'Camina con las manos hasta la plancha', 'isometrica'), fase(2.8, 'Aguanta con el cuerpo en línea', 'isometrica'), fase(3.5, 'Vuelve caminando con las manos', 'concentrica'), fase(4.95, 'Sube despacio', 'concentrica')], { camara: { azimut: 70, elevacion: 9 }, poses: [0.9, 1.9, 3.1] }),
  solo('zancada-giro', 'yaiza', 8.4, alterno(zancada, 4.2), fasesAlternas([fase(0, 'Da un paso largo y baja', 'excentrica'), fase(1.1, 'Gira hacia la pierna de delante', 'concentrica'), fase(2.3, 'Vuelve al centro y sube', 'concentrica')], 4.2), { camara: { azimut: 48, elevacion: 8 }, poses: [1.0, 2.1] }),
]
