import type { Clip, Cuadro } from '../clip'
import type { Pierna, Postura } from '../postura'
import { DE_PIE, RB, alterno, ang, ciclo, con, conBalon, espejo, fase, fasesAlternas, k, manoComba, manoSuelo, pisa, solo, tabla, zHombro } from './base'
import { ESTILOS, type Estilo, enCinta, porRecorrido, ritmo } from './marcha'

const E = ESTILOS
const correr = (id: string, quien: 'yaiza' | 'airam', e: Estilo, ciclos: number, nombre: string, o: Parameters<typeof enCinta>[1] = {}, resto: object = {}): Clip => {
  const c = enCinta(e, { ciclos, ...o })
  return solo(id, quien, c.dur, c.cuadros, [fase(0, nombre, 'ciclica')], { cinta: c.cinta, camara: { azimut: 62, elevacion: 7 }, poses: [0, e.paso * 0.62], ...resto })
}

// ------------------------------------------------------------------ saltos cíclicos

const jC = (fl: number, talon: number): Postura => ({ pierna: pisa(0.055, 0.05, { giro: 5, talon }), flexion: fl, pelvis: { inclina: fl * 0.22 }, brazo: { hombro: [4, 12, 0], codo: 14, prono: 78, mano: 'plana' }, cabeza: [-3] })
const jA = (fl: number, talon: number): Postura => ({ pierna: pisa(0.33, 0.05, { giro: 14, talon }), flexion: fl, pelvis: { inclina: fl * 0.22 }, brazo: { hombro: [8, 158, 0], codo: 20, prono: 60, mano: 'plana' }, cabeza: [-3] })
const jM = (ab: number, br: number): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y: 0.88, z: 0 }, pierna: ang([5, ab, 5], 10, -30), brazo: { hombro: [6, br, 0], codo: 16, prono: 70, mano: 'plana' }, cabeza: [-3] })

const DC = 0.5
const comba: Cuadro[] = [
  k(0, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 30 }), flexion: 10, cabeza: [-3], ...manoComba(0.28) }),
  k(0.1, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 13 }), flexion: 27, pelvis: { inclina: 5 }, cabeza: [-4], ...manoComba(0.48) }),
  k(0.235, { pierna: pisa(0.055, 0.05, { giro: 4, talon: 36 }), flexion: 8, cabeza: [-3], ...manoComba(0.75) }, true),
  k(0.367, { apoyo: 'libre', pelvis: { x: 0, y: 0.88, z: 0 }, pierna: ang([7, 1, 4], 14, -32), cabeza: [-3], ...manoComba(0.014) }, true),
]

// ------------------------------------------------------------------ suelo

const zP = zHombro(0.488)
const esc = (pliega: number): Postura => ({
  ...tabla(0.488, { talon: 76 }), pierna: undefined, pelvis: { x: 0, y: 0.415 + pliega * 0.02, z: -0.262, inclina: 78 + pliega * 4 }, cabeza: [-14],
  piernaI: pisa(0.1, -0.4, { talon: 74, giro: 0, alza: 0.1 }), piernaD: pisa(-0.08, -1.0, { talon: 74, giro: 0, alza: 0.1 }), brazo: manoSuelo(0.2, zP - 0.005, { gira: 6, codo: [0.75, 0, -1] }),
})

const ZF = -0.3
const bu: Record<string, Postura> = {
  pie: { ...DE_PIE, pierna: pisa(0.11, ZF, { giro: 7 }) },
  cuclillas: {
    apoyo: 'libre', pelvis: { x: 0, y: 0.33, z: -0.43, inclina: 72 }, pierna: pisa(0.13, ZF, { giro: 10, talon: 44, alza: 0.07 }), tronco: [26], cabeza: [-34],
    brazo: manoSuelo(0.2, zP, { gira: 6, codo: [0.75, 0, -1] }),
  },
}
bu.atras1 = { ...bu.cuclillas, pierna: undefined, piernaI: pisa(0.12, ZF, { giro: 6, talon: 52, alza: 0.07 }), piernaD: pisa(-0.09, -1.0, { talon: 72, giro: 0, alza: 0.07 }), pelvis: { x: 0.015, y: 0.47, z: -0.36, inclina: 82 }, tronco: [10], cabeza: [-20] }
bu.sale1 = { ...bu.atras1, piernaD: ang([72, 1, 0], 112, -6), pelvis: { x: 0.015, y: 0.42, z: -0.39, inclina: 78 }, tronco: [16], cabeza: [-26] }
bu.sale2 = { ...bu.atras1, piernaI: ang([58, 1, 0], 100, -6), piernaD: pisa(-0.09, -1.0, { talon: 74, giro: 0 }), pelvis: { x: 0, y: 0.47, z: -0.31, inclina: 82 }, tronco: [6], cabeza: [-18] }
bu.plancha = { ...tabla(0.488, { talon: 76 }), pierna: pisa(0.09, -1.0, { talon: 76, giro: 0, alza: 0.07 }), brazo: manoSuelo(0.2, zP, { gira: 6, codo: [0.75, 0, -1] }) }
bu.dentro1 = { ...bu.cuclillas, pierna: undefined, piernaD: pisa(-0.12, ZF, { giro: 6, talon: 52, alza: 0.07 }), piernaI: pisa(0.09, -1.0, { talon: 72, giro: 0, alza: 0.07 }), pelvis: { x: -0.015, y: 0.47, z: -0.36, inclina: 82 }, tronco: [10], cabeza: [-20] }
bu.entra1 = { ...espejo(bu.sale2), tronco: [6] }
bu.entra2 = { ...espejo(bu.sale1) }
bu.arriba = { pierna: pisa(0.11, ZF, { giro: 7, talon: 46 }), flexion: 2, brazo: { hombro: [172, 10, 0], codo: 6, prono: 84, mano: 'plana' }, cabeza: [-8] }

// ------------------------------------------------------------------ banco

const ZB = 0.4, HB = 0.3
const sB = (z: number, o: object = {}) => pisa(0.1, z, { y: HB, giro: 5, alza: 0.13, ...o })
const suelo = (o: object = {}) => pisa(0.1, 0.0, { giro: 5, alza: 0.1, ...o })
const de = (x: Pierna): Pierna => espejo({ piernaI: x }).piernaD!
const brz = (f: number): Pick<Postura, 'brazoI' | 'brazoD'> => ({ brazoI: { hombro: [-f, 9, 0], codo: 70, prono: 78, mano: 'corre' }, brazoD: { hombro: [f, 9, 0], codo: 70, prono: 78, mano: 'corre' } })
const step: Cuadro[] = [
  k(0, { piernaI: suelo(), piernaD: de(suelo()), flexion: 5, ...brz(4) }),
  k(0.46, { apoyo: 'libre', piernaI: sB(ZB), piernaD: de(suelo({ talon: 10 })), pelvis: { x: -0.02, y: 0.79, z: 0.1, inclina: 14 }, tronco: [6], cabeza: [-10], ...brz(26) }),
  k(0.92, { apoyo: 'libre', piernaI: sB(ZB), piernaD: ang([46, 1, 3], 72, 2), pelvis: { x: 0.03, y: 1.1, z: 0.35, inclina: 8 }, tronco: [2], cabeza: [-6], ...brz(-10) }),
  k(1.24, { apoyo: 'libre', piernaI: sB(ZB), piernaD: de(sB(ZB)), pelvis: { x: 0, y: 1.115, z: 0.34, inclina: 3 }, cabeza: [-4], ...brz(4) }),
  k(1.42, { apoyo: 'libre', piernaI: sB(ZB, { talon: 14 }), piernaD: de(sB(ZB)), pelvis: { x: -0.025, y: 1.1, z: 0.32, inclina: 5 }, cabeza: [-8], ...brz(12) }),
  k(1.9, { apoyo: 'libre', piernaI: suelo({ talon: 34, alza: 0.13 }), piernaD: de(sB(ZB, { talon: 8 })), pelvis: { x: 0.0, y: 0.83, z: 0.12, inclina: 12 }, tronco: [4], cabeza: [-12], ...brz(-22) }),
  k(2.3, { apoyo: 'libre', piernaI: suelo(), piernaD: de(suelo({ talon: 26, alza: 0.13 })), pelvis: { x: 0.02, y: 0.815, z: 0.0, inclina: 6 }, cabeza: [-6], ...brz(-6) }),
]

// ------------------------------------------------------------------ desplazamientos

const TL = 3.4
const lateral = porRecorrido({ ...E.defensa, alto: 0.72 }, {
  dur: TL, en: (t) => ({ x: 0.86 * Math.cos((2 * Math.PI * t) / TL), z: 0, rumbo: 0 }), pasos: ritmo(TL, 16, 0.98),
}, { huellas: 0.05, n: 36 })

const gu: Postura = {
  piernaI: pisa(0.12, 0.2, { giro: 10, talon: 6 }), piernaD: pisa(-0.15, -0.17, { giro: 40, talon: 26 }), flexion: 28, pelvis: { inclina: 8, gira: -26 }, tronco: [8, 0, -4], cabeza: [0, 0, 26],
  brazoI: { en: [0.1, 0.13, 0.25], rel: 'torax', palma: [-0.9, -0.1, -0.4], dedos: [-0.2, 0.9, 0.4], codoHacia: [0.35, -1, 0], mano: 'puno' },
  brazoD: { en: [-0.09, 0.13, 0.2], rel: 'torax', palma: [0.9, -0.1, -0.4], dedos: [0.2, 0.9, 0.4], codoHacia: [-0.35, -1, 0], mano: 'puno' },
}
const jab: Postura = { ...gu, flexion: 24, pelvis: { inclina: 10, gira: -34 }, tronco: [8, 0, -12], cabeza: [0, 0, 42], brazoI: { en: [0.21, 0.1, 0.46], rel: 'torax', palma: [0, -1, 0], dedos: [0.45, 0, 0.9], codoHacia: [0.6, -0.8, 0], mano: 'puno' } }
const directo: Postura = {
  ...gu, piernaD: pisa(-0.15, -0.17, { giro: 12, talon: 50 }), flexion: 30, pelvis: { inclina: 12, gira: 22 }, tronco: [8, 0, 18], cabeza: [0, 0, -34],
  brazoD: { en: [-0.05, 0.1, 0.47], rel: 'torax', palma: [0, -1, 0], dedos: [0.3, 0, 0.95], codoHacia: [-0.6, -0.8, 0], mano: 'puno' },
}

/** Marcha del oso: mano y pie contrarios a la vez, con las rodillas cerca del suelo. */
const TO = 1.15, VO = 0.44, AP = 0.62
const oso = ciclo(TO, 12, (x) => {
  const viaje = VO * TO * AP
  const p = (fa: number, delante: number, alto: number) => {
    const u = (((x + fa) % 1) + 1) % 1
    if (u <= AP) return { z: delante - viaje * (u / AP), y: 0, talon: 0 }
    const s = (u - AP) / (1 - AP)
    return { z: delante - viaje + viaje * (s * s * (3 - 2 * s)), y: alto * Math.sin(Math.PI * s), talon: 1 }
  }
  const mI = p(0, 0.455, 0.07), mD = p(0.5, 0.455, 0.07), pI = p(0.5, -0.44, 0.07), pD = p(0, -0.44, 0.07)
  const w = 2 * Math.PI * x
  return {
    apoyo: 'libre', pelvis: { x: 0.012 * Math.sin(w), y: 0.485, z: -0.245, inclina: 88, gira: 4 * Math.cos(w), ladea: 3 * Math.sin(w) }, tronco: [2, 0, -6 * Math.cos(w)], cabeza: [-24],
    piernaI: { pie: [0.12, pI.z], y: pI.y, giro: 4, talon: 52 }, piernaD: { pie: [-0.12, pD.z], y: pD.y, giro: 4, talon: 52 },
    brazoI: manoSuelo(0.16, mI.z, { y: mI.y, codo: [0.5, 0, -1] }), brazoD: espejo({ brazoI: manoSuelo(0.16, mD.z, { y: mD.y, codo: [0.5, 0, -1] }) }).brazoD,
  } as Postura
})

export const RESISTENCIA: Clip[] = [
  correr('carrera-continua', 'yaiza', E.suave, 2, 'Trota a un ritmo que te permita hablar'),
  correr('carrera-intervalica', 'airam', E.viva, 2, 'Corre vivo en el tramo de trabajo y camina en la pausa'),
  correr('marcha-activa', 'airam', E.marcha, 1, 'Paso rápido: entra de talón y acompaña con los brazos'),
  correr('relevo-balon', 'yaiza', E.suave, 2, 'Lleva el balón pegado al pecho sin dejar de mirar al frente', { extra: () => conBalon(-0.05, 0.2, 0, RB) }, {
    utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }] }],
  }),
  solo('saltos-tijera', 'airam', 1.0, [
    k(0, jC(10, 26)), k(0.1, jC(25, 9)), k(0.23, jC(9, 34), true), k(0.34, jM(12, 84), true),
    k(0.46, jA(12, 26)), k(0.57, jA(27, 8)), k(0.72, jA(10, 32), true), k(0.84, jM(12, 84), true),
  ], [fase(0, 'Salta abriendo piernas y brazos a la vez', 'concentrica'), fase(0.46, 'Salta y cierra', 'concentrica')], { camara: { azimut: 18, elevacion: 5 }, poses: [0.1, 0.55] }),
  solo('comba-basica', 'yaiza', DC, comba, [fase(0, 'Amortigua con los metatarsos', 'excentrica'), fase(0.2, 'Salto bajo y giro de muñecas', 'concentrica')], {
    utileria: [{ tipo: 'comba', vueltas: 1, fase: 1 - 0.367 / DC }], camara: { azimut: 38, elevacion: 5 }, poses: [0.1, 0.367],
  }),
  solo('escaladores', 'airam', 0.9, [k(0, esc(0)), k(0.12, esc(0)), k(0.28, { ...esc(1), piernaI: ang([62, 1, 0], 100, -10), piernaD: ang([40, 1, 0], 82, -10) }), k(0.45, espejo(esc(0))), k(0.57, espejo(esc(0))), k(0.73, { ...esc(1), piernaD: ang([62, 1, 0], 100, -10), piernaI: ang([40, 1, 0], 82, -10) })], [
    fase(0, 'Lleva una rodilla hacia el pecho y cambia', 'ciclica'),
  ], { camara: { azimut: 64, elevacion: 11 }, poses: [0.05, 0.5] }),
  solo('burpee-adaptado', 'yaiza', 5.4, [
    k(0, bu.pie), k(0.75, bu.cuclillas), k(0.95, bu.cuclillas), k(1.18, bu.sale1), k(1.4, bu.atras1), k(1.48, bu.atras1), k(1.68, bu.sale2), k(1.95, bu.plancha), k(2.4, bu.plancha), k(2.64, bu.entra1), k(2.86, bu.dentro1), k(2.94, bu.dentro1), k(3.14, bu.entra2), k(3.34, bu.cuclillas), k(3.46, bu.cuclillas),
    k(4.15, con(bu.pie, { flexion: 8, brazo: { hombro: [60, 10, 0], codo: 20, prono: 86 } })), k(4.5, bu.arriba), k(4.75, bu.arriba),
  ], [
    fase(0, 'Agáchate y apoya las manos', 'excentrica'),
    fase(0.95, 'Lleva un pie atrás y luego el otro', 'isometrica'),
    fase(1.95, 'Plancha: cuerpo en línea', 'isometrica'),
    fase(2.4, 'Recoge los pies, primero uno y después el otro', 'concentrica'),
    fase(3.46, 'Levántate y estírate hacia arriba', 'concentrica'),
  ], { camara: { azimut: 62, elevacion: 8 }, poses: [0.85, 2.1, 4.6] }),
  solo('subir-bajar-banco', 'airam', 5.2, alterno(step, 2.6), fasesAlternas([
    fase(0, 'Apoya el pie entero en el banco', 'transicion'),
    fase(0.46, 'Empuja con esa pierna y sube', 'concentrica'),
    fase(1.42, 'Baja con control, primero un pie', 'excentrica'),
  ], 2.6), { utileria: [{ tipo: 'banco', en: [0, 0, ZB - 0.03], largo: 1.7 }], camara: { azimut: 62, elevacion: 8 }, poses: [0.46, 1.24] }),
  solo('desplazamiento-lateral', 'yaiza', TL, lateral, [
    fase(0, 'Cadera baja; los pies no se cruzan', 'ciclica'),
    fase(TL / 2, 'Frena con la pierna de fuera y cambia de sentido', 'ciclica'),
  ], { utileria: [{ tipo: 'cono', en: [1.35, 0, 0.1], color: 'naranja' }, { tipo: 'cono', en: [-1.35, 0, 0.1], color: 'naranja' }], camara: { azimut: 6, elevacion: 9 }, poses: [0, 0.85] }),
  solo('boxeo-sombra', 'airam', 2.0, [k(0, gu), k(0.3, gu), k(0.46, jab), k(0.52, jab), k(0.74, gu), k(0.86, gu), k(1.04, directo), k(1.11, directo), k(1.42, gu)], [
    fase(0, 'Guardia: manos altas y pies activos', 'isometrica'),
    fase(0.3, 'Golpea al aire con la mano de delante', 'concentrica'),
    fase(0.86, 'Gira la cadera y golpea con la otra', 'concentrica'),
    fase(1.15, 'Recoge a la guardia', 'excentrica'),
  ], { camara: { azimut: 48, elevacion: 5 }, poses: [0, 0.5, 1.08] }),
  solo('marcha-oso', 'yaiza', TO, oso, [fase(0, 'Mano y pie contrarios a la vez, con la espalda larga', 'ciclica')], { cinta: [0, -VO], camara: { azimut: 60, elevacion: 13 }, poses: [0, 0.4] }),
]
