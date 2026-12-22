import type { Clip, Cuadro } from '../clip'
import type { Brazo, Postura } from '../postura'
import type { V3 } from '../mat'
import { DE_PIE, RB, alterno, ang, conBalon, espejo, fase, fasesAlternas, k, manoComba, pareja, pisa, solo, suelta } from './base'
import { type Bote, ESTILOS, type Trazado, aSaltos, enCinta, porRecorrido, ritmo, senda } from './marcha'

const E = ESTILOS
type Paso = Trazado['pasos'][number]

// ------------------------------------------------------------------ comba y saltos

const alterna = enCinta(E.comba, { ciclos: 1, extra: (x) => manoComba(2 * x + 0.14) })

const lado = aSaltos([{ t: 0, dura: 0.22, x: 0.17, z: 0, pies: '2', abre: 0.055 }, { t: 0.46, dura: 0.22, x: -0.17, z: 0, pies: '2', abre: 0.055 }], { dur: 0.92, recoge: 14 })

/** Aros en el suelo: un pie, dos pies, el otro pie… */
const DA = 0.52
const zAro = (i: number) => -1.0 + i * DA
const rayu: Bote[] = [
  { t: -0.02, dura: 0.42, x: 0, z: zAro(0) - DA, pies: '2', abre: 0.08 },
  ...(['I', '2', 'D', '2', 'I', '2'] as const).map((p, i): Bote => ({ t: 0.66 + i * 0.52, dura: p === '2' ? 0.27 : 0.29, x: p === 'I' ? 0.03 : p === 'D' ? -0.03 : 0, z: zAro(i), pies: p, abre: p === '2' ? 0.29 : 0 })),
]
const DR = 0.66 + 5 * 0.52 + 0.3
const rayuela = aSaltos(rayu, { dur: DR, abierto: true, recoge: 24 })
const aros = ([0, 2, 4].map((i) => ({ x: 0, i })).concat([1, 3, 5].flatMap((i) => [{ x: 0.29, i }, { x: -0.29, i }]))).map(({ x, i }) => ({ tipo: 'aro' as const, en: [x, 0, zAro(i) + 0.03] as V3, diametro: 0.5, color: (['amarillo', 'rojo', 'verde'] as const)[i % 3] }))

// ------------------------------------------------------------------ escalera de coordinación

const CP = 0.42, RT = 0.2, NP = 5
const zE = (i: number) => -0.85 + i * CP
const df: Paso[] = []
for (let i = -1; i <= NP; i++) {
  const t = (i + 0.3) * RT * 4, d = RT * 1.5
  const op = { talon0: 20, talon1: 30, giro: 4 }
  df.push({ t, lado: 'I', dura: d, x: 0.075, z: zE(i), ...op }, { t: t + RT, lado: 'D', dura: d, x: -0.075, z: zE(i), ...op })
  df.push({ t: t + 2 * RT, lado: 'I', dura: d, x: 0.33, z: zE(i) + 0.2, ...op }, { t: t + 3 * RT, lado: 'D', dura: d, x: -0.33, z: zE(i) + 0.2, ...op })
}
const DF = (NP - 0.05) * RT * 4
const dentroFuera = porRecorrido({ ...E.defensa, alto: 0.755, bote: 0.018, braceo: 26, codo: 84, inclina: 12 }, {
  dur: DF, en: (t) => ({ x: 0, z: zE(t / (RT * 4) - 0.3 - 0.42) + 0.06, rumbo: 0 }), pasos: df,
}, { abierto: true, huellas: 0.085, n: 34 })

const la: Paso[] = []
const xL = (i: number) => -0.84 + i * CP
for (let i = -1; i <= NP; i++) {
  const t = (i + 0.3) * RT * 4, d = RT * 1.5, op = { talon0: 20, talon1: 28 }
  la.push({ t, lado: 'I', dura: d, x: xL(i) + 0.075, z: 0.03, giro: 6, ...op }, { t: t + RT, lado: 'D', dura: d, x: xL(i) - 0.075, z: 0.03, giro: 4, ...op })
  la.push({ t: t + 2 * RT, lado: 'I', dura: d, x: xL(i) + 0.33, z: -0.33, giro: 6, ...op }, { t: t + 3 * RT, lado: 'D', dura: d, x: xL(i) + 0.13, z: -0.33, giro: 4, ...op })
}
const lateral = porRecorrido({ ...E.defensa, alto: 0.755, bote: 0.018, braceo: 20, codo: 84, inclina: 14 }, {
  dur: DF, en: (t) => { const u = t / (RT * 4) - 0.3; return { x: xL(u - 0.42) + 0.1, z: -0.17 + 0.1 * Math.cos(2 * Math.PI * (u - 0.36)), rumbo: 0 } }, pasos: la,
}, { abierto: true, huellas: 0.085, n: 34 })

/** Paso cruzado: la pierna de atrás pasa por delante y por detrás. */
const PC = 0.27, AC = 0.92
const car: Paso[] = []
for (let c = -1; c <= 2; c++) {
  const t = c * PC * 4 + 0.05, x = -0.8 + c * AC, d = PC * 1.18
  car.push({ t, lado: 'D', dura: d, x: x + 0.24, z: 0.19, giro: -34, talon0: 22, talon1: 34 }, { t: t + PC, lado: 'I', dura: d, x: x + 0.52, z: 0.02, giro: 14, talon0: 18, talon1: 30 })
  car.push({ t: t + 2 * PC, lado: 'D', dura: d, x: x + 0.7, z: -0.19, giro: 38, talon0: 26, talon1: 34 }, { t: t + 3 * PC, lado: 'I', dura: d, x: x + 0.98, z: 0.0, giro: 14, talon0: 18, talon1: 30 })
}
const DK = PC * 8
const cruzado = porRecorrido({ ...E.defensa, alto: 0.785, bote: 0.02, inclina: 10 }, {
  dur: DK, en: (t) => ({ x: -0.8 + (AC * (t - 0.05)) / (PC * 4) + 0.17, z: 0, rumbo: 0 }), pasos: car,
}, {
  abierto: true, huellas: 0.09, n: 32,
  extra: (t, p) => {
    const g = Math.cos((2 * Math.PI * (t - 0.05 - PC * 0.45)) / (PC * 4)) * 30
    const b: Brazo = { hombro: [16, 62, 0], codo: 34, prono: 88, mano: 'relajada' }
    return { ...p, pelvis: { ...p.pelvis, gira: g, ladea: 0 }, tronco: [4, 0, -g * 0.95], cabeza: [-8, 0, 0], brazoI: b, brazoD: b }
  },
})

// ------------------------------------------------------------------ balón

const bajoPalma = (en: V3, n: V3): V3 => {
  const l = Math.hypot(...n)
  return [en[0] + (n[0] / l) * RB, en[1] + (n[1] / l) * RB, en[2] + (n[2] / l) * RB]
}
const boteEn = (s: number, x: number, y: number, z: number): { b: Brazo; c: V3 } => {
  const n: V3 = [-s * 0.3, -1, 0.08]
  return { b: { en: [s * x, y, z], palma: n, dedos: [-s * 0.3, -0.12, 1], codoHacia: [s * 0.9, 0, -1], mano: 'balon' }, c: bajoPalma([s * x, y, z], n) }
}
const atl = (dx: number): Postura => ({ pierna: pisa(0.21, 0.0, { giro: 12 }), flexion: 46, pelvis: { inclina: 26, x: dx }, tronco: [10], cabeza: [-30] })
const TB = 1.1
const pI = boteEn(1, 0.27, 0.7, 0.32), aI = boteEn(1, 0.31, 0.79, 0.28), lI = boteEn(1, 0.24, 0.6, 0.34)
const rI = boteEn(1, 0.29, 0.68, 0.33)
const dr = (i: Brazo, d: Brazo, dx: number): Postura => ({ ...atl(dx), brazoI: i, brazoD: d })
const de = (b: Brazo): Brazo => espejo({ brazoI: b }).brazoD!
const boteC: Cuadro[] = [
  k(0, dr(pI.b, de(rI.b), 0.015)), k(0.06, dr(lI.b, de(rI.b), 0.01)), k(0.2, dr(boteEn(1, 0.24, 0.56, 0.34).b, de(rI.b), 0)), k(0.41, dr(rI.b, de(rI.b), -0.01)), k(0.48, dr(rI.b, de(aI.b), -0.015)),
]
const vidaCruce = [
  { t: 0, en: 'manoI' as const }, { t: 0.06, en: 'libre' as const, p: lI.c }, { t: 0.22, en: 'libre' as const, p: [0, RB, 0.42] as V3 }, { t: 0.41, en: 'manoD' as const },
  { t: 0.61, en: 'libre' as const, p: [-lI.c[0], lI.c[1], lI.c[2]] as V3 }, { t: 0.77, en: 'libre' as const, p: [0, RB, 0.42] as V3 }, { t: 0.96, en: 'manoI' as const },
]

const manoCorre = senda([[-0.12, 0.93], [0, 0.88], [0.1, 0.79], [0.2, 0.74], [0.38, 0.78], [0.5, 0.82], [0.6, 0.93], [0.72, 0.88]])
const botar = enCinta(E.suave, {
  ciclos: 1,
  extra: (x) => ({ brazoD: boteEn(-1, 0.27, manoCorre(x * 0.72), 0.3).b, cabeza: [-6, 0, 0] }),
})
const cR = (y: number) => boteEn(-1, 0.27, y, 0.3).c

const recibe = (p: Postura, y: number, z = 0.3): Postura => ({ ...p, ...conBalon(y, z, 0, RB) })
const cuerpoLanza = (fl: number, mira = -4): Postura => ({ pierna: pisa(0.13, 0.05, { giro: 8 }), flexion: fl, pelvis: { inclina: fl * 0.35 }, cabeza: [mira] })
const palmada = (s: number): Brazo => ({ en: [s * 0.018, 0.06, 0.3], rel: 'torax', palma: [-s, 0, 0], dedos: [0, 0.8, 0.6], codoHacia: [s, -0.7, 0], mano: 'plana' })
const DLZ = 2.4
const lanza: Cuadro[] = [
  k(0, recibe(cuerpoLanza(14, -8), -0.12, 0.26)), k(0.34, recibe(cuerpoLanza(34, -14), -0.24, 0.27)), k(0.6, recibe(cuerpoLanza(6, -26), 0.16, 0.3)),
  k(0.68, { ...cuerpoLanza(5, -30), brazoI: { en: [0.15, 0.3, 0.27], rel: 'torax', palma: [-0.7, 0.6, 0.2], dedos: [0, 0.8, 0.6], codoHacia: [0.8, -1, 0], mano: 'plana' }, brazoD: { en: [-0.15, 0.3, 0.27], rel: 'torax', palma: [0.7, 0.6, 0.2], dedos: [0, 0.8, 0.6], codoHacia: [-0.8, -1, 0], mano: 'plana' } }),
  k(0.94, { ...cuerpoLanza(10, -36), brazoI: palmada(1), brazoD: palmada(-1) }), k(1.0, { ...cuerpoLanza(10, -36), brazoI: palmada(1), brazoD: palmada(-1) }),
  k(1.24, recibe(cuerpoLanza(10, -26), 0.17, 0.32)), k(1.33, recibe(cuerpoLanza(12, -22), 0.12, 0.31)), k(1.62, recibe(cuerpoLanza(30, -12), -0.14, 0.27)), k(2.0, recibe(cuerpoLanza(14, -8), -0.12, 0.26)),
]

/** El balón da la vuelta a la cintura cambiando de mano por delante y por detrás. */
const TV = 2.0
const centroV = (w: number): V3 => [-0.29 * Math.sin(w), 0.1, 0.27 * Math.cos(w) - 0.01]
const manoV = (w: number): Brazo => {
  w = ((w % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  if (w <= Math.PI + 1e-6) {
    // lleva el balón por su lado, con la mano por fuera
    const c = centroV(w), a = w / Math.PI
    const n: V3 = a < 0.5 ? [1, 0, -0.35 * Math.sin(2 * w)] : [1, 0, 0.35 * Math.abs(Math.sin(2 * w))]
    const l = Math.hypot(...n)
    const ded: V3 = a < 0.5 ? [0.1, -0.45 - 0.4 * a, 1 - 1.3 * a] : [0.35, -0.85 + 0.2 * a, 0.35 - 0.9 * a]
    return { en: [c[0] - (n[0] / l) * RB, c[1], c[2] - (n[2] / l) * RB], rel: 'pelvis', palma: n, dedos: ded, codoHacia: [-1, -0.1, a < 0.5 ? -0.6 : -0.9], mano: 'balon' }
  }
  const a = (w - Math.PI) / Math.PI // vuelve de atrás hacia delante
  const u = Math.sin(Math.PI * a)
  return { en: [-RB - 0.2 * u, 0.1 - 0.02 * u, -0.28 + 0.54 * (a * a * (3 - 2 * a))], rel: 'pelvis', palma: [1, 0, 0.1], dedos: [0.2, -0.7, a < 0.5 ? -0.2 + a : 0.3 + 0.7 * a], codoHacia: [-1, -0.1, -0.7], mano: 'relajada' }
}
const cintura: Cuadro[] = Array.from({ length: 12 }, (_, i) => {
  const w = (i / 12) * 2 * Math.PI
  return k((i / 12) * TV, { pierna: pisa(0.15, 0.04, { giro: 9 }), flexion: 16, pelvis: { inclina: 6, x: 0.012 * Math.sin(w) }, tronco: [2, 0, -5 * Math.sin(w)], cabeza: [-6, 0, 4 * Math.sin(w)], brazoD: manoV(w), brazoI: espejo({ brazoD: manoV(2 * Math.PI - w) }).brazoI })
})

// ------------------------------------------------------------------ sin material

const toca = (alto: number): Postura => ({
  piernaD: pisa(-0.075, 0.05, { giro: 6, talon: 6 }), piernaI: ang([22 + 72 * alto, -8 * alto, 0], 30 + 66 * alto, 4), flexion: 6, apoyoEn: 'D',
  pelvis: { x: 0.012, inclina: 3, gira: 10 * alto }, tronco: [8 * alto, 0, 20 * alto], cabeza: [-4, 0, -10 * alto],
  brazoD: { en: [-0.02 + 0.06 * alto, 0.9 + 0.02 * alto, 0.3 + 0.03 * alto], palma: [0.1, -1, -0.1], dedos: [0.75, -0.1, 0.65], codoHacia: [-1, -0.4, 0], mano: 'plana' }, brazoI: { hombro: [-26 * alto, 14, 0], codo: 52, prono: 80 },
})
const cruza: Cuadro[] = [k(0, toca(1)), k(0.07, toca(1)), k(0.28, { ...DE_PIE, piernaI: pisa(0.075, 0.05, { giro: 6, talon: 14 }), piernaD: pisa(-0.075, 0.05, { giro: 6, talon: 14 }), flexion: 8, brazo: { hombro: [14, 14, 0], codo: 54, prono: 82 } })]

// ------------------------------------------------------------------ parejas

const TP = 3.4, SEP = 0.92
const xP = (t: number) => 0.55 * Math.cos((2 * Math.PI * t) / TP)
/** Extensión de los brazos según el momento del pase (tau = 0 al soltar). */
const brazosPase = (tau: number): Partial<Postura> => {
  tau = ((tau % 1.7) + 1.7) % 1.7
  if (tau < 0.16) return suelta({}, 0.44)
  if (tau < 1.2) return { brazoI: { en: [0.14, -0.02, 0.35], rel: 'torax', palma: [-0.8, 0, 0.6], dedos: [0.1, 0.75, 0.65], codoHacia: [0.8, -1, 0], mano: 'balon' }, brazoD: { en: [-0.14, -0.02, 0.35], rel: 'torax', palma: [0.8, 0, 0.6], dedos: [-0.1, 0.75, 0.65], codoHacia: [-0.8, -1, 0], mano: 'balon' } }
  const z = senda([[1.2, 0.35], [1.4, 0.21], [1.52, 0.21], [1.68, 0.4], [1.7, 0.42]])(tau)
  return conBalon(-0.03, z, 0, RB)
}
const mueve = (sentido: 1 | -1, tau0: number) => porRecorrido({ ...E.defensa, alto: 0.755, inclina: 14 }, {
  dur: TP, en: (t) => ({ x: xP(t), z: -SEP * sentido, rumbo: sentido === 1 ? 0 : 180 }), pasos: ritmo(TP, 14, 0.98, sentido === 1 ? 'I' : 'D'),
}, { huellas: 0.045, n: 34, extra: (t, p) => ({ ...p, cabeza: [-10, 0, 0], ...brazosPase(t - tau0) }) })
const pase = (t0: number, s: 1 | -1, en: 'manos' | 'manos2') => [{ t: t0, en: 'libre' as const, p: [xP(t0), 1.1, -SEP * s + 0.5 * s] as V3 }, { t: t0 + 0.37, en }]

export const COORDINACION: Clip[] = [
  solo('comba-alterna', 'airam', alterna.dur, alterna.cuadros, [fase(0, 'Un paso de carrera por cada vuelta de cuerda', 'ciclica')], { utileria: [{ tipo: 'comba', vueltas: 2, fase: 0.14 }], camara: { azimut: 44, elevacion: 5 }, poses: [0, 0.34] }),
  solo('saltos-laterales-linea', 'yaiza', 0.92, lado, [fase(0, 'Salta la línea con los pies juntos y cae de metatarsos', 'ciclica')], { utileria: [{ tipo: 'linea', de: [0, 0, -0.5], a: [0, 0, 0.62], color: 'blanco', ancho: 0.05 }], camara: { azimut: 16, elevacion: 10 }, poses: [0.1, 0.34] }),
  solo('rayuela-aros', 'yaiza', DR, rayuela, [fase(0, 'Prepara el salto', 'excentrica'), fase(0.4, 'Un pie, dos pies, el otro pie: cae suave en cada aro', 'ciclica')], { corte: true, utileria: aros, camara: { azimut: 40, elevacion: 15, sigue: true }, poses: [0.8, 1.3, 1.85] }),
  solo('escalera-dentro-fuera', 'airam', DF, dentroFuera, [fase(0, 'Dentro, dentro, fuera, fuera', 'ciclica')], { corte: true, utileria: [{ tipo: 'escalera', en: [0, 0, zE(0) - CP / 2], peldanos: NP, paso: CP }], camara: { azimut: 34, elevacion: 15 }, poses: [0.9, 1.4] }),
  solo('escalera-lateral', 'yaiza', DF, lateral, [fase(0, 'De lado: entra con los dos pies y sal con los dos', 'ciclica')], { corte: true, utileria: [{ tipo: 'escalera', en: [xL(0) - CP / 2, 0, 0.03], giro: 90, peldanos: NP, paso: CP }], camara: { azimut: 18, elevacion: 16 }, poses: [0.9, 1.4] }),
  solo('paso-cruzado', 'airam', DK, cruzado, [fase(0, 'La pierna de atrás cruza por delante y, después, por detrás', 'ciclica')], { corte: true, camara: { azimut: 10, elevacion: 8 }, poses: [0.15, 0.7] }),
  solo('toques-cruzados', 'yaiza', 1.0, alterno(cruza, 0.5), fasesAlternas([fase(0, 'Mano a la rodilla contraria', 'concentrica'), fase(0.2, 'Apoya y cambia', 'excentrica')], 0.5), { camara: { azimut: 32, elevacion: 5 }, poses: [0.03, 0.53] }),
  solo('bote-alterno', 'airam', TB, alterno(boteC, TB / 2), [fase(0, 'Bota cruzando el balón de una mano a otra, sin mirarlo', 'ciclica')], { utileria: [{ tipo: 'balon', radio: RB, vida: vidaCruce }], camara: { azimut: 30, elevacion: 6 }, poses: [0.02, 0.5] }),
  solo('bote-carrera', 'yaiza', botar.dur, botar.cuadros, [fase(0, 'Empuja el balón con los dedos, delante y a un lado', 'ciclica')], {
    cinta: botar.cinta, utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD' }, { t: 0.1, en: 'libre', p: cR(manoCorre(0.1)) }, { t: 0.28, en: 'libre', p: [cR(0.8)[0], RB, 0.36] }, { t: 0.5, en: 'manoD' }] }], camara: { azimut: 310, elevacion: 7 }, poses: [0.05, 0.4],
  }),
  solo('lanza-palmada', 'yaiza', DLZ, lanza, [fase(0, 'Flexiona y prepara', 'excentrica'), fase(0.34, 'Lanza el balón hacia arriba', 'concentrica'), fase(0.68, 'Una palmada mientras vuela', 'transicion'), fase(1.24, 'Recoge amortiguando', 'excentrica')], {
    utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.62, en: 'libre', p: [0, 1.36, 0.36] }, { t: 1.33, en: 'manos' }] }], camara: { azimut: 52, elevacion: 3, mira: [0, 1.12, 0.1], zoom: 0.74 }, poses: [0.6, 0.97, 1.33],
  }),
  solo('balon-cintura', 'airam', TV, cintura, [fase(0, 'Pasa el balón alrededor de la cintura cambiando de mano', 'ciclica')], {
    utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.1, en: 'manoD' }, { t: 0.92, en: 'manos' }, { t: 1.08, en: 'manoI' }, { t: 1.9, en: 'manos' }] }], camara: { azimut: 34, elevacion: 8 }, poses: [0, 0.5, 1.5],
  }),
  pareja('pases-movimiento', TP, { cuadros: mueve(1, 0.25) }, { cuadros: mueve(-1, 1.1) }, [fase(0, 'Desplácense de lado a la vez y pasen al pecho de la otra persona', 'ciclica')], {
    utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, ...pase(0.25, 1, 'manos2'), ...pase(1.1, -1, 'manos'), ...pase(1.95, 1, 'manos2'), ...pase(2.8, -1, 'manos')] }], camara: { azimut: 66, elevacion: 9 }, poses: [0.2, 0.45],
  }),
]
