import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { BrazoAngulos, Postura } from '../../postura'
import type { ClavePieza } from '../../utileria'
import { CUATRO, DE_PIE, RB, alterno, ang, ciclo, espejo, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo } from '../base'
import { ESTILOS, enCinta } from '../marcha'
import { RAD, bD, dos, enBanco, enTodos, mano, mezcla, pata } from './comun'

const PI2 = 2 * Math.PI
const abiertos: BrazoAngulos = { hombro: [4, 72, 0], codo: 10, prono: 92, mano: 'plana' }
const medios: BrazoAngulos = { hombro: [8, 40, 0], codo: 16, prono: 88, mano: 'plana' }
const PD = pisa(-0.07, 0.05, { giro: 6 })

// ------------------------------------------------------------------ parejas

const SM = 0.42
/** `d` es lo que las palmas se alejan del centro; `cae`, lo que se va el cuerpo hacia delante. */
const palmas = (d: number, cae: number, sep = 0, talon = 0): Postura => ({
  pierna: pisa(0.06, 0.05, { giro: 4, talon }), flexion: 8, equilibrio: [0, 0.03 + cae], pelvis: { inclina: 4 + cae * 90 }, tronco: [4 + cae * 60], cabeza: [-4 - cae * 60],
  ...dos(mano([0.13 + sep, 1.16, SM + d - 0.014], [0, 0, 1], [0.05, 1, 0], [0.7, -1, 0])),
})
const pA: Cuadro[] = [k(0, palmas(0, 0)), k(0.5, palmas(0.06, 0.015)), k(1.0, palmas(-0.06, -0.01)), k(1.5, palmas(0.05, 0.02)), k(1.8, palmas(0.1, 0.055, 0.02, 14)), k(2.2, palmas(0.02, 0.03, 0.03, 8)), k(2.8, palmas(0, 0))]
const pB: Cuadro[] = [k(0, palmas(0, 0)), k(0.5, palmas(-0.06, -0.01)), k(1.0, palmas(0.06, 0.015)), k(1.5, palmas(-0.05, 0)), k(1.8, palmas(-0.18, -0.01, 0.04)), k(2.2, palmas(-0.16, 0, 0.04)), k(2.8, palmas(0, 0))]

/** De lado, manos cogidas y pies juntos: cada cuerpo cae hacia fuera `g` grados. */
const XB = 0.2
const bal = (g: number, sube: number): Postura => {
  const s = Math.sin(g * RAD), c = Math.cos(g * RAD)
  return {
    apoyo: 'libre', pelvis: { x: -XB - 0.8 * s, y: 0.815 * c + 0.004, z: 0, ladea: -g }, tronco: [0, 0, 0], cabeza: [-2, g * 0.5, 0], piernaI: pisa(-XB + 0.07, 0.05, { giro: 4 }), piernaD: sube ? ang([4, 10 + 14 * sube, 0], 12, -10) : pisa(-XB - 0.07, 0.05, { giro: 4 }),
    brazoI: mano([-0.012, mezcla(0.86, 1.03, g / 17), 0.04], [1, 0, 0], [0, mezcla(-0.8, 0.1, g / 17), 0.8], [0, -1, -0.6], 'mundo', 'agarre'), brazoD: { hombro: [2, 20 + 46 * (g / 17), 0], codo: 10, prono: 90, mano: 'plana' },
  }
}
const balA: Cuadro[] = [k(0, bal(2, 0)), k(1.2, bal(17, 0)), k(1.8, bal(17, 0)), k(2.3, bal(17, 1)), k(3.3, bal(17, 1)), k(3.8, bal(17, 0)), k(4.8, bal(2, 0))]

// ------------------------------------------------------------------ objetos en equilibrio

const LP = 1.0
const picaP: Cuadro[] = ciclo(3.2, 10, (x) => {
  const w = PI2 * x
  return { ...DE_PIE, pierna: pisa(0.14, 0.05, { giro: 10, talon: 0 }), flexion: 14 + 3 * Math.sin(w), mira: [-0.2, 2.2, 0.55], brazoI: { hombro: [10, 46, 0], codo: 20, prono: 88, mano: 'plana' }, brazoD: mano([-0.2 + 0.04 * Math.sin(w), 1.05 + 0.02 * Math.sin(2 * w), 0.4 + 0.035 * Math.cos(w)], [0, 1, 0], [0.1, 0, 1], [-0.5, -1, -0.3]) } as Postura
})
const claveP: ClavePieza[] = Array.from({ length: 10 }, (_, i) => {
  const w = PI2 * (i / 10)
  return { t: (i / 10) * 3.2, p: [0.035 * Math.sin(w + 2.6), LP / 2 + 0.03, 0.035 * Math.cos(w + 2.6)], eje: [0.07 * Math.sin(w + 2.6), 1, 0.07 * Math.cos(w + 2.6)], en: 'manoD' }
})

const reina = enCinta({ ...ESTILOS.marcha, paso: 0.56, alto: 0.82, bote: 0.006 }, { extra: () => ({ cabeza: [0, 0, 0], brazo: { hombro: [4, 34, 0], codo: 14, prono: 88, mano: 'plana' }, brazoI: undefined, brazoD: undefined }) })

// ------------------------------------------------------------------ a una pierna

const numeros = ciclo(3.6, 18, (x) => {
  const w = PI2 * x
  return { piernaD: PD, piernaI: ang([38 + 17 * Math.cos(w), 10 + 11 * Math.sin(2 * w), 4], 8, -24), flexion: 9, apoyoEn: 'D', equilibrio: [-0.07, 0.02], pelvis: { inclina: -3 }, tronco: [3], cabeza: [6], brazo: abiertos } as Postura
})
const rodar = ciclo(3.2, 14, (x) => {
  const w = PI2 * x
  return { piernaD: PD, piernaI: pisa(0.11 + 0.06 * Math.sin(w), 0.2 + 0.12 * Math.cos(w), { y: 2 * RB * 0.96, giro: 6 }), flexion: 10, apoyoEn: 'D', equilibrio: [-0.066, 0.015], pelvis: { inclina: 2 }, cabeza: [8], brazo: medios } as Postura
})

const YL = 0.318
const luna = (t: number, a: V3 = [0.44, YL, 0.06]): Postura => ({
  apoyo: 'libre', pelvis: { x: mezcla(0.0, 0.05, t), y: mezcla(0.82, 0.885, t), z: 0, ladea: 76 * t, inclina: 2 }, cabeza: [0, 8 * t, -30 * t], piernaI: pisa(0.08, 0.05, { giro: mezcla(8, 34, t) }), piernaD: ang([0, 6, 0], 3, 0),
  brazoI: mano(a, [0, -1, 0], [0.4, 0, 1], [0.4, 0, -1]), brazoD: { hombro: [2, 92, 0], codo: 5, prono: 90, mano: 'plana' },
})
const lunaC: Cuadro[] = [
  k(0, { ...DE_PIE, pierna: pisa(0.08, 0.05, { giro: 8 }), brazo: medios }), k(0.8, { apoyo: 'libre', pelvis: { x: 0.02, y: 0.8, z: -0.04, ladea: 34, inclina: 22 }, tronco: [6, 8, 0], cabeza: [-10], piernaI: pisa(0.08, 0.05, { giro: 24 }), piernaD: pisa(-0.12, 0.03, { giro: 8, talon: 34 }), brazoI: mano([0.44, YL + 0.02, 0.06], [0, -1, 0], [0.4, 0, 1], [0.4, 0, -1]), brazoD: { hombro: [10, 60, 0], codo: 14, prono: 88, mano: 'plana' } }),
  k(1.8, luna(1)), k(3.6, luna(1)),
]
lunaC.push({ ...lunaC[1], t: 4.5 })

// ------------------------------------------------------------------ banco

const TG = 1.6, VG = 0.28
const gatoB: Cuadro[] = Array.from({ length: 25 }, (_, i) => {
  const t = (i / 24) * TG * 2, x = t / TG, v = VG * TG * 0.62
  const m = (f: number) => pata(x, f, v), p = (f: number) => { const q = pata(x, f, v), h = Math.asin(q.d / 0.37) / RAD; return { h, y: q.y } }
  const pI = p(0.5), pD = p(0), mI = m(0.06), mD = m(0.56)
  return k(t, {
    ...CUATRO, sitio: { z: -0.85 + VG * t, y: 0.3 }, pelvis: { x: 0.008 * Math.sin(PI2 * x), y: 0.412, z: 0, inclina: 80 }, cabeza: [-22], pierna: undefined, brazo: undefined,
    piernaI: ang([80 + pI.h, -4, 0], 90 + pI.h + 6 * pI.y, -50), piernaD: ang([80 + pD.h, -4, 0], 90 + pD.h + 6 * pD.y, -50),
    brazoI: manoSuelo(0.075, 0.41 + mI.d, { y: 0.045 * mI.y, gira: -4, codo: [0.7, 0, -1] }), brazoD: bD(manoSuelo(0.075, 0.41 + mD.d, { y: 0.045 * mD.y, gira: -4, codo: [0.7, 0, -1] })),
  })
})

const trono = (I: number, D: number, inc: number): Postura => ({ ...enBanco(inc), tronco: [2], cabeza: [0], pierna: undefined, piernaI: I ? ang([90 + inc + 15 * I, 5, 0], 74, 0) : pisa(0.12, 0.1, { giro: 6 }), piernaD: D ? ang([90 + inc + 15 * D, 5, 0], 74, 0) : pisa(-0.12, 0.1, { giro: 6 }), brazo: abiertos })

const YB = 0.3
const pB0: Postura = { pierna: undefined, piernaI: pisa(0.08, -0.4, { y: YB, giro: 6 }), piernaD: pisa(-0.08, -0.4, { y: YB, giro: 6 }), flexion: 6, cabeza: [6], brazo: medios }
const cae2 = (fl: number, inc: number, b: number): Postura => ({ pierna: pisa(0.13, 0.16, { giro: 8 }), flexion: fl, pelvis: { inclina: inc }, tronco: [inc * 0.2], cabeza: [-inc * 0.9], brazo: { hombro: [b, 18, 0], codo: 14, prono: 90, mano: 'plana' } })
const bajaB: Cuadro[] = [
  k(0, pB0), k(0.5, pB0), k(0.85, { apoyo: 'libre', pelvis: { x: -0.03, y: 1.1, z: -0.32, inclina: 6 }, piernaD: pisa(-0.08, -0.4, { y: YB, giro: 6, talon: 26 }), piernaI: ang([40, 3, 0], 30, -14), cabeza: [8], brazo: medios }, true),
  k(1.05, { apoyo: 'libre', pelvis: { x: 0, y: 1.0, z: -0.02, inclina: 8 }, pierna: ang([24, 6, 2], 28, -14), cabeza: [4], brazo: { hombro: [30, 30, 0], codo: 16, prono: 90, mano: 'plana' } }, true),
  k(1.24, { ...cae2(24, 10, 40), pierna: pisa(0.13, 0.16, { giro: 8, talon: 16 }) }), k(1.46, cae2(72, 40, 72)), k(1.8, cae2(58, 32, 78)), k(2.9, cae2(56, 31, 78)), k(3.4, cae2(8, 2, 10)),
]

// ------------------------------------------------------------------ piedras y junco

const PZ: [number, number][] = [[0.2, -0.95], [-0.2, -0.45], [0.24, 0.05], [-0.18, 0.55], [0.2, 1.0]]
const TS = 1.15
const piedras: Cuadro[] = PZ.flatMap(([x, z], i): Cuadro[] => {
  const I = i % 2 === 0, sig = PZ[i + 1]
  const base = pisa(x, z, { giro: 6 }), una: Postura = { equilibrio: [x, z], apoyoEn: I ? 'I' : 'D', flexion: 20, pelvis: { inclina: 8 }, tronco: [4], cabeza: [2], brazo: abiertos }
  const quieto = (f: number): Postura => ({ ...una, piernaI: I ? base : ang([f, 4, 0], f + 14, -8), piernaD: I ? ang([f, 4, 0], f + 14, -8) : base })
  const r = [k(i * TS, quieto(46)), k(i * TS + 0.45, quieto(62))]
  if (sig) {
    const q = pisa(sig[0], sig[1], { giro: 6, alza: 0.1 }), b2 = { ...base, talon: 34 }
    r.push(k(i * TS + 0.85, { flexion: 26, equilibrio: [(x + sig[0]) / 2, (z + sig[1]) / 2 + 0.03], pelvis: { inclina: 10 }, tronco: [4], cabeza: [0], brazo: abiertos, piernaI: I ? b2 : q, piernaD: I ? q : b2 }))
  }
  return r
})

const junco = ciclo(4, 16, (x) => {
  const w = PI2 * x, s = Math.sin(w), c = Math.cos(w), f = c > 0 ? 10 : 6
  return { apoyo: 'libre', pelvis: { x: 0.1 * s, y: 0.823, z: 0.0 + 0.8 * Math.sin(f * c * RAD), inclina: f * c, ladea: 7.4 * s }, pierna: pisa(0.1, 0.09, { giro: 6 }), cabeza: [-f * c * 0.5, 0, 0], brazo: { hombro: [2, 14, 0], codo: 6, prono: 80, mano: 'plana' } } as Postura
})

export const EQUILIBRIO_ORIGINAL: Clip[] = [
  pareja('empuja-palmas', 3.3, { cuadros: enTodos(pA, -SM) }, { cuadros: enTodos(pB, SM, 180) }, [fase(0, 'Solo se tocan las palmas; los pies no se mueven', 'isometrica'), fase(1.5, 'Empuja o esquiva para desequilibrar', 'concentrica'), fase(2.2, 'Recupera el equilibrio y vuelve a empezar', 'transicion')], { camara: { azimut: 76, elevacion: 7 }, poses: [0.5, 1.8] }),
  solo('pica-palma', 'airam', 3.2, picaP, [fase(0, 'Mira la punta de arriba y mueve la mano bajo la pica', 'ciclica')], { utileria: [{ tipo: 'pica', de: [0, 0, 0], a: [0, LP, 0], color: 'rojo', mueve: claveP }], camara: { azimut: 34, elevacion: 3, zoom: 0.82, mira: [0, 1.05, 0.1] }, poses: [0.3, 1.9] }),
  solo('cono-cabeza', 'yaiza', reina.dur, reina.cuadros, [fase(0, 'Camina despacio con la mirada al frente', 'ciclica')], { cinta: reina.cinta, utileria: [{ tipo: 'cono', en: [0, 1.6, 0], alto: 0.2, color: 'naranja', mueve: [{ t: 0, p: [0, 0.135, 0], eje: [0, 1, 0], en: 'cabeza' }] }], camara: { azimut: 42, elevacion: 5 }, poses: [0, 0.56] }),
  solo('dibuja-numeros', 'airam', 7.2, alterno(numeros, 3.6), fasesAlternas([fase(0, 'Dibuja un ocho en el aire con la punta del pie', 'ciclica')], 3.6), { camara: { azimut: 40, elevacion: 8 }, poses: [0, 1.0] }),
  solo('gato-banco', 'yaiza', TG * 2, gatoB, [fase(0, 'Avanza mano y rodilla contrarias por el centro del banco', 'ciclica')], { corte: true, utileria: [{ tipo: 'banco', en: [0, 0, 0.0], giro: 90, largo: 2.7 }, { tipo: 'colchoneta', en: [0.72, 0.03, 0], largo: 2.0, ancho: 0.9 }, { tipo: 'colchoneta', en: [-0.72, 0.03, 0], largo: 2.0, ancho: 0.9 }], camara: { azimut: 50, elevacion: 13 }, poses: [0.6, 1.4] }),
  solo('media-luna', 'yaiza', 5.4, lunaC, [fase(0, 'Apoya la mano en el banco y pasa el peso a un pie', 'transicion'), fase(0.9, 'Abre la cadera y sube la pierna de arriba', 'concentrica'), fase(1.8, 'Mantén: crece de la mano al techo', 'isometrica'), fase(3.6, 'Baja con control', 'excentrica')], { utileria: [{ tipo: 'banco', en: [0.5, 0, 0.0], giro: 90, largo: 1.5 }], camara: { azimut: 16, elevacion: 8 }, poses: [0.8, 2.6] }),
  pareja('balanza-pareja', 5.2, { cuadros: balA }, { cuadros: balA.map((q) => k(q.t, espejo(q.p))) }, [fase(0, 'Pies juntos y manos cogidas: dejen caer el peso hacia fuera', 'excentrica'), fase(1.2, 'Busquen el punto en el que nadie tira de más', 'isometrica'), fase(2.3, 'Levanten a la vez la pierna de fuera', 'isometrica'), fase(3.9, 'Vuelvan juntos al centro', 'concentrica')], { camara: { azimut: 14, elevacion: 7 }, poses: [1.5, 2.8] }),
  solo('piedras-rio', 'airam', PZ.length * TS - 0.4, piedras, [fase(0, 'Zancada amplia, un pie en cada aro', 'excentrica'), fase(TS, 'Quieto un instante antes del siguiente paso', 'isometrica')], { corte: true, utileria: PZ.map(([x, z], i) => ({ tipo: 'aro' as const, en: [x, 0, z] as V3, diametro: 0.42, color: (['amarillo', 'rojo', 'verde', 'naranja', 'amarillo'] as const)[i] })), camara: { azimut: 36, elevacion: 15 }, poses: [1.5, 2.0] }),
  solo('junco', 'yaiza', 4, junco, [fase(0, 'Inclina el cuerpo entero en círculo, como un junco', 'ciclica')], { camara: { azimut: 48, elevacion: 6 }, poses: [0, 1, 2] }),
  solo('pie-balon', 'airam', 3.2, rodar, [fase(0, 'Haz rodar el balón en círculo bajo la planta', 'ciclica')], { utileria: [{ tipo: 'balon', radio: RB * 0.96, vida: [{ t: 0, en: 'pieI' }] }], camara: { azimut: 34, elevacion: 9 }, poses: [0, 1.6] }),
  solo('trono', 'yaiza', 6, [k(0, trono(0, 0, 2)), k(0.8, trono(1, 0, 0)), k(1.3, trono(1, 0, 0)), k(2.1, trono(1, 1, -7)), k(4.4, trono(1, 1, -7)), k(5.3, trono(0, 0, 2))], [fase(0, 'Crece desde la coronilla y sube un pie', 'concentrica'), fase(1.4, 'Sube también el otro', 'concentrica'), fase(2.1, 'Mantén solo con la pelvis apoyada', 'isometrica'), fase(4.5, 'Baja sin perder la altura', 'excentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.6 }], camara: { azimut: 44, elevacion: 8 }, poses: [1, 3] }),
  solo('caida-banco', 'airam', 3.9, bajaB, [fase(0, 'Da un paso al vacío, sin saltar hacia arriba', 'transicion'), fase(1.15, 'Cae con los dos pies y dobla cadera y rodillas', 'excentrica'), fase(1.8, 'Clavado: cuenta hasta tres', 'isometrica')], { corte: true, utileria: [{ tipo: 'banco', en: [0, 0, -0.44], largo: 1.7 }], camara: { azimut: 58, elevacion: 8 }, poses: [0.8, 1.05, 2.2] }),
]
