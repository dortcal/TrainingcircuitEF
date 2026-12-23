import type { Clip, Cuadro } from '../../clip'
import type { Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { COLGANDO, DE_PIE, alterno, ang, fase, fasesAlternas, k, pareja, pisa, solo } from '../base'
import { ESTILOS, type Bote, type Estilo, aSaltos, enCinta, porRecorrido, ritmo } from '../marcha'
import { bD, dos, enTodos, mano, mezcla } from './comun'

const E = ESTILOS

// ------------------------------------------------------------------ toques en el banco

const HB = 0.3
const brC = (f: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-f, 9, 0], codo: 88, prono: 78, mano: 'corre' }, brazoD: { hombro: [f, 9, 0], codo: 88, prono: 78, mano: 'corre' } })
const toqueB: Cuadro[] = [
  k(0, { apoyo: 'libre', pelvis: { x: -0.03, y: 0.79, z: 0.03, inclina: 9 }, tronco: [3], cabeza: [-10], piernaI: pisa(0.09, 0.33, { y: HB, giro: 3, talon: 22 }), piernaD: pisa(-0.09, 0.0, { giro: 4, talon: 16 }), ...brC(36) }),
  k(0.1, { apoyo: 'libre', pelvis: { x: -0.01, y: 0.825, z: 0.03, inclina: 9 }, tronco: [3], cabeza: [-10], piernaI: ang([62, 1, 2], 78, -12), piernaD: pisa(-0.09, 0.0, { giro: 4, talon: 44 }), ...brC(16) }),
  k(0.2, { apoyo: 'libre', pelvis: { x: 0.01, y: 0.835, z: 0.03, inclina: 9 }, tronco: [3], cabeza: [-10], piernaI: ang([24, 1, 2], 40, -26), piernaD: ang([48, 1, 2], 72, -16), ...brC(-14) }),
]

// ------------------------------------------------------------------ reacción en pareja

const SM = 0.36
const base: Postura = { ...DE_PIE, pierna: pisa(0.12, 0.02, { giro: 9 }), flexion: 14, pelvis: { inclina: 5 }, tronco: [4], cabeza: [10] }
/** Palmas hacia arriba: esperan y, de repente, buscan el dorso de las otras. */
const abajo = (y: number, z: number): Postura => ({ ...base, brazo: undefined, ...dos(mano([0.11, y, z], [0, 1, 0], [0, 0.05, 1], [0.7, -0.8, -0.5])) })
const encima = (y: number, z: number, x = 0.11): Postura => ({ ...base, brazo: undefined, ...dos(mano([x, y, z], [0, -1, 0], [0, -0.05, 1], [0.7, -0.8, -0.5])) })
const gira1 = (y: number, z: number): Postura => ({ ...base, brazo: undefined, ...dos(mano([0.11, y, z], [0, -1, 0], [0, 0, 1], [0.8, -0.7, -0.5])) })
const YM = 0.98

const ZP2 = 0.5
const reta: Postura = { ...base, cabeza: [2], brazoI: COLGANDO, brazoD: mano([0, 1.12, 0.47], [0, -0.1, 1], [0.7, 0.7, 0], [-0.6, -1, -0.2], 'mundo', 'agarre') }
const suelta: Postura = { ...reta, brazoD: mano([-0.02, 1.13, 0.43], [0, -0.1, 1], [0.1, 1, 0], [-0.6, -1, -0.2], 'mundo', 'plana') }
const listo: Postura = { ...base, flexion: 22, cabeza: [4], brazoI: COLGANDO, brazoD: mano([-0.1, 0.92, 0.42], [0.6, 0, 0.8], [0.1, 0.1, 1], [-0.7, -1, -0.3], 'mundo', 'balon') }
const caza = (y: number): Postura => ({ ...listo, flexion: 30, brazoD: mano([-0.016, y, 0.48], [0.5, 0, 0.85], [0.8, 0.15, 0.4], [-0.7, -0.8, -0.3], 'mundo', 'agarre') })
const YP = 0.72
const picaCae: ClavePieza[] = [{ t: 0, p: [0, YP, 0] }, { t: 1.2, p: [0, YP, 0], vuela: true }, { t: 1.43, p: [0, YP - 0.26, 0] }, { t: 2.2, p: [0, YP - 0.2, 0] }, { t: 3.4, p: [0, YP, 0] }]

// ------------------------------------------------------------------ carreras

const atras: Estilo = { ...E.suave, paso: 0.29, apoyo: 0.42, delante: -0.14, detras: 0.2, alto: 0.775, bote: 0.014, talon0: 30, talon1: 8, cadera: [[0, 26], [0.3, 30], [0.6, 6], [1, -8]], rodilla: [[0, 30], [0.35, 66], [0.65, 72], [1, 32]], tobillo: [[0, 2], [0.5, -6], [1, -22]], inclina: 14, braceo: 24, codo: 88, giroTronco: 4 }
const espaldas = enCinta(atras, { ciclos: 1, extra: () => ({ cabeza: [-12, 0, 0] }) })

const RC = 1.35, TR = 3.36
const curvaC = porRecorrido({ ...E.viva, alto: 0.78 }, { dur: TR, en: (t) => { const w = (2 * Math.PI * t) / TR; return { x: RC * Math.cos(w), z: -RC * Math.sin(w), rumbo: 180 + (w * 180) / Math.PI } }, pasos: ritmo(TR, 12, 0.6) }, { n: 48 })

const gac: Bote[] = (['I', 'D', 'I', 'D'] as const).map((p, i) => ({ t: -0.1 + i * 0.56, dura: 0.2, x: p === 'I' ? 0.06 : -0.06, z: -1.6 + i * 1.05, pies: p, abre: 0 }))
const DG = 0.56 * 3 + 0.02
const gacela = aSaltos(gac, {
  dur: DG, abierto: true, recoge: 0, inclina: 9,
  extra: (t, p) => {
    const u = (t + 0.1) / 0.56, i = Math.floor(u), s = (u - i) * 0.56, sg = i % 2 ? -1 : 1
    if (s < 0.2) return { ...p, ...brC(-46 * sg * (s / 0.2 * 2 - 1)) }
    const v = (s - 0.2) / 0.36, a = Math.sin(Math.PI * v)
    // en el aire: muslo de delante alto y pierna de impulso estirada detrás
    const del = ang([mezcla(26, 22, v) + 62 * a, 1, 2], mezcla(78, 22, v) + 12 * a, 2), det = ang([mezcla(-8, 26, v) - 22 * a, 1, 2], mezcla(12, 78, v) - 4 * a, -30 + 18 * v)
    return { ...p, piernaI: sg > 0 ? det : del, piernaD: sg > 0 ? del : det, ...brC(-46 * sg) }
  },
})

const freno: Estilo = { ...E.viva, paso: 0.34, apoyo: 0.52, delante: 0.08, detras: -0.4, alto: 0.72, bote: 0.01, inclina: 34, talon0: 24, braceo: 46 }
const tira = enCinta(freno, { ciclos: 1, extra: () => ({ cabeza: [-24, 0, 0] }) })
const TF = freno.paso * 2
const frena = enCinta({ ...E.marcha, paso: 0.34, apoyo: 0.62, delante: 0.3, detras: -0.18, alto: 0.755, inclina: -6, talon0: -6, talon1: 16 }, {
  extra: () => ({ cabeza: [4, 0, 0], tronco: [10], ...dos(mano([0.13, 0.92, 0.4], [-0.6, -0.3, -0.1], [-0.2, 0.2, 1], [0.8, -0.7, -0.4], 'mundo', 'puno')) }),
})

// ------------------------------------------------------------------ pared y aro

const ZW = 0.86
const pared = (alto: number): Postura => ({
  apoyo: 'libre', pelvis: { x: -0.01, y: 0.752 + 0.012 * alto, z: -0.02, inclina: 26 }, tronco: [0], cabeza: [-14], piernaD: pisa(-0.08, -0.36, { talon: 46, giro: 0, alza: 0.02 }), piernaI: ang([96, 1, 2], 102, 8),
  ...dos(mano([0.17, 1.14, ZW - 0.02], [0, 0, 1], [0.05, 1, 0], [0.5, -1, 0])),
})
const cambio: Postura = { ...pared(1), piernaI: ang([48, 1, 2], 86, -10), piernaD: ang([38, 1, 2], 74, -16) }

const RA = 0.36
const TA = E.suave.paso * 2 * 3
const rueda = enCinta(E.suave, { ciclos: 3, extra: (x) => {
  const s = Math.sin(2 * Math.PI * x)
  return { cabeza: [8, 8, 0], brazoI: mano([0.3, 0.76 + 0.02 * s, 0.24], [-0.1, -1, -0.2], [0, -0.3, 1], [0.7, 0.1, -1]) }
} })

const golpe = (s: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: 0.395, z: -0.36, inclina: 16 }, tronco: [8], cabeza: [-4], pierna: pisa(0.2, 0.05, { giro: 14 }),
  brazoI: mano([0.12, 0.5 + 0.15 * Math.max(0, s), 0.1], [0, -1, 0.1], [-0.2, 0, 1], [0.8, 0, -0.8]), brazoD: bD(mano([0.12, 0.5 + 0.15 * Math.max(0, -s), 0.1], [0, -1, 0.1], [-0.2, 0, 1], [0.8, 0, -0.8])),
})

export const VELOCIDAD_ORIGINAL: Clip[] = [
  solo('toques-banco', 'yaiza', 0.6, alterno(toqueB, 0.3), [fase(0, 'Toca el borde con el metatarso y cambia en el aire', 'ciclica')], { utileria: [{ tipo: 'banco', en: [0, 0, 0.42], largo: 1.7 }], camara: { azimut: 52, elevacion: 8 }, poses: [0, 0.2] }),
  pareja('manos-rapidas', 3.2, {
    cuadros: enTodos([k(0, abajo(YM, SM + 0.02)), k(1.2, abajo(YM, SM + 0.02)), k(1.32, abajo(YM + 0.05, SM + 0.05)), k(1.46, gira1(YM + 0.09, SM + 0.03)), k(1.9, gira1(YM + 0.07, SM)), k(2.6, abajo(YM, SM + 0.02))], -SM),
  }, {
    cuadros: enTodos([k(0, encima(YM + 0.05, SM + 0.0)), k(1.27, encima(YM + 0.05, SM)), k(1.42, encima(YM + 0.12, SM - 0.22, 0.15)), k(2.0, encima(YM + 0.1, SM - 0.2, 0.15)), k(2.7, encima(YM + 0.05, SM))], SM, 180),
  }, [fase(0, 'Palmas juntas y atención máxima', 'isometrica'), fase(1.2, 'Una persona busca el dorso; la otra retira las manos', 'concentrica'), fase(1.9, 'Vuelvan a juntarlas y cambien de papel', 'transicion')], { camara: { azimut: 78, elevacion: 12, zoom: 1.1 }, poses: [0.6, 1.42] }),
  pareja('atrapa-pica', 3.6, { cuadros: enTodos([k(0, reta), k(1.18, reta), k(1.28, suelta), k(2.2, suelta), k(3.2, reta)], -ZP2) }, { cuadros: enTodos([k(0, listo), k(1.3, listo), k(1.46, caza(0.86)), k(2.2, caza(0.92)), k(2.7, caza(1.0)), k(3.3, listo)], ZP2, 180) }, [
    fase(0, 'Una persona sujeta la pica; la otra espera sin tocarla', 'isometrica'), fase(1.2, 'Suelta sin avisar', 'transicion'), fase(1.4, 'Cierra la mano antes de que llegue al suelo', 'concentrica'), fase(2.2, 'Devuélvela y cambien', 'transicion'),
  ], { utileria: [{ tipo: 'pica', de: [0, 0.12, 0], a: [0, 1.32, 0], color: 'rojo', mueve: picaCae }], camara: { azimut: 78, elevacion: 7 }, poses: [0.6, 1.46] }),
  solo('carrera-espaldas', 'airam', espaldas.dur, espaldas.cuadros, [fase(0, 'Pasos cortos hacia atrás, con el peso delante', 'ciclica')], { cinta: espaldas.cinta, camara: { azimut: 58, elevacion: 7 }, poses: [0, 0.2] }),
  solo('carrera-curva', 'yaiza', TR, curvaC, [fase(0, 'Inclina el cuerpo entero hacia dentro de la curva', 'ciclica')], { utileria: [{ tipo: 'cono', en: [0.55, 0, 0.55], color: 'amarillo' }, { tipo: 'cono', en: [-0.55, 0, 0.55], color: 'rojo' }, { tipo: 'cono', en: [-0.55, 0, -0.55], color: 'verde' }, { tipo: 'cono', en: [0.55, 0, -0.55], color: 'naranja' }], camara: { azimut: 20, elevacion: 20 }, poses: [0.3, 1.2] }),
  solo('zancadas-gacela', 'airam', DG, gacela, [fase(0, 'Empuja largo, vuela y cae en el otro pie', 'ciclica')], { corte: true, camara: { azimut: 74, elevacion: 6, sigue: true }, poses: [0.28, 0.84] }),
  pareja('carrera-freno', TF, { cuadros: tira.cuadros }, { cuadros: enTodos(frena.cuadros, -1.5) }, [fase(0, 'Una persona empuja el suelo; la otra frena un poco y la sigue', 'ciclica')], { cinta: tira.cinta, utileria: [{ tipo: 'cuerda', puntos: ['manoI2', [0.17, 0.86, -0.2], [0.13, 0.86, 0.1], [0, 0.86, 0.17], [-0.13, 0.86, 0.1], [-0.17, 0.86, -0.2], 'manoD2'], radio: 0.012 }], camara: { azimut: 76, elevacion: 8 }, poses: [0, 0.34] }),
  solo('cambio-pared', 'yaiza', 1.6, alterno([k(0, pared(0)), k(0.5, pared(0)), k(0.6, cambio)], 0.8), fasesAlternas([fase(0, 'Aguanta: tobillo, cadera y hombro en línea', 'isometrica'), fase(0.5, 'Cambia de pierna de golpe', 'concentrica')], 0.8), { utileria: [{ tipo: 'pared', en: [0, 0, ZW], giro: 180 }], camara: { azimut: 104, elevacion: 7 }, poses: [0.2, 0.6] }),
  solo('aro-rodado', 'airam', TA, rueda.cuadros, [fase(0, 'Acompaña el aro con la palma y corre a su velocidad', 'ciclica')], {
    cinta: rueda.cinta, utileria: [{ tipo: 'aro', en: [0.32, 0, 0.3], diametro: RA * 2, color: 'amarillo', mueve: [{ t: 0, p: [0.32, RA + 0.01, 0.3], eje: [1, 0, 0] }] }], camara: { azimut: 52, elevacion: 7 }, poses: [0, 0.4],
  }),
  solo('redoble', 'yaiza', 0.44, [k(0, golpe(1)), k(0.11, golpe(0)), k(0.22, golpe(-1)), k(0.33, golpe(0))], [fase(0, 'Redobla en los muslos con golpes cortos y ligeros', 'ciclica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.6 }], camara: { azimut: 34, elevacion: 9 }, poses: [0, 0.22] }),
]
