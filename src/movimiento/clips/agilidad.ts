import type { Clip, Cuadro } from '../clip'
import type { V3 } from '../mat'
import type { Brazo, Postura } from '../postura'
import { DE_PIE, BRAZOS, alterno, ang, ciclo, espejo, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo } from './base'
import { type Bote, ESTILOS, type Trazado, aSaltos, porRecorrido, ritmo, senda } from './marcha'

const E = ESTILOS
type Paso = Trazado['pasos'][number]

// ------------------------------------------------------------------ cuadrado sin girarse

const L = 0.62, TQ = 5.6
const qx = senda([[-0.2, -L], [1.3, -L], [2.6, L], [2.8, L], [4.1, L], [5.4, -L], [5.8, -L]])
const qz = senda([[-0.1, -L], [1.2, L], [1.4, L], [2.7, L], [4.0, -L], [4.2, -L], [5.8, -L]])
const cuadrado = porRecorrido({ ...E.defensa, alto: 0.735, braceo: 24, bote: 0.016 }, {
  dur: TQ, en: (t) => ({ x: qx(t), z: qz(t), rumbo: 0 }), pasos: ritmo(TQ, 26, 0.92),
}, { huellas: 0.06, n: 50 })

// ------------------------------------------------------------------ sombra en espejo

const TS = 3.6, SEP = 0.8
const xs = (t: number) => 0.62 * Math.cos((2 * Math.PI * t) / TS)
const espejoCon = (retraso: number, s: 1 | -1) => porRecorrido({ ...E.defensa, alto: 0.715 }, {
  dur: TS, en: (t) => ({ x: xs(t - retraso), z: -SEP * s, rumbo: s === 1 ? 0 : 180 }), pasos: ritmo(TS, 16, 0.96, s === 1 ? 'I' : 'D'),
}, { huellas: 0.05, n: 36, extra: (_t, p) => ({ ...p, cabeza: [-12, 0, 0], brazo: undefined, brazoI: { hombro: [34, 34, 0], codo: 58, prono: 92, mano: 'plana' }, brazoD: { hombro: [34, 34, 0], codo: 58, prono: 92, mano: 'plana' } }) })

// ------------------------------------------------------------------ vallas

const HV = 0.2, DV = 0.78
const vb: Bote[] = [{ t: -0.02, dura: 0.44, x: 0, z: -1.2, pies: '2', abre: 0.08 }, ...[0, 1, 2, 3].map((i): Bote => ({ t: 0.78 + i * 0.66, dura: 0.3, x: 0, z: -1.2 + DV * (i + 1), pies: '2', abre: 0.08 }))]
const DVF = 0.78 + 3 * 0.66 + 0.34
const vallas = aSaltos(vb, {
  dur: DVF, abierto: true, recoge: 46, inclina: 10,
  brazos: (v) => ({ brazo: { hombro: [-14 + 62 * v, 16, 0], codo: 66, prono: 80, mano: 'corre' } }),
})

const PV = 0.52, RP = 0.34
const alto: Paso[] = Array.from({ length: 11 }, (_, i): Paso => ({ t: (i - 1) * RP, lado: i % 2 ? 'D' : 'I', dura: RP * 1.02, x: i % 2 ? -0.085 : 0.085, z: -1.25 + (i - 1) * PV, giro: 3, talon0: 18, talon1: 34 }))
const DPV = RP * 7.3
const paso = porRecorrido({ ...E.skipping, alto: 0.812, bote: 0.016, braceo: 44, inclina: 5 }, {
  dur: DPV, en: (t) => ({ x: 0, z: -1.25 + (PV * (t - RP * 0.45)) / RP, rumbo: 0 }), pasos: alto,
}, { abierto: true, huellas: 0.35, n: 34 })

// ------------------------------------------------------------------ cangrejo

const TC = 1.2, VC = 0.36, AP = 0.62
const cangrejo = ciclo(TC, 12, (x) => {
  const viaje = VC * TC * AP
  const p = (fa: number, delante: number, h: number) => {
    const u = (((x + fa) % 1) + 1) % 1
    if (u <= AP) return { z: delante - viaje * (u / AP), y: 0 }
    const s = (u - AP) / (1 - AP)
    return { z: delante - viaje + viaje * (s * s * (3 - 2 * s)), y: h * Math.sin(Math.PI * s) }
  }
  const pI = p(0, 0.5, 0.07), pD = p(0.5, 0.5, 0.07), mI = p(0.5, -0.33, 0.05), mD = p(0, -0.33, 0.05), w = 2 * Math.PI * x
  const mano = (z: number, y: number): Brazo => manoSuelo(0.24, z, { y, gira: 62, codo: [0.35, 0, -1] })
  return {
    apoyo: 'libre', pelvis: { x: 0.012 * Math.sin(w), y: 0.255, z: 0, inclina: -57, gira: 4 * Math.cos(w), ladea: 2 * Math.sin(w) }, tronco: [4, 0, -4 * Math.cos(w)], cabeza: [26],
    piernaI: { pie: [0.13, pI.z], y: pI.y, giro: 8, talon: 0 }, piernaD: { pie: [-0.13, pD.z], y: pD.y, giro: 8, talon: 0 }, brazoI: mano(mI.z, mI.y), brazoD: espejo({ brazoI: mano(mD.z, mD.y) }).brazoD,
  } as Postura
})

// ------------------------------------------------------------------ patinador

const brP = (s: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-40 * s, 22, 0], codo: 48, prono: 78, mano: 'corre' }, brazoD: { hombro: [54 * s, 8, -16 * s], codo: 66, prono: 78, mano: 'corre' } })
const hondoP: Postura = { apoyo: 'libre', pelvis: { x: 0.33, y: 0.655, z: -0.05, inclina: 32, gira: 8, ladea: -4 }, tronco: [10, 0, 10], cabeza: [-28, 0, -10], piernaI: pisa(0.36, 0.05, { giro: 6 }), piernaD: ang([-8, -13, 0], 66, -24), ...brP(1) }
const empuje: Postura = { apoyo: 'libre', pelvis: { x: 0.17, y: 0.735, z: 0, inclina: 20, ladea: 5 }, tronco: [7], cabeza: [-18], piernaI: pisa(0.36, 0.05, { giro: 6, talon: 38 }), piernaD: ang([26, 22, 0], 46, -14), ...brP(-0.1) }
const vueloP: Postura = { apoyo: 'libre', pelvis: { x: 0, y: 0.8, z: 0, inclina: 16 }, tronco: [6], cabeza: [-14], piernaI: ang([2, 26, 0], 22, -34), piernaD: ang([20, 27, 0], 26, -16), ...brP(-0.5) }
const recibeP: Postura = { apoyo: 'libre', pelvis: { x: -0.24, y: 0.745, z: -0.01, inclina: 20, ladea: -3 }, tronco: [7], cabeza: [-18], piernaD: pisa(-0.36, 0.05, { giro: 6, talon: 16 }), piernaI: ang([-2, 14, 0], 44, -28), ...brP(-0.8) }
const patin: Cuadro[] = [k(0, hondoP), k(0.1, hondoP), k(0.32, empuje, true), k(0.43, vueloP, true), k(0.54, recibeP)]

// ------------------------------------------------------------------ carrera entre aros

const RA = 0.25, ZA = 0.4
const pasosAro: Paso[] = Array.from({ length: 13 }, (_, i): Paso => ({ t: (i - 1) * RA, lado: i % 2 ? 'D' : 'I', dura: RA * 0.86, x: i % 2 ? -0.16 : 0.16, z: -1.3 + (i - 1) * ZA, giro: 2, talon0: 24, talon1: 38 }))
const DARO = RA * 9.2
const entreAros = porRecorrido({ ...E.skipping, alto: 0.782, bote: 0.018, braceo: 48, inclina: 9 }, {
  dur: DARO, en: (t) => ({ x: 0.03 * Math.cos((Math.PI * (t - RA * 1.43)) / RA), z: -1.3 + (ZA * (t - RA * 0.42)) / RA, rumbo: 0 }), pasos: pasosAro,
}, { abierto: true, huellas: 0.15, n: 32 })

// ------------------------------------------------------------------ roba el peto

const G0 = 0.6
const alerta: Postura = { pierna: pisa(0.18, 0.05, { giro: 12, talon: 8, alza: 0.05 }), flexion: 42, pelvis: { inclina: 24 }, tronco: [8], cabeza: [-22], brazo: { hombro: [38, 24, 0], codo: 58, prono: 90, mano: 'plana' } }
const alerta2: Postura = { ...alerta, flexion: 32, pierna: pisa(0.18, 0.05, { giro: 12, talon: 20, alza: 0.05 }) }
const zanca: Postura = {
  apoyo: 'libre', piernaD: pisa(-0.13, 0.4, { giro: 6, alza: 0.08 }), piernaI: pisa(0.17, -0.06, { giro: 16, talon: 46, alza: 0.04 }), pelvis: { x: 0, y: 0.6, z: 0.18, inclina: 38, gira: -18 }, tronco: [14, 0, -16], cabeza: [-30, 0, 16],
  brazoI: { en: [0.2, 0.6, 0.72], palma: [-0.7, 0, 0.5], dedos: [0.1, -0.1, 1], codoHacia: [1, -0.3, -0.4], mano: 'balon' }, brazoD: { hombro: [-24, 28, 0], codo: 40, prono: 86, mano: 'plana' },
}
const tieneYa: Postura = { ...DE_PIE, flexion: 8, piernaI: pisa(0.12, 0.05, { giro: 8 }), piernaD: pisa(-0.12, 0.02, { giro: 8 }), brazoI: { hombro: [40, 78, 0], codo: 34, prono: 78, mano: 'puno' }, brazoD: { hombro: [-6, 14, 0], codo: 26, prono: 78 } }
const seVa: Postura = { ...alerta, flexion: 46, pelvis: { inclina: 24, x: -0.06, gira: -16 }, tronco: [8, 0, -10], cabeza: [-16, 0, 20], brazoD: { hombro: [4, 40, 0], codo: 40, prono: 88, mano: 'plana' }, brazoI: { hombro: [40, 30, 0], codo: 52, prono: 90, mano: 'plana' }, brazo: undefined }
const pilla: Postura = { ...DE_PIE, flexion: 10, pierna: pisa(0.13, 0.04, { giro: 9 }), cabeza: [6], brazo: BRAZOS.caderas }
const en = (p: Postura, z: number, rumbo = 0): Postura => ({ ...p, sitio: { z, rumbo } })
const DROB = 2.6

export const AGILIDAD: Clip[] = [
  solo('cuadrado-esquinas', 'airam', TQ, cuadrado, [
    fase(0, 'Hacia delante', 'ciclica'), fase(1.3, 'De lado, sin cruzar los pies', 'ciclica'), fase(2.7, 'Hacia atrás, con pasos cortos', 'ciclica'), fase(4.1, 'De lado hasta el inicio', 'ciclica'),
  ], { utileria: ([[1, 1, 'rojo'], [-1, 1, 'amarillo'], [-1, -1, 'verde'], [1, -1, 'naranja']] as const).map(([x, z, color]) => ({ tipo: 'cono' as const, en: [x * (L + 0.36), 0, z * (L + 0.2)] as V3, color })), camara: { azimut: 28, elevacion: 20 }, poses: [0.6, 2.0, 3.4] }),
  pareja('sombra-espejo', TS, { cuadros: espejoCon(0, 1) }, { cuadros: espejoCon(0.2, -1) }, [
    fase(0, 'Una persona guía y la otra copia como un espejo', 'ciclica'), fase(TS / 2, 'Cambia de sentido por sorpresa', 'ciclica'),
  ], { camara: { azimut: 64, elevacion: 10 }, poses: [0.9, 1.8] }),
  solo('vallas-frontal', 'airam', DVF, vallas, [fase(0, 'Flexiona y lleva los brazos atrás', 'excentrica'), fase(0.3, 'Salta, encoge las piernas y cae en silencio', 'ciclica')], {
    corte: true, utileria: [0, 1, 2, 3].map((i) => ({ tipo: 'valla' as const, en: [0, 0, -1.2 + DV * (i + 0.5) + 0.02] as V3, alto: HV, color: i % 2 ? ('rojo' as const) : ('amarillo' as const) })), camara: { azimut: 54, elevacion: 9, sigue: true }, poses: [0.2, 0.6, 0.95],
  }),
  solo('vallas-rodilla-alta', 'yaiza', DPV, paso, [fase(0, 'Un apoyo entre valla y valla, con la rodilla alta', 'ciclica')], {
    corte: true, utileria: Array.from({ length: 6 }, (_, i) => ({ tipo: 'valla' as const, en: [0, 0, -1.25 + PV * (i + 0.5) + 0.06] as V3, alto: 0.2, color: i % 2 ? ('verde' as const) : ('amarillo' as const) })), camara: { azimut: 50, elevacion: 10, sigue: true }, poses: [0.5, 0.85],
  }),
  solo('cangrejo', 'airam', TC, cangrejo, [fase(0, 'Mano y pie contrarios a la vez, con la cadera alta', 'ciclica')], { cinta: [0, -VC], camara: { azimut: 58, elevacion: 13 }, poses: [0, 0.5] }),
  solo('patinador', 'yaiza', 1.3, alterno(patin, 0.65), fasesAlternas([fase(0, 'Empuja de lado con la pierna de apoyo', 'concentrica'), fase(0.5, 'Cae en la otra pierna y frena flexionando', 'excentrica')], 0.65), { camara: { azimut: 14, elevacion: 7 }, poses: [0.05, 0.43] }),
  solo('carrera-aros', 'airam', DARO, entreAros, [fase(0, 'Un pie en cada aro, sin pisarlos', 'ciclica')], {
    corte: true, utileria: Array.from({ length: 10 }, (_, i) => ({ tipo: 'aro' as const, en: [i % 2 ? -0.17 : 0.17, 0, -1.27 + i * ZA] as V3, diametro: 0.42, color: (['amarillo', 'rojo', 'verde', 'azul'] as const)[i % 4] })), camara: { azimut: 40, elevacion: 14, sigue: true }, poses: [0.6, 0.85],
  }),
  pareja('roba-peto', DROB, {
    cuadros: [k(0, alerta), k(0.22, alerta2), k(0.42, alerta), k(0.72, zanca), k(0.84, zanca), k(1.3, tieneYa), k(1.9, tieneYa), k(2.2, { ...tieneYa, flexion: 12 })].map((c) => k(c.t, en(c.p, -G0))),
  }, {
    cuadros: [k(0, alerta2), k(0.22, alerta), k(0.44, alerta2), k(0.76, seVa), k(0.9, seVa), k(1.4, pilla), k(2.2, pilla)].map((c) => k(c.t, en(c.p, G0, 180))),
  }, [
    fase(0, 'Protege tu peto y busca el de la otra persona', 'isometrica'), fase(0.45, 'Entra con un paso rápido y coge solo el peto', 'concentrica'), fase(0.95, 'Vuelve al sitio y empiecen de nuevo', 'excentrica'),
  ], { corte: true, utileria: [{ tipo: 'peto-cola', actor: 1, color: 'verde', roba: { t: 0.8, actor: 0, mano: 'I' } }, { tipo: 'peto-cola', actor: 0, color: 'amarillo' }], camara: { azimut: 66, elevacion: 9 }, poses: [0.2, 0.8, 1.6] }),
]
