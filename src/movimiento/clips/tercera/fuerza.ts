import type { Clip, Cuadro } from '../../clip'
import type { V3 } from '../../mat'
import type { Brazo, Postura } from '../../postura'
import { BRAZOS, COLGANDO, RM, alterno, ang, ciclo, conBalon, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo, tabla, zHombro } from '../base'
import { ESTILOS, type Estilo, enCinta } from '../marcha'
import { bD, colcha, dos, enTodos, mano, mezcla } from '../originales/comun'

const MED = (vida: Extract<NonNullable<Clip['utileria']>[number], { tipo: 'balon' }>['vida']) => ({ tipo: 'balon' as const, radio: RM, medicinal: true, vida })

// ------------------------------------------------------------------ planchas

const ZC = zHombro(0.298), ZA = zHombro(0.488)
const codoB: Brazo = { codoEn: [0.17, 0.038, ZC], antebrazo: [-0.16, 0.05, 1], palma: [-1, 0, 0], mano: 'puno' }
const sierra = (d: number): Postura => { const p = tabla(0.298, { talon: 78 + 16 * d }); return { ...p, pelvis: { ...p.pelvis, z: p.pelvis!.z! + 0.034 * d, y: p.pelvis!.y! + 0.004 }, brazo: codoB, cabeza: [-10] } }

const SP = 0.17
/** x de manos y pies (izquierda, derecha) y del cuerpo. */
const late = (hi: number, hd: number, pi: number, pd: number, x: number, o: { hi?: number; hd?: number; pi?: number; pd?: number } = {}): Postura => {
  const p = tabla(0.488)
  return { ...p, pierna: undefined, brazo: undefined, pelvis: { ...p.pelvis, x }, cabeza: [-10], piernaI: pisa(pi + 0.1, -1, { giro: 0, talon: 80, y: o.pi ?? 0 }), piernaD: pisa(pd - 0.1, -1, { giro: 0, talon: 80, y: o.pd ?? 0 }), brazoI: manoSuelo(hi + 0.2, ZA, { gira: 4, codo: [0.6, 0, -1], y: o.hi ?? 0 }), brazoD: bD(manoSuelo(-(hd - 0.2), ZA, { gira: 4, codo: [0.6, 0, -1], y: o.hd ?? 0 })) }
}
const lateral: Cuadro[] = ((): Cuadro[] => {
  const s = SP, e = 0.045, c: Cuadro[] = [k(0, late(-s, -s, -s, -s, -s))]
  for (let i = 0; i < 2; i++) {
    const a = -s + i * s, b = a + s, t = i * 1.1
    c.push(k(t + 0.22, late((a + b) / 2, a, (a + b) / 2, a, a + 0.04, { hi: e, pi: e })), k(t + 0.44, late(b, a, b, a, (a + b) / 2)), k(t + 0.66, late(b, (a + b) / 2, b, (a + b) / 2, b - 0.04, { hd: e, pd: e })), k(t + 0.9, late(b, b, b, b, b)))
  }
  const n = c.length
  for (let i = 1; i < n; i++) { const q = c[n - 1 - i]; c.push(k(2.2 + (c[n - 1].t - q.t), q.p)) }
  return c.slice(0, -1)
})()

const MANO = (l: 1 | -1, y = 0): Brazo => { const b = manoSuelo(0.2, ZA + 0.02, { gira: 4, codo: [0.6, 0, -1], y }); return l > 0 ? b : bD(b) }
const CODO = (l: 1 | -1): Brazo => (l > 0 ? codoB : bD(codoB))
const entre = (alto: number, ladea: number, I: Brazo, D: Brazo): Postura => { const p = tabla(alto, { abre: 0.19 }); return { ...p, pelvis: { ...p.pelvis, ladea }, brazo: undefined, brazoI: I, brazoD: D, cabeza: [-10] } }
const comando: Cuadro[] = [
  k(0, entre(0.488, 0, MANO(1), MANO(-1))), k(0.3, entre(0.47, 2, MANO(1), MANO(-1))), k(0.7, entre(0.385, -5, MANO(1), CODO(-1))), k(0.85, entre(0.38, -5, MANO(1), CODO(-1))), k(1.25, entre(0.298, 0, CODO(1), CODO(-1))), k(1.6, entre(0.298, 0, CODO(1), CODO(-1))),
  k(1.72, entre(0.325, 3, CODO(1), MANO(-1, 0.09))), k(2.0, entre(0.385, 5, CODO(1), MANO(-1))), k(2.15, entre(0.39, 5, CODO(1), MANO(-1))), k(2.32, entre(0.42, 3, MANO(1, 0.09), MANO(-1))), k(2.6, entre(0.488, 0, MANO(1), MANO(-1))),
]

const flota = (t: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.412, 0.468, t), z: mezcla(-0.02, -0.015, t), inclina: 90 }, tronco: [2], cabeza: [-14], pierna: pisa(0.13, -0.31, { giro: 2, talon: 66 }), brazo: manoSuelo(0.17, 0.38, { gira: 4, codo: [0.6, 0, -1] }) })

const nada = ciclo(0.9, 12, (x) => {
  const s = Math.sin(2 * Math.PI * x)
  const b = (q: number): Brazo => ({ hombro: [172 + 9 * q, 12, 0], codo: 6, prono: 88, mano: 'plana' })
  return { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: 90 }, columna: [-4, -10, -9], tronco: undefined, cabeza: [-4], piernaI: ang([-11 - 7 * s, 4, 0], 4, -44), piernaD: ang([-11 + 7 * s, 4, 0], 4, -44), brazoI: b(-s), brazoD: b(s) } as Postura
})

// ------------------------------------------------------------------ trineo

const tiraE: Estilo = { ...ESTILOS.marcha, paso: 0.52, apoyo: 0.6, delante: 0.02, detras: -0.36, alto: 0.72, bote: 0.008, talon0: 18, talon1: 46, inclina: 40, giroTronco: 2 }
const cedeE: Estilo = { ...ESTILOS.marcha, paso: 0.52, apoyo: 0.6, delante: -0.14, detras: 0.24, alto: 0.755, bote: 0.006, talon0: 28, talon1: 4, inclina: 20, giroTronco: 2, cadera: [[0, 24], [0.4, 30], [0.7, 8], [1, -4]], rodilla: [[0, 24], [0.4, 62], [0.7, 50], [1, 26]], tobillo: [[0, 2], [0.5, -2], [1, -14]] }
const empuja = enCinta(tiraE, { extra: () => ({ cabeza: [-26, 0, 0], tronco: [10, 0, 0], ...dos(mano([0.15, 1.12, 0.66], [0, 0.1, 1], [0.1, 1, 0], [0.7, -1, 0])), brazo: undefined }) })
const cede = enCinta(cedeE, { extra: () => ({ cabeza: [-10, 0, 0], tronco: [6, 0, 0], ...dos(BRAZOS.caderas), brazo: undefined }) })

// ------------------------------------------------------------------ tronco y piernas

const box = (g: number, l: 0 | 1 | -1): Postura => {
  const gu = (s: 1 | -1): Brazo => mano([s * 0.07, 0.1, 0.2], [-s, 0, -0.2], [0, 0.9, 0.4], [s * 0.7, -1, 0], 'torax', 'puno'), pu = (s: 1 | -1): Brazo => ({ hombro: [84, s * -6, 0], codo: 6, prono: 92, mano: 'puno' })
  return { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -32, gira: g * 0.12 }, tronco: [10, 0, g], cabeza: [10, 0, -g * 0.8], pierna: ang([86, 3, 0], 84, 2), brazoI: l === 1 ? pu(1) : gu(1), brazoD: l === -1 ? pu(-1) : gu(-1) }
}
const boxeo: Cuadro[] = [k(0, box(0, 0)), k(0.18, box(-28, 1)), k(0.24, box(-28, 1)), k(0.42, box(0, 0)), k(0.6, box(28, -1)), k(0.66, box(28, -1))]

const enMuslo = (x: number, y: number, z: number): Brazo => mano([x, y, z], [-0.1, -1, -0.15], [-0.45, -0.1, 1], [1, 0.3, -0.4])
const SX = 0.35
const sumo0: Postura = { apoyo: 'libre', pierna: pisa(SX, 0.05, { giro: 42, rodilla: [0.9, 0, 0.8] }), pelvis: { x: 0, y: 0.5, z: -0.06, inclina: 18 }, tronco: [4], cabeza: [-16], ...dos(enMuslo(0.28, 0.56, 0.2)) }
const sumo1: Postura = {
  apoyo: 'libre', piernaD: pisa(-SX, 0.05, { giro: 42, rodilla: [-0.9, 0, 0.8] }), piernaI: ang([24, 62, 30], 24, 0), pelvis: { x: -0.27, y: 0.73, z: -0.03, inclina: 12, ladea: -16 }, tronco: [4, -14, 0], cabeza: [-10, 14, 0],
  brazoD: mano([-0.31, 0.57, 0.17], [0.1, -1, -0.15], [0.45, -0.1, 1], [-1, 0.3, -0.4]), brazoI: { hombro: [16, 44, 0], codo: 40, prono: 90, mano: 'plana' },
}
const sumoM: Postura = { ...sumo0, pelvis: { x: -0.17, y: 0.59, z: -0.05, inclina: 16, ladea: -5 }, pierna: undefined, piernaD: pisa(-SX, 0.05, { giro: 42, rodilla: [-0.9, 0, 0.8] }), piernaI: pisa(SX, 0.05, { giro: 42, talon: 34, rodilla: [0.9, 0, 0.8] }) }

const rev = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: mezcla(0, 0.05, t), y: mezcla(0.818, 0.57, t), z: mezcla(0, -0.13, t), inclina: mezcla(0, 20, t) }, tronco: [3 * t], cabeza: [-12 * t], piernaI: pisa(0.09, 0.05, { giro: 8 }), piernaD: pisa(mezcla(-0.09, 0.24, t), mezcla(0.05, -0.42, t), { giro: mezcla(6, -4, t), talon: mezcla(0, 52, t), alza: 0.05 }),
  brazo: { hombro: [mezcla(4, 20, t), mezcla(10, 62, t), 0], codo: 20, prono: 90, mano: 'plana' },
})

const fondo = (t: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.405, 0.265, t), z: mezcla(-0.17, -0.15, t), inclina: 2 }, tronco: [2], cabeza: [-2], pierna: pisa(0.11, 0.42, { giro: 5 }), ...dos(mano([0.19, 0.318, -0.325], [0, -1, 0], [0.75, -0.15, 0.6], [0.15, 0.1, -1])) })

const plie = (t: number, tal = 42): Postura => ({ apoyo: 'libre', pierna: pisa(0.24, 0.03, { giro: 42, talon: tal, rodilla: [0.9, 0, 0.8] }), pelvis: { x: 0, y: mezcla(0.855, 0.62, t) - (42 - tal) * 0.0021, z: mezcla(0.03, 0.0, t), inclina: 3 }, cabeza: [-2], ...dos(mano([0.07, -0.04, 0.34], [0, 0, -1], [-1, 0, 0.05], [1, -0.1, 0.3], 'torax')) })

const bulg = (t: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y: mezcla(0.79, 0.54, t), z: mezcla(0.1, 0.03, t), inclina: mezcla(12, 20, t) }, tronco: [3], cabeza: [-8 * t], piernaI: pisa(0.08, 0.24, { giro: 4 }), piernaD: pisa(-0.08, -0.5, { giro: 2, y: 0.3, talon: mezcla(74, 78, t) }), brazo: BRAZOS.caderas,
})

// ------------------------------------------------------------------ lanzamiento, arrastre y carga

const pie0 = { piernaI: pisa(0.13, 0.26, { giro: -8 }), piernaD: pisa(-0.15, -0.2, { giro: 50 }) }
const cuello: Brazo = mano([-0.19, 0.16, 0.1], [0.25, 0.75, 0.6], [0.5, 0.6, -0.6], [-1, -0.7, 0.1], 'torax', 'balon')
const peso: Cuadro[] = [
  k(0, { ...pie0, flexion: 12, cabeza: [-4], brazoD: cuello, brazoI: { hombro: [64, 20, 0], codo: 16, prono: 90, mano: 'plana' } }),
  k(0.7, { apoyo: 'libre', ...pie0, pelvis: { x: -0.05, y: 0.68, z: -0.1, gira: -34, inclina: 10 }, tronco: [8, -8, -26], cabeza: [-8, 0, 40], brazoD: cuello, brazoI: { hombro: [84, 6, 0], codo: 10, prono: 90, mano: 'plana' } }),
  k(0.98, { apoyo: 'libre', piernaI: pisa(0.13, 0.26, { giro: -8 }), piernaD: pisa(-0.13, -0.18, { giro: 14, talon: 40 }), pelvis: { x: 0, y: 0.8, z: 0.12, gira: 6, inclina: 4 }, tronco: [0, 2, 14], cabeza: [-16], brazoD: mano([-0.17, 1.42, 0.38], [0.1, 0.6, 0.8], [0.2, 0.8, -0.5], [-0.8, -1, 0], 'mundo', 'balon'), brazoI: { hombro: [30, 34, 0], codo: 70, prono: 90, mano: 'relajada' } }),
  k(1.1, { apoyo: 'libre', piernaI: pisa(0.13, 0.26, { giro: -8 }), piernaD: pisa(-0.13, -0.18, { giro: 8, talon: 54 }), pelvis: { x: 0.02, y: 0.815, z: 0.17, gira: 16, inclina: 6 }, tronco: [2, 2, 20], cabeza: [-18], brazoD: { hombro: [132, 4, 0], codo: 8, prono: 120, mano: 'plana' }, brazoI: { hombro: [0, 30, 0], codo: 70, prono: 90, mano: 'relajada' } }),
  k(1.55, { ...pie0, flexion: 22, piernaD: pisa(-0.13, -0.18, { giro: 14, talon: 24 }), pelvis: { inclina: 12 }, cabeza: [-10], brazoD: { hombro: [60, 10, 0], codo: 20, prono: 110 }, brazoI: { hombro: [10, 24, 0], codo: 40, prono: 90 } }),
  k(2.4, { ...pie0, piernaD: pisa(-0.13, -0.18, { giro: 14 }), flexion: 12, cabeza: [-4], brazo: COLGANDO }),
]

const YB = 0.3
const tumba = (z: number, zm: number, y = 0): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: YB + 0.112, z, inclina: 89 }, columna: [-3, -5, -5], cabeza: [-20], pierna: ang([-2, 2, 0], 3, -50), ...dos(mano([0.155, YB - 0.005 + y, zm], [-1, -0.25, 0], [-0.1, -0.2, 1], [1, 0.5, -0.5], 'mundo', 'agarre')) })
const arrastre: Cuadro[] = [0, 1, 2].flatMap((i) => { const z = -0.65 + i * 0.42, t = i * 1.3; return [k(t, tumba(z, z + 0.8)), k(t + 0.7, tumba(z + 0.42, z + 0.8)), k(t + 0.82, tumba(z + 0.42, z + 0.78)), k(t + 1.02, tumba(z + 0.42, z + 0.98, 0.07))] })
arrastre.push(k(3.9, tumba(-0.65 + 1.26, -0.65 + 1.26 + 0.8)), k(4.4, tumba(-0.65 + 1.26, -0.65 + 1.26 + 0.8)))

const agarraB = (y: number, z: number, d: V3 = [0, -0.6, 0.8]): Pick<Postura, 'brazoI' | 'brazoD'> => dos(mano([RM, y, z], [-1, 0, 0], d, [0.6, 0, -1], 'mundo', 'balon'))
const ZM = 0.98
const mud: Cuadro[] = [
  k(0, { pierna: pisa(0.17, 0.05, { giro: 12 }), flexion: 6, cabeza: [12], brazo: COLGANDO }),
  k(0.8, { apoyo: 'libre', pierna: pisa(0.17, 0.05, { giro: 12 }), pelvis: { x: 0, y: 0.42, z: -0.22, inclina: 46 }, tronco: [8], cabeza: [-22], ...agarraB(RM + 0.02, 0.3) }), k(1.0, { apoyo: 'libre', pierna: pisa(0.17, 0.05, { giro: 12 }), pelvis: { x: 0, y: 0.42, z: -0.22, inclina: 46 }, tronco: [8], cabeza: [-22], ...agarraB(RM + 0.02, 0.3) }),
  k(1.75, { pierna: pisa(0.17, 0.05, { giro: 12 }), flexion: 6, cabeza: [-2], ...conBalon(-0.12, 0.21) }),
  k(2.2, { piernaI: pisa(0.14, 0.46, { giro: 8, alza: 0.07 }), piernaD: pisa(-0.15, 0.05, { giro: 10, talon: 26 }), flexion: 16, cabeza: [0], ...conBalon(-0.12, 0.21) }), k(2.65, { piernaI: pisa(0.14, 0.46, { giro: 8 }), piernaD: pisa(-0.14, 0.46, { giro: 8, alza: 0.07 }), flexion: 8, cabeza: [4], ...conBalon(-0.12, 0.21) }),
  k(3.35, { apoyo: 'libre', pierna: pisa(0.14, 0.46, { giro: 8 }), pelvis: { x: 0, y: 0.62, z: 0.22, inclina: 42 }, tronco: [8], cabeza: [-16], ...agarraB(YB + RM + 0.01, ZM - 0.06) }), k(3.6, { apoyo: 'libre', pierna: pisa(0.14, 0.46, { giro: 8 }), pelvis: { x: 0, y: 0.62, z: 0.22, inclina: 42 }, tronco: [8], cabeza: [-16], ...agarraB(YB + RM + 0.01, ZM - 0.06) }),
  k(4.4, { pierna: pisa(0.14, 0.46, { giro: 8 }), flexion: 5, cabeza: [8], brazo: COLGANDO }), k(4.8, { pierna: pisa(0.14, 0.46, { giro: 8 }), flexion: 5, cabeza: [8], brazo: COLGANDO }),
]

export const FUERZA_TERCERA: Clip[] = [
  solo('plancha-sierra', 'airam', 2, [k(0, sierra(-1)), k(1, sierra(1))], [fase(0, 'Empuja con los pies: el cuerpo avanza en bloque', 'concentrica'), fase(1, 'Vuelve atrás sin hundir la cadera', 'excentrica')], { utileria: [colcha(-0.35, 2)], camara: { azimut: 74, elevacion: 9 }, poses: [0, 1] }),
  solo('plancha-lateral-camina', 'yaiza', 4.4, lateral, [fase(0, 'Mano y pie del mismo lado abren; los otros siguen', 'isometrica'), fase(2.2, 'Vuelve hacia el otro lado', 'isometrica')], { camara: { azimut: 30, elevacion: 15 }, poses: [0, 0.44] }),
  solo('codos-manos', 'airam', 6, alterno(comando, 3), fasesAlternas([fase(0, 'Baja un codo y después el otro', 'excentrica'), fase(1.25, 'Plancha de antebrazos', 'isometrica'), fase(1.6, 'Sube una mano y después la otra', 'concentrica')], 3), { utileria: [colcha(-0.35, 2)], camara: { azimut: 56, elevacion: 11 }, poses: [0, 0.8, 1.4] }),
  solo('mesa-flotante', 'yaiza', 4.6, [k(0, flota(0)), k(0.7, flota(1)), k(3.2, flota(1)), k(3.9, flota(0))], [fase(0, 'Despega las rodillas solo un palmo de mano', 'concentrica'), fase(0.7, 'Quieto: podrías llevar un vaso en la espalda', 'isometrica'), fase(3.2, 'Baja las rodillas sin ruido', 'excentrica')], { respira: 1.5, utileria: [colcha(0.05, 1.5)], camara: { azimut: 66, elevacion: 10 }, poses: [0, 1.8] }),
  solo('nadador', 'airam', 0.9, nada, [fase(0, 'Brazo y pierna contrarios aletean cerca del suelo', 'ciclica')], { suelo: true, utileria: [colcha(0, 2.1)], camara: { azimut: 64, elevacion: 13 }, poses: [0.22, 0.67] }),
  pareja('trineo-pareja', empuja.dur, { cuadros: enTodos(empuja.cuadros, -0.44) }, { cuadros: enTodos(cede.cuadros, 0.42, 180) }, [fase(0, 'Una persona empuja; la otra cede paso a paso', 'concentrica')], { cinta: empuja.cinta, camara: { azimut: 76, elevacion: 7 }, poses: [0, 0.52] }),
  solo('boxeo-sentado', 'yaiza', 0.84, boxeo, [fase(0, 'Golpes cortos girando desde la cintura', 'ciclica')], { suelo: true, utileria: [colcha(0.05, 1.6)], camara: { azimut: 52, elevacion: 10 }, poses: [0.2, 0.62] }),
  solo('sumo', 'airam', 7, alterno([k(0, sumo0), k(0.6, sumoM), k(1.4, sumo1), k(1.9, sumo1), k(2.7, sumoM), k(3.1, sumo0)], 3.5), fasesAlternas([fase(0, 'Pasa el peso a una pierna', 'transicion'), fase(0.7, 'Sube la otra a un lado, despacio', 'concentrica'), fase(1.9, 'Bájala frenando y siéntate en el aire', 'excentrica')], 3.5), { camara: { azimut: 18, elevacion: 8 }, poses: [0, 1.6] }),
  solo('reverencia', 'yaiza', 4.8, alterno([k(0, rev(0)), k(0.95, rev(1)), k(1.25, rev(1)), k(2.0, rev(0))], 2.4), fasesAlternas([fase(0, 'Cruza un pie por detrás y baja', 'excentrica'), fase(1.25, 'Empuja con el pie de delante y vuelve', 'concentrica')], 2.4), { camara: { azimut: 32, elevacion: 8 }, poses: [0, 1.1] }),
  solo('fondos-banco', 'airam', 3, [k(0, fondo(0)), k(1.1, fondo(1)), k(1.3, fondo(1)), k(2.3, fondo(0))], [fase(0, 'Dobla los codos hacia atrás y baja', 'excentrica'), fase(1.25, 'Empuja el banco hasta estirar los brazos', 'concentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.42], largo: 1.8 }], camara: { azimut: 64, elevacion: 9 }, poses: [0, 1.2] }),
  solo('plie-puntillas', 'yaiza', 4.4, [k(0, plie(0, 0)), k(0.5, plie(0)), k(1.9, plie(1)), k(2.2, plie(1)), k(3.4, plie(0)), k(3.9, plie(0, 0))], [fase(0, 'Sube a las puntas', 'concentrica'), fase(0.55, 'Baja en vertical sin apoyar los talones', 'excentrica'), fase(2.1, 'Sube y solo entonces apoya', 'concentrica')], { camara: { azimut: 26, elevacion: 7 }, poses: [0.5, 2.05] }),
  solo('zancada-elevada', 'airam', 3.4, [k(0, bulg(0)), k(1.3, bulg(1)), k(1.55, bulg(1)), k(2.6, bulg(0))], [fase(0, 'Baja en vertical con el peso delante', 'excentrica'), fase(1.5, 'Empuja el suelo con todo el pie', 'concentrica')], { utileria: [{ tipo: 'banco', en: [0, 0, -0.54], largo: 1.6 }], camara: { azimut: 70, elevacion: 8 }, poses: [0, 1.4] }),
  solo('lanza-peso', 'yaiza', 2.4, peso, [fase(0, 'Balón pegado al cuello y codo alto', 'isometrica'), fase(0.4, 'Flexiona y gira: carga la pierna de atrás', 'excentrica'), fase(0.75, 'Empuja desde el pie hasta la mano', 'concentrica'), fase(1.15, 'Frena con la pierna de delante', 'excentrica')], { corte: true, utileria: [MED([{ t: 0, en: 'manoD' }, { t: 0.99, en: 'libre', p: [-0.15, 1.52, 0.5] }, { t: 1.95, en: 'suelo', p: [-0.05, RM, 2.3] }, { t: 2.4, en: 'suelo', p: [-0.05, RM, 2.6] }])], camara: { azimut: 76, elevacion: 7 }, poses: [0.1, 0.7, 1.05] }),
  solo('arrastre-banco', 'airam', 4.4, arrastre, [fase(0, 'Agarra los bordes y tira hasta llevar las manos al pecho', 'concentrica'), fase(0.8, 'Desliza las manos adelante y repite', 'transicion')], { corte: true, utileria: [{ tipo: 'banco', en: [0, 0, 0.05], giro: 90, largo: 3 }], camara: { azimut: 52, elevacion: 13 }, poses: [0, 0.7] }),
  solo('mudanza-balon', 'yaiza', 4.8, mud, [fase(0, 'Agáchate cerca del balón, con la espalda larga', 'excentrica'), fase(1, 'Sube con las piernas y pégalo al cuerpo', 'concentrica'), fase(1.8, 'Camina hasta el banco', 'transicion'), fase(2.7, 'Déjalo flexionando otra vez', 'excentrica')], { corte: true, utileria: [{ tipo: 'banco', en: [0, 0, ZM], largo: 1.6 }, MED([{ t: 0, en: 'suelo', p: [0, RM, 0.3] }, { t: 0.95, en: 'suelo', p: [0, RM, 0.3] }, { t: 1.0, en: 'manos' }, { t: 3.5, en: 'suelo', p: [0, YB + RM, ZM - 0.04] }, { t: 4.8, en: 'suelo', p: [0, YB + RM, ZM - 0.04] }])], camara: { azimut: 74, elevacion: 9 }, poses: [0.9, 1.8, 3.45] }),
]
