import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { BRAZOS, RM, alterno, ang, ciclo, conBalon, fase, fasesAlternas, k, pareja, pisa, solo } from '../base'
import { ESTILOS, type Bote, type Estilo, aSaltos, enCinta } from '../marcha'
import { bD, dos, enTodos, mano, mezcla } from './comun'

const E = ESTILOS

// ------------------------------------------------------------------ en el sitio

const braz = (f: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-f, 9, 0], codo: 40, prono: 80, mano: 'puno' }, brazoD: { hombro: [f * 1.4, 9, 0], codo: 34, prono: 80, mano: 'puno' } })
const esqui: Cuadro[] = [
  k(0, { apoyo: 'libre', pelvis: { x: 0, y: 0.735, z: 0.02, inclina: 14 }, tronco: [4], cabeza: [-12], piernaI: pisa(0.09, 0.32, { giro: 3 }), piernaD: pisa(-0.09, -0.24, { giro: 2, talon: 46 }), ...braz(38) }),
  k(0.14, { apoyo: 'libre', pelvis: { x: 0, y: 0.79, z: 0.02, inclina: 11 }, tronco: [3], cabeza: [-9], piernaI: pisa(0.09, 0.32, { giro: 3, talon: 26 }), piernaD: pisa(-0.09, -0.24, { giro: 2, talon: 56 }), ...braz(20) }, true),
  k(0.28, { apoyo: 'libre', pelvis: { x: 0, y: 0.845, z: 0.02, inclina: 10 }, tronco: [3], cabeza: [-9], piernaI: ang([12, 2, 2], 22, -26), piernaD: ang([14, 2, 2], 26, -26), ...braz(0) }, true),
]
/** Dos pasos adelante y abiertos, dos atrás y juntos. */
const ve = (I: [number, number], D: [number, number], up: number, fl = 12): Postura => ({ piernaI: pisa(I[0], I[1], { giro: 9, alza: 0.07 }), piernaD: pisa(D[0], D[1], { giro: 9, alza: 0.07 }), flexion: fl, cabeza: [-3], brazo: { hombro: [mezcla(6, 150, up), mezcla(10, 34, up), 0], codo: mezcla(60, 14, up), prono: 90, mano: 'plana' } })
const J: [number, number] = [0.08, -0.12], JD: [number, number] = [-0.08, -0.12], A: [number, number] = [0.3, 0.24], AD: [number, number] = [-0.3, 0.24]
const pasoV: Cuadro[] = [k(0, ve(J, JD, 0, 16)), k(0.42, ve(A, JD, 0.55)), k(0.5, ve(A, JD, 0.55)), k(0.92, ve(A, AD, 1, 16)), k(1.0, ve(A, AD, 1, 16)), k(1.42, ve(J, AD, 0.5)), k(1.5, ve(J, AD, 0.5)), k(1.92, ve(J, JD, 0, 16))]

const suelo: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.37, z: -0.25, inclina: 44 }, tronco: [14], cabeza: [-26], pierna: pisa(0.2, 0.04, { giro: 18 }), ...dos(mano([0.12, 0.09, 0.26], [0, -0.5, -0.8], [0, -0.8, 0.5], [0.5, 0, -1])) }
const cielo: Postura = { pierna: pisa(0.2, 0.04, { giro: 18, talon: 44 }), flexion: 3, brazo: BRAZOS.arriba, cabeza: [-16], tronco: [-3] }

const can = (P: Postura['piernaI'], fl: number, tal: number): Postura => ({ piernaD: pisa(-0.06, 0.04, { giro: 6, talon: tal }), piernaI: P, flexion: fl, apoyoEn: 'D', cabeza: [-2], brazo: BRAZOS.caderas })
const cancan: Cuadro[] = [
  k(0, can(ang([92, 0, 0], 96, -24), 12, 8)), k(0.2, can(ang([44, 0, 0], 56, -26), 6, 24)), k(0.32, can(pisa(0.07, 0.04, { giro: 6, talon: 20 }), 14, 8)), k(0.5, can(ang([40, 0, 0], 36, -30), 6, 24)), k(0.66, can(ang([72, 0, 0], 8, -34), 10, 10)), k(0.86, can(ang([30, 0, 0], 22, -30), 6, 22)),
]

const tw = (g: number, fl: number): Postura => ({
  piernaI: pisa(0.075, 0.05, { giro: g, talon: 20 }), piernaD: pisa(-0.075, 0.05, { giro: -g, talon: 20 }), flexion: fl, pelvis: { inclina: 8, gira: g * 0.8 }, tronco: [4, 0, -g * 1.15], cabeza: [-8, 0, g * 0.35],
  brazoI: { hombro: [30 - g * 0.7, 22, 0], codo: 78, prono: 80, mano: 'puno' }, brazoD: { hombro: [30 + g * 0.7, 22, 0], codo: 78, prono: 80, mano: 'puno' },
})

/** Brazada de crol: la mano entra delante, tira hacia atrás y vuelve por encima. */
const TC = 1.9
const crol = ciclo(TC, 14, (x) => {
  const br = (g: number, f: number): Brazo => {
    const w = -2 * Math.PI * (x + f), s = Math.sin(w), at = Math.max(0, -s)
    const v: V3 = [0.12 + 0.8 * at, -Math.cos(w), s > 0 ? s : s * 0.16], l = Math.hypot(...v), d = v.map((e) => (e / l) * 0.46) as V3
    return { en: [g * (0.158 + d[0]), 0.062 + d[1], 0.03 + d[2]], rel: 'torax', palma: [-g * (1 - at) * 0.3, -at, -1 + at], dedos: [g * d[0], d[1], d[2]], codoHacia: [g * 0.6, 0.2, -1], mano: 'plana' }
  }
  const w = 2 * Math.PI * x, c = Math.cos(w)
  return { pierna: pisa(0.16, 0.05, { giro: 8 }), flexion: 24, pelvis: { inclina: 42, x: 0.02 * c }, tronco: [4, 0, 14 * c], cabeza: [-20, 0, 22 * c], brazoI: br(1, 0), brazoD: br(-1, 0.5) } as Postura
})

// ------------------------------------------------------------------ cuerda

const TO = 0.72, YA = 0.12, ZA = 2.35
const olas = ciclo(TO, 10, (x) => {
  const s = Math.sin(2 * Math.PI * x)
  const b = (q: number): Brazo => mano([0.16, 0.86 + 0.17 * q, 0.44], [-1, 0, 0], [0, 0.3 * q, 1], [0.6, -1, -0.5], 'mundo', 'puno')
  return { pierna: pisa(0.19, 0.03, { giro: 12 }), flexion: 52 + 3 * Math.cos(4 * Math.PI * x), pelvis: { inclina: 28 }, tronco: [8, 0, 6 * s], cabeza: [-24], brazoI: b(s), brazoD: bD(b(-s)) } as Postura
})

// ------------------------------------------------------------------ marchas y saltos

const abraza = enCinta({ ...E.marcha, paso: 0.44, alto: 0.812 }, { extra: () => ({ cabeza: [-3, 0, 0], ...conBalon(-0.04, 0.2, 0, RM, [0.9, -0.8, -0.2]) }) })

const gal: Bote[] = [0, 1, 2, 3].flatMap((i): Bote[] => [{ t: -0.1 + i * 0.5, dura: 0.17, x: 0.05, z: -1.15 + i * 0.72, pies: 'I', abre: 0 }, { t: 0.09 + i * 0.5, dura: 0.15, x: -0.05, z: -1.15 + i * 0.72 + 0.12, pies: 'D', abre: 0 }])
const DG = 1.74
const galope = aSaltos(gal, { dur: DG, abierto: true, recoge: 8, inclina: 8, extra: (_t, p) => ({ ...p, brazo: { hombro: [30, 20, 0], codo: 72, prono: 80, mano: 'relajada' } }) })

const tren: Estilo = { ...E.marcha, paso: 0.4, delante: 0.2, detras: -0.2 }
const biela = (retraso = 0) => enCinta(tren, {
  brazo: (x, l) => {
    const w = 2 * Math.PI * (x + (l === 'I' ? 0.5 : 0) + retraso), s = l === 'I' ? 1 : -1
    return { en: [s * 0.27, 0.94 + 0.055 * Math.sin(w), 0.12 + 0.13 * Math.cos(w)], palma: [-s, 0, 0], dedos: [0, 0, 1], codoHacia: [s * 0.4, -0.5, -1], mano: 'agarre' }
  },
})
const vagon = biela()

const nordica = enCinta({ ...E.marcha, paso: 0.44, braceo: 32, codo: 34 })
const baston = (m: 'manoI' | 'manoD'): ClavePieza[] => [{ t: 0, p: [0, -0.36, -0.2], eje: [0, 0.87, 0.48], en: m }]

export const RESISTENCIA_ORIGINAL: Clip[] = [
  solo('esqui-fondo', 'airam', 0.8, alterno(esqui, 0.4), [fase(0, 'Cambia de pierna en el aire; brazo y pierna contrarios', 'ciclica')], { camara: { azimut: 66, elevacion: 7 }, poses: [0, 0.4] }),
  solo('paso-v', 'yaiza', 2, pasoV, [fase(0, 'Dos pasos adelante y abiertos', 'ciclica'), fase(1, 'Dos pasos atrás y juntos', 'ciclica')], { utileria: [{ tipo: 'linea', de: [0.08, 0, -0.12], a: [0.32, 0, 0.3], color: 'blanco' }, { tipo: 'linea', de: [-0.08, 0, -0.12], a: [-0.32, 0, 0.3], color: 'blanco' }], camara: { azimut: 28, elevacion: 12 }, poses: [0.45, 0.95] }),
  solo('suelo-cielo', 'airam', 2.6, [k(0, suelo), k(0.95, cielo), k(1.25, cielo), k(2.3, suelo)], [fase(0, 'Crece hasta tocar el cielo, de puntillas', 'concentrica'), fase(1.25, 'Baja con la espalda recta y toca el suelo', 'excentrica')], { camara: { azimut: 48, elevacion: 7 }, poses: [0, 1.1] }),
  solo('cancan', 'yaiza', 2.0, alterno(cancan, 1.0), fasesAlternas([fase(0, 'Rodilla arriba', 'ciclica'), fase(0.32, 'Apoya', 'ciclica'), fase(0.5, 'Patada baja y estirada', 'ciclica')], 1.0), { camara: { azimut: 52, elevacion: 6 }, poses: [0, 0.66] }),
  solo('olas-cuerda', 'airam', TO, olas, [fase(0, 'Un brazo sube y el otro baja: que la ola llegue al final', 'ciclica')], {
    utileria: [{ tipo: 'espaldera', en: [0, 0, ZA + 0.04], giro: 180 }, ...(['manoI', 'manoD'] as const).map((m, i) => ({ tipo: 'cuerda' as const, puntos: [m, [i ? -0.12 : 0.12, YA + 0.04, ZA] as V3], radio: 0.013, onda: { alto: i ? -0.13 : 0.13, crestas: 1.6, vueltas: 1 } }))],
    camara: { azimut: -72, elevacion: 9 }, poses: [0.18, 0.54],
  }),
  solo('transporte-balon', 'yaiza', abraza.dur, abraza.cuadros, [fase(0, 'Camina erguido con el balón pegado al pecho', 'ciclica')], { cinta: abraza.cinta, utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 50, elevacion: 6 }, poses: [0, 0.44] }),
  solo('crol-pie', 'airam', TC, crol, [fase(0, 'Tira del agua hacia atrás y saca el codo por arriba', 'ciclica')], { camara: { azimut: 58, elevacion: 9 }, poses: [0.1, 1.05] }),
  solo('galope', 'yaiza', DG, galope, [fase(0, 'El pie de delante siempre va delante', 'ciclica')], { corte: true, camara: { azimut: 66, elevacion: 7, sigue: true }, poses: [0.3, 0.8] }),
  solo('twist', 'airam', 0.9, [k(0, tw(32, 20)), k(0.225, tw(0, 34)), k(0.45, tw(-32, 20)), k(0.675, tw(0, 34))], [fase(0, 'Gira pies y cadera; los hombros van al contrario', 'ciclica')], { camara: { azimut: 22, elevacion: 8 }, poses: [0, 0.45] }),
  pareja('locomotora', vagon.dur, { cuadros: vagon.cuadros }, { cuadros: enTodos(biela().cuadros, -1.0) }, [fase(0, 'Marchen al mismo paso y muevan las picas como bielas', 'ciclica')], { cinta: vagon.cinta, utileria: [{ tipo: 'pica', de: 'manoI2', a: 'manoI', color: 'amarillo', sobra: 0.1 }, { tipo: 'pica', de: 'manoD2', a: 'manoD', color: 'rojo', sobra: 0.1 }], camara: { azimut: 68, elevacion: 8 }, poses: [0, 0.4] }),
  solo('marcha-nordica', 'yaiza', nordica.dur, nordica.cuadros, [fase(0, 'Clava la pica junto al pie contrario y empuja hacia atrás', 'ciclica')], { cinta: nordica.cinta, utileria: [{ tipo: 'pica', de: [0, 0, 0], a: [0, 1, 0], color: 'rojo', mueve: baston('manoI') }, { tipo: 'pica', de: [0, 0, 0], a: [0, 1, 0], color: 'rojo', mueve: baston('manoD') }], camara: { azimut: 66, elevacion: 7 }, poses: [0, 0.44] }),
]
