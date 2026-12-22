import type { Clip } from '../clip'
import type { Brazo, Postura } from '../postura'
import {
  BOCA_ARRIBA, BRAZOS, COLGANDO, CUATRO, DE_PIE, alterno, ang, con, espejo, fase, fasesAlternas, k, manoSuelo, pareja, pisa, solo,
  RM, conBalon, espera, paseA, suelta, tabla, zHombro,
} from './base'

// ------------------------------------------------------------------ piernas

const sq0 = con(DE_PIE, { pierna: pisa(0.155, 0.05, { giro: 14 }), brazo: COLGANDO })
const sq1 = con(sq0, { flexion: 98, tronco: [6], pelvis: { inclina: 34 }, brazo: { ...BRAZOS.frente, hombro: [112, 6, 0] }, cabeza: [-22] })

const gob0: Postura = { pierna: pisa(0.155, 0.05, { giro: 14 }), flexion: 4, ...conBalon(-0.03, 0.205) }
const gob1: Postura = { ...gob0, flexion: 102, tronco: [8], pelvis: { inclina: 26 }, cabeza: [-18] }

const salta = (id: string): Clip =>
  solo(id, 'airam', 2.7, [
    k(0, sq0),
    k(0.62, con(sq0, { flexion: 78, tronco: [10], pelvis: { inclina: 30 }, brazo: { hombro: [-34, 14, 0], codo: 18, prono: 82 }, cabeza: [-18] })),
    k(0.88, con(sq0, { flexion: 4, pierna: pisa(0.155, 0.05, { giro: 14, talon: 52 }), brazo: { hombro: [128, 16, 0], codo: 26, prono: 88 }, cabeza: [-6] }), true),
    k(1.08, con(sq0, { apoyo: 'libre', pelvis: { x: 0, z: 0.0, y: 0.95 }, pierna: ang([14, 6, 6], 18, -34), brazo: { hombro: [150, 18, 0], codo: 22, prono: 88 } }), true),
    k(1.3, con(sq0, { flexion: 26, pierna: pisa(0.155, 0.05, { giro: 14, talon: 24 }), pelvis: { inclina: 10 }, tronco: [6], brazo: { hombro: [70, 20, 0], codo: 30, prono: 88 } })),
    k(1.52, con(sq0, { flexion: 74, tronco: [8], pelvis: { inclina: 28 }, brazo: { hombro: [34, 18, 0], codo: 34, prono: 84 }, cabeza: [-16] })),
    k(2.25, sq0),
  ], [
    fase(0, 'Baja y lleva los brazos atrás', 'excentrica'),
    fase(0.62, 'Salta extendiendo todo el cuerpo', 'concentrica'),
    fase(1.3, 'Cae suave, flexionando', 'excentrica'),
    fase(1.6, 'Vuelve a la posición', 'concentrica'),
  ], { camara: { azimut: 48 }, poses: [0.62, 1.08, 1.52] })

const muro = (y: number, brazo: Brazo = COLGANDO): Postura => ({ apoyo: 'libre', pelvis: { x: 0, y, z: 0, inclina: 0 }, pierna: pisa(0.115, 0.47, { giro: 5 }), brazo, cabeza: [-2] })

const zp: Postura = { pierna: pisa(0.095, 0.06, { giro: 4 }), flexion: 4, brazo: BRAZOS.caderas }
const lungeB: Postura = {
  ...zp, apoyo: 'libre', pelvis: { x: 0, y: 0.468, z: -0.37, inclina: 7 }, tronco: [2], cabeza: [-7],
  piernaI: pisa(0.105, -0.79, { talon: 66, giro: 0, alza: 0.07 }), piernaD: pisa(-0.095, 0.06, { giro: 4 }), pierna: undefined,
}
const lungeA: Postura = { ...lungeB, pelvis: { x: 0, y: 0.7, z: -0.33, inclina: 6 }, piernaI: pisa(0.105, -0.79, { talon: 48, giro: 0, alza: 0.09 }) }
const lungeC: Postura = { ...zp, pierna: undefined, piernaI: pisa(0.095, 0.06, { giro: 4, alza: 0.08 }), piernaD: pisa(-0.095, 0.06, { giro: 4 }) }

const lat0: Postura = { piernaI: pisa(0.11, 0.05, { giro: 6, alza: 0.07 }), piernaD: pisa(-0.11, 0.05, { giro: 6 }), flexion: 4, brazo: COLGANDO }
const lat1: Postura = {
  apoyo: 'libre', piernaI: pisa(0.7, 0.05, { giro: 12, alza: 0.09 }), piernaD: pisa(-0.11, 0.05, { giro: 6 }), pelvis: { x: 0.49, y: 0.565, z: -0.2, inclina: 36 }, tronco: [6], cabeza: [-26],
  brazo: { ...BRAZOS.frente, hombro: [108, 4, 0], codo: 14 },
}
const lat05: Postura = { ...lat1, pelvis: { x: 0.36, y: 0.7, z: -0.05, inclina: 12 }, cabeza: [-10], brazo: { hombro: [50, 8, 0], codo: 16, prono: 90 } }

const gem0: Postura = { pierna: pisa(0.09, 0.06, { giro: 4 }), flexion: 3, brazo: BRAZOS.caderas, equilibrio: [0, 0.03] }
const gem1: Postura = { ...gem0, pierna: pisa(0.09, 0.06, { giro: 4, talon: 50 }), equilibrio: [0, 0.06] }

// ------------------------------------------------------------------ suelo

const palmas = (z: number, x = 0.235): Brazo => ({ en: [x, 0.021, z], palma: [0, -1, 0], dedos: [0.1, 0, 1], codoHacia: [1, 0.2, 0], mano: 'plana' })
const pu0: Postura = con(BOCA_ARRIBA, { brazo: palmas(0.05, 0.25), pierna: pisa(0.1, 0.5, { giro: 3 }) })
const pu1: Postura = con(pu0, { pelvis: { x: 0, z: -0.045, inclina: -114 }, columna: [-3, -2, 0], cabeza: [46] })
const una = (p: Postura): Postura => ({ ...p, pierna: undefined, piernaI: pisa(0.08, 0.5, { giro: 3 }) })

const zf = zHombro(0.49) - 0.02
const fl0: Postura = { ...tabla(0.488), brazo: manoSuelo(0.225, zf, { gira: 6, codo: [0.75, 0, -1] }) }
const fl1: Postura = { ...tabla(0.2), brazo: manoSuelo(0.225, zf, { gira: 6, codo: [0.75, 0, -1] }) }

/** Cuerpo recto desde las rodillas. */
function deRodillas(alto: number, zk = -0.62): Postura {
  const s = (alto - 0.056) / 0.779, a = (Math.asin(s) * 180) / Math.PI, c = Math.sqrt(1 - s * s)
  return { apoyo: 'libre', pelvis: { x: 0, y: 0.056 + 0.3685 * s, z: zk + 0.3685 * c, inclina: 90 - a }, pierna: ang([0, 1, 0], a + 4, -46), cabeza: [-14] }
}
const zr = -0.62 + 0.779 * Math.sqrt(1 - ((0.488 - 0.056) / 0.779) ** 2) - 0.01
const fr0: Postura = { ...deRodillas(0.488), brazo: manoSuelo(0.225, zr, { gira: 6, codo: [0.75, 0, -1] }) }
const fr1: Postura = { ...deRodillas(0.2), brazo: manoSuelo(0.225, zr, { gira: 6, codo: [0.75, 0, -1] }) }

const zi = zHombro(0.788)
const fi0: Postura = { ...tabla(0.788), brazo: manoSuelo(0.215, zi, { y: 0.3, gira: 0, codo: [0.75, 0, -1] }) }
const fi1: Postura = { ...tabla(0.5), brazo: manoSuelo(0.215, zi, { y: 0.3, gira: 0, codo: [0.75, 0, -1] }) }

const zpl = zHombro(0.298)
const codos: Brazo = { codoEn: [0.17, 0.038, zpl], antebrazo: [-0.16, 0.05, 1], palma: [-1, 0, 0], mano: 'puno' }
const pl1: Postura = { ...tabla(0.298), brazo: codos, cabeza: [-10] }
const pl0: Postura = { ...pl1, pelvis: { x: 0, y: 0.15, z: zpl - 0.388, inclina: 70 }, columna: [0, 0, 0], cabeza: [-4] }

const lado = (cad: number, y: number, flex: number, abI: number, abD: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y, z: 0, ladea: cad }, tronco: [0, flex, 0],
  piernaI: ang([0, abI, 0], 3, 4), piernaD: ang([0, abD, 0], 3, 4),
  brazoI: { codoEn: [0.43, 0.04, 0], antebrazo: [0, 0, 1], palma: [-1, 0, 0], mano: 'puno' },
  brazoD: { en: [-0.15, 0.075, 0.03], rel: 'pelvis', palma: [1, -0.15, -0.1], dedos: [0.35, -0.45, 0.9], codoHacia: [-1, 0.1, -0.35], mano: 'plana' },
})
const ladoBajo: Postura = lado(65.6, 0.225, -2.9, -18.3, 11.3), ladoAlto: Postura = lado(77.1, 0.3265, 0, 0, -7)

const sup0: Postura = { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: 90 }, pierna: ang([0, 5, 0], 2, -50), brazo: { hombro: [168, 14, 0], codo: 8, prono: 88, mano: 'plana' }, cabeza: [-4] }
const sup1: Postura = { ...sup0, pierna: ang([-15, 5, 0], 3, -44), columna: [-5, -11, -10], brazo: { hombro: [176, 14, 0], codo: 6, prono: 88, mano: 'plana' }, cabeza: [-6] }

const pp1: Postura = {
  ...CUATRO, pierna: undefined, brazo: undefined, piernaI: CUATRO.pierna, piernaD: ang([-9, 0, 0], 4, 4), brazoD: espejo(CUATRO).brazoD, brazoI: { hombro: [168, 6, 0], codo: 5, prono: 82, mano: 'plana' }, pelvis: { x: 0.012, y: 0.418, z: 0, inclina: 80 },
}

const ppM: Postura = { ...pp1, piernaD: ang([42, 0, 0], 74, -30), brazoI: { hombro: [122, 8, 0], codo: 62, prono: 82, muneca: -46, mano: 'plana' }, pelvis: { x: 0.008, y: 0.418, z: 0, inclina: 80 } }

const bm0: Postura = { apoyo: 'cuerpo', pelvis: { x: 0, z: 0, inclina: -90 }, pierna: ang([90, 2, 0], 90, 4), brazo: { hombro: [90, 4, 0], codo: 4, prono: 82, mano: 'plana' }, cabeza: [6] }
const bm1: Postura = { ...bm0, pierna: undefined, brazo: undefined, piernaI: ang([90, 2, 0], 90, 4), piernaD: ang([16, 1, 0], 6, -4), brazoI: { hombro: [164, 4, 0], codo: 4, prono: 82, mano: 'plana' }, brazoD: { hombro: [90, 4, 0], codo: 4, prono: 82, mano: 'plana' } }

const cu0: Postura = con(BOCA_ARRIBA, { brazo: { hombro: [24, 5, 0], codo: 8, prono: 150, mano: 'plana' }, pierna: pisa(0.1, 0.5, { giro: 3 }) })
const cu1: Postura = con(cu0, { columna: [11, 20, 15], cabeza: [16], brazo: { hombro: [48, 5, 0], codo: 6, prono: 150, mano: 'plana' } })

// ------------------------------------------------------------------ espaldera

const ZB = 0.455
/** Cuerpo recto inclinado hacia atrás desde los tobillos, agarrado a un barrote. */
function cuelga(g: number, yb = 1.12): Postura {
  const r = (g * Math.PI) / 180, zt = 0.38 - 0.121, yt = 0.0776
  const L = 0.745
  return {
    apoyo: 'libre', pelvis: { x: 0, y: yt + L * Math.cos(r), z: zt - L * Math.sin(r), inclina: -g }, pierna: pisa(0.09, 0.38, { giro: 3 }), cabeza: [6],
    brazo: { en: [0.19, yb, ZB - 0.034], palma: [0, -0.45, 0.9], dedos: [0, 0.9, 0.45], codoHacia: [0.55, -1, -0.25], mano: 'agarre' },
  }
}
const susp = (y: number, esc: number): Postura => ({
  apoyo: 'libre', pelvis: { x: 0, y, z: 0.23, inclina: -2 }, pierna: ang([4, 2, 3], 14, -26), hombros: [esc], cabeza: [-4],
  brazo: { en: [0.21, 2.1, ZB - 0.034], palma: [0, 0, 1], dedos: [0, 1, 0.1], codoHacia: [1, -0.2, -0.3], mano: 'agarre' },
})

// ------------------------------------------------------------------ saltos y lanzamientos

const jh = (z: number): Postura => ({ pierna: pisa(0.1, 0.06 + z, { giro: 4 }), flexion: 5, brazo: COLGANDO })
const D = 1.05

const ov = (y: number, z: number, t: number, inc = 0, fl = 10): Postura => ({
  piernaI: pisa(0.1, 0.17, { giro: 4 }), piernaD: pisa(-0.11, -0.15, { giro: 10, talon: 12 }), flexion: fl, apoyoEn: 'I', pelvis: { inclina: inc }, tronco: [t], cabeza: [-t * 0.5], ...conBalon(y, z, 0, RM, y > 0.2 ? [1, -0.2, 0.2] : [0.7, -1, -0.1]),
})

const gir = (g: number): Postura => ({
  pierna: undefined, piernaI: pisa(0.17, 0.03, { giro: 8, talon: g < 0 ? 26 : 0 }), piernaD: pisa(-0.17, 0.03, { giro: 8, talon: g > 0 ? 26 : 0 }), flexion: 24,
  pelvis: { inclina: 6, gira: g * 0.36 }, tronco: [4, 0, g * 0.64], cabeza: [0, 0, 0], ...conBalon(-0.07, 0.36),
})

const pmB = (y: number, z: number): Partial<Postura> => ({
  brazoI: { en: [RM, y, z], palma: [-1, 0, 0], dedos: [0, -0.92, 0.38], codoHacia: [0.4, 0, -1], mano: 'balon' },
  brazoD: { en: [-RM, y, z], palma: [1, 0, 0], dedos: [0, -0.92, 0.38], codoHacia: [-0.4, 0, -1], mano: 'balon' },
})
const pm0: Postura = { pierna: pisa(0.1, 0.05, { giro: 5 }), flexion: 8, ...pmB(0.72, 0.2) }
const pm1: Postura = { pierna: pisa(0.1, 0.05, { giro: 5 }), flexion: 26, pelvis: { inclina: 66 }, tronco: [4], cabeza: [-26], ...pmB(0.33, 0.21) }

const pr0: Postura = { pierna: pisa(0.12, 0.05, { giro: 6 }), flexion: 10, ...conBalon(0.03, 0.2) }
const pr1: Postura = { pierna: pisa(0.12, 0.05, { giro: 6 }), flexion: 4, ...conBalon(0.5, 0.075, 0, RM, [1, 0, 0.3]), cabeza: [-6] }

// ------------------------------------------------------------------ parejas

const SP = 0.36
const spA = (fl: number, y: number, inc: number): Postura => ({
  sitio: { z: -SP }, pierna: pisa(0.13, 0.08, { giro: 12 }), flexion: fl, pelvis: { inclina: inc }, tronco: [2], cabeza: [-inc * 0.8], equilibrio: [0, -0.126 - (fl - 6) * 0.00029],
  brazo: { en: [0.15, y, SP + 0.03], palma: [-0.8, -0.6, 0.1], dedos: [0, 0.1, 1], codoHacia: [0.5, -1, 0], mano: 'agarre' },
})
const spB = (p: Postura): Postura => ({ ...p, sitio: { z: SP, rumbo: 180 } })

const zc = zHombro(0.488)
const pcBase: Postura = { ...tabla(0.488, { abre: 0.17 }), brazo: manoSuelo(0.2, zc, { gira: 4, codo: [0.6, 0, -1] }) }
const SC = zc + 0.29
const pcA = (alzaD: boolean, alzaI: boolean): Postura => {
  const chocaD: Brazo = { en: [-0.01, 0.4, SC - 0.012], palma: [0, 0.05, 1], dedos: [0, 1, 0], codoHacia: [-0.7, -1, 0], mano: 'plana' }
  const chocaI: Brazo = { en: [0.01, 0.4, SC - 0.012], palma: [0, 0.05, 1], dedos: [0, 1, 0], codoHacia: [0.7, -1, 0], mano: 'plana' }
  return { ...pcBase, brazo: undefined, brazoI: alzaI ? chocaI : pcBase.brazo, brazoD: alzaD ? chocaD : espejo(pcBase).brazoD, pelvis: { ...pcBase.pelvis, x: alzaD ? 0.045 : alzaI ? -0.045 : 0 }, cabeza: [-30], sitio: { z: -SC } }
}
const pcB = (p: Postura): Postura => ({ ...p, sitio: { z: SC, rumbo: 180 } })

const TS = 1.02
const tir = (f: number, dz: number): Postura => ({
  sitio: { z: -TS }, piernaI: pisa(0.13, 0.32, { giro: 10 }), piernaD: pisa(-0.13, -0.02, { giro: 18 }), apoyo: 'libre',
  pelvis: { x: 0, y: 0.61 - f * 0.012, z: -0.2 + dz, inclina: -4 - f * 2 }, tronco: [10], cabeza: [-4],
  brazoI: { en: [0.0, 0.86, 0.36 + dz], palma: [-1, 0, 0.1], dedos: [0, 0.25, 1], codoHacia: [0.8, -1, -0.4], mano: 'puno' },
  brazoD: { en: [0.0, 0.86, 0.17 + dz], palma: [1, 0, 0.1], dedos: [0, 0.25, 1], codoHacia: [-0.8, -1, -0.4], mano: 'puno' },
})

export const FUERZA: Clip[] = [
  solo('sentadilla', 'yaiza', 3.4, [k(0, sq0), k(1.35, sq1), k(1.75, sq1), k(2.85, sq0)], [
    fase(0, 'Baja como si te sentaras', 'excentrica'),
    fase(1.35, 'Mantén un instante', 'isometrica'),
    fase(1.75, 'Empuja el suelo y sube', 'concentrica'),
  ], { camara: { azimut: 48 }, poses: [0, 1.5] }),
  solo('sentadilla-balon', 'airam', 3.5, [k(0, gob0), k(1.4, gob1), k(1.8, gob1), k(2.95, gob0)], [
    fase(0, 'Baja con el balón pegado al pecho', 'excentrica'),
    fase(1.4, 'Mantén un instante', 'isometrica'),
    fase(1.8, 'Sube empujando el suelo', 'concentrica'),
  ], { utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 42 }, poses: [0, 1.6] }),
  salta('sentadilla-salto'),
  solo('sentadilla-pared', 'yaiza', 6.4, [k(0, muro(0.7)), k(1.5, muro(0.475)), k(4.6, muro(0.475)), k(5.9, muro(0.7))], [
    fase(0, 'Desliza la espalda por la pared', 'excentrica'),
    fase(1.5, 'Aguanta con los muslos horizontales', 'isometrica'),
    fase(4.6, 'Sube empujando con los talones', 'concentrica'),
  ], { utileria: [{ tipo: 'pared', en: [0, 0, -0.118] }], camara: { azimut: 58 }, poses: [0, 3] }),
  solo('zancada-atras', 'airam', 6.4, alterno([k(0, lungeC), k(0.75, lungeA), k(1.35, lungeB), k(1.65, lungeB), k(2.2, lungeA), k(2.95, lungeC)], 3.2), fasesAlternas([
    fase(0, 'Da un paso atrás', 'excentrica'),
    fase(0.75, 'Baja la rodilla sin tocar el suelo', 'excentrica'),
    fase(1.65, 'Empuja con la pierna de delante', 'concentrica'),
  ], 3.2), { camara: { azimut: 68 }, poses: [0, 1.5] }),
  solo('zancada-lateral', 'yaiza', 6.4, alterno([k(0, lat0), k(0.7, lat05), k(1.35, lat1), k(1.65, lat1), k(2.3, lat05), k(2.95, lat0)], 3.2), fasesAlternas([
    fase(0, 'Paso largo hacia el lado', 'excentrica'),
    fase(0.7, 'Lleva la cadera atrás y baja', 'excentrica'),
    fase(1.65, 'Empuja y vuelve al centro', 'concentrica'),
  ], 3.2), { camara: { azimut: 12, elevacion: 8 }, poses: [0, 1.5] }),
  solo('elevacion-gemelos', 'airam', 2.8, [k(0, gem0), k(0.9, gem1), k(1.4, gem1), k(2.5, gem0)], [
    fase(0, 'Sube sobre las puntas', 'concentrica'),
    fase(0.9, 'Mantén arriba', 'isometrica'),
    fase(1.4, 'Baja despacio', 'excentrica'),
  ], { camara: { azimut: 62 }, poses: [0, 1.15] }),

  solo('puente-gluteos', 'yaiza', 3.8, [k(0, pu0), k(1.1, pu1), k(2.1, pu1), k(3.4, pu0)], [
    fase(0, 'Eleva la cadera apretando glúteos', 'concentrica'),
    fase(1.1, 'Mantén rodillas, cadera y hombros en línea', 'isometrica'),
    fase(2.1, 'Baja vértebra a vértebra', 'excentrica'),
  ], { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.12] }], camara: { azimut: 74, elevacion: 14 }, poses: [0, 1.6] }),
  solo('puente-una-pierna', 'airam', 3.8, [
    k(0, { ...una(pu0), piernaD: ang([52, 0, 0], 4, 4) }), k(1.1, { ...una(pu1), piernaD: ang([4, 0, 0], 4, 4) }), k(2.0, { ...una(pu1), piernaD: ang([4, 0, 0], 4, 4) }), k(3.4, { ...una(pu0), piernaD: ang([52, 0, 0], 4, 4) }),
  ], [
    fase(0, 'Sube empujando con un solo pie', 'concentrica'),
    fase(1.1, 'Cadera nivelada, sin girar', 'isometrica'),
    fase(2.0, 'Baja con control', 'excentrica'),
  ], { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.12] }], camara: { azimut: 74, elevacion: 14 }, poses: [0, 1.5] }),
  solo('flexiones', 'airam', 3.0, [k(0, fl0), k(1.15, fl1), k(1.4, fl1), k(2.45, fl0)], [
    fase(0, 'Baja el cuerpo en bloque', 'excentrica'),
    fase(1.15, 'Pecho cerca del suelo', 'isometrica'),
    fase(1.4, 'Empuja y extiende los brazos', 'concentrica'),
  ], { camara: { azimut: 62, elevacion: 12 }, poses: [0, 1.25] }),
  solo('flexiones-rodillas', 'yaiza', 3.0, [k(0, fr0), k(1.15, fr1), k(1.4, fr1), k(2.45, fr0)], [
    fase(0, 'Baja en línea desde las rodillas', 'excentrica'),
    fase(1.15, 'Pecho cerca del suelo', 'isometrica'),
    fase(1.4, 'Empuja y extiende los brazos', 'concentrica'),
  ], { utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.4] }], camara: { azimut: 62, elevacion: 12 }, poses: [0, 1.25] }),
  solo('flexiones-inclinadas', 'yaiza', 3.0, [k(0, fi0), k(1.15, fi1), k(1.4, fi1), k(2.45, fi0)], [
    fase(0, 'Acerca el pecho al banco', 'excentrica'),
    fase(1.15, 'Cuerpo recto como una tabla', 'isometrica'),
    fase(1.4, 'Empuja el banco', 'concentrica'),
  ], { utileria: [{ tipo: 'banco', en: [0, 0, zi], largo: 1.8 }], camara: { azimut: 58, elevacion: 10 }, poses: [0, 1.25] }),
  solo('plancha-frontal', 'airam', 6.0, [k(0, pl0), k(1.0, pl1), k(5.0, pl1), k(5.8, pl0)], [
    fase(0, 'Eleva la cadera hasta la línea recta', 'concentrica'),
    fase(1.0, 'Mantén: abdomen firme y respira', 'isometrica'),
    fase(5.0, 'Baja con control', 'excentrica'),
  ], { respira: 1.4, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.35], largo: 1.9 }], camara: { azimut: 66, elevacion: 11 }, poses: [0, 3] }),
  solo('plancha-lateral', 'yaiza', 6.0, [k(0, ladoBajo), k(1.0, ladoAlto), k(5.0, ladoAlto), k(5.8, ladoBajo)], [
    fase(0, 'Despega la cadera del suelo', 'concentrica'),
    fase(1.0, 'Mantén el cuerpo alineado y respira', 'isometrica'),
    fase(5.0, 'Baja con control', 'excentrica'),
  ], { respira: 1.4, utileria: [{ tipo: 'colchoneta', en: [-0.18, 0, 0.05], giro: 90 }], camara: { azimut: 14, elevacion: 11 }, poses: [0, 3] }),
  solo('superman', 'airam', 4.2, [k(0, sup0), k(1.0, sup1), k(2.4, sup1), k(3.6, sup0)], [
    fase(0, 'Eleva a la vez brazos y piernas', 'concentrica'),
    fase(1.0, 'Mantén mirando al suelo', 'isometrica'),
    fase(2.4, 'Baja despacio', 'excentrica'),
  ], { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0], largo: 2 }], camara: { azimut: 72, elevacion: 14 }, poses: [0, 1.7] }),
  solo('perro-pajaro', 'yaiza', 7.0, alterno([k(0, CUATRO), k(0.42, ppM), k(1.0, pp1), k(2.3, pp1), k(2.85, ppM), k(3.3, CUATRO)], 3.5), fasesAlternas([
    fase(0, 'Estira brazo y pierna contrarios', 'concentrica'),
    fase(1.0, 'Mantén la espalda quieta', 'isometrica'),
    fase(2.3, 'Vuelve sin balancearte', 'excentrica'),
  ], 3.5), { utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.05] }], camara: { azimut: 66, elevacion: 12 }, poses: [0, 1.7] }),
  solo('bicho-muerto', 'airam', 6.0, alterno([k(0, bm0), k(1.15, bm1), k(1.5, bm1), k(2.7, bm0)], 3.0), fasesAlternas([
    fase(0, 'Aleja brazo y pierna contrarios', 'excentrica'),
    fase(1.15, 'Espalda baja pegada al suelo', 'isometrica'),
    fase(1.5, 'Recoge y cambia de lado', 'concentrica'),
  ], 3.0), { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, 0.0] }], camara: { azimut: 70, elevacion: 16 }, poses: [0, 1.3] }),
  solo('encogimiento', 'yaiza', 3.4, [k(0, cu0), k(1.0, cu1), k(1.6, cu1), k(2.9, cu0)], [
    fase(0, 'Despega los hombros y desliza las manos', 'concentrica'),
    fase(1.0, 'Mantén un instante', 'isometrica'),
    fase(1.6, 'Baja despacio', 'excentrica'),
  ], { suelo: true, utileria: [{ tipo: 'colchoneta', en: [0, 0, -0.12] }], camara: { azimut: 72, elevacion: 14 }, poses: [0, 1.3] }),

  solo('traccion-espaldera', 'airam', 3.4, [k(0, cuelga(16)), k(1.1, cuelga(2)), k(1.6, cuelga(2)), k(3.0, cuelga(16))], [
    fase(0, 'Tira y acerca el pecho a la barra', 'concentrica'),
    fase(1.1, 'Junta los omóplatos', 'isometrica'),
    fase(1.6, 'Estira los brazos despacio', 'excentrica'),
  ], { utileria: [{ tipo: 'espaldera', en: [0, 0, 0.42], giro: 180 }], camara: { azimut: 118, elevacion: 8 }, poses: [0, 1.35] }),
  solo('suspension-espaldera', 'yaiza', 5.0, [k(0, susp(1.198, 14)), k(1.2, susp(1.236, -8)), k(3.6, susp(1.236, -8)), k(4.6, susp(1.198, 14))], [
    fase(0, 'Baja los hombros, lejos de las orejas', 'concentrica'),
    fase(1.2, 'Mantén la suspensión activa', 'isometrica'),
    fase(3.6, 'Afloja con control', 'excentrica'),
  ], { utileria: [{ tipo: 'espaldera', en: [0, 0, 0.42], giro: 180 }, { tipo: 'colchoneta', en: [0, 0, -0.1], largo: 1.3 }], camara: { azimut: 142, elevacion: 5, zoom: 1.2 }, poses: [0, 2.4] }),

  solo('salto-horizontal', 'airam', 3.0, [
    k(0, jh(0)),
    k(0.65, con(jh(0), { flexion: 84, pelvis: { inclina: 38 }, tronco: [10], brazo: { hombro: [-46, 12, 0], codo: 14, prono: 84 }, cabeza: [-26], equilibrio: [0, 0.05] })),
    k(0.92, { apoyo: 'libre', pelvis: { x: 0, y: 0.8, z: 0.36, inclina: 16 }, pierna: pisa(0.1, 0.06, { giro: 4, talon: 62 }), tronco: [0], cabeza: [-10], brazo: { hombro: [132, 14, 0], codo: 22, prono: 88 } }, true),
    k(1.12, { apoyo: 'libre', pelvis: { x: 0, y: 0.95, z: 0.66, inclina: 14 }, pierna: ang([72, 4, 4], 84, 2), tronco: [12], cabeza: [-10], brazo: { hombro: [122, 14, 0], codo: 18, prono: 88 } }, true),
    k(1.32, { apoyo: 'libre', pelvis: { x: 0, y: 0.61, z: D - 0.36, inclina: 24 }, pierna: pisa(0.1, 0.06 + D, { giro: 4, talon: -14 }), tronco: [14], cabeza: [-14], brazo: { hombro: [80, 12, 0], codo: 14, prono: 88 } }),
    k(1.56, { apoyo: 'libre', pelvis: { x: 0, y: 0.47, z: D - 0.19, inclina: 36 }, pierna: pisa(0.1, 0.06 + D, { giro: 4 }), tronco: [14], cabeza: [-26], brazo: { hombro: [84, 12, 0], codo: 14, prono: 88 } }),
    k(2.0, con(jh(D), { flexion: 46, pelvis: { inclina: 22 }, tronco: [8], cabeza: [-16], brazo: { hombro: [36, 10, 0], codo: 16, prono: 82 } })), k(2.5, jh(D)), k(3.0, jh(D)),
  ], [
    fase(0, 'Flexiona y lleva los brazos atrás', 'excentrica'),
    fase(0.65, 'Salta hacia delante', 'concentrica'),
    fase(1.32, 'Cae con los dos pies y amortigua', 'excentrica'),
    fase(1.7, 'Ponte de pie sin perder el equilibrio', 'concentrica'),
  ], { corte: true, utileria: [{ tipo: 'linea', de: [-0.45, 0, 0.13], a: [0.45, 0, 0.13], color: 'blanco' }], camara: { azimut: 74, elevacion: 9 }, poses: [0.65, 1.12, 1.56] }),
  pareja('pase-pecho-medicinal', 2.8, {
    cuadros: [
      k(0, { ...paseA(2, 0.2), sitio: { z: -1.05 } }), k(0.32, { ...paseA(12, 0.33, -0.02, 20), sitio: { z: -1.05 } }), k(0.42, { ...suelta(paseA(14, 0.4)), sitio: { z: -1.05 } }),
      k(1.0, { ...espera(paseA(4, 0.3)), sitio: { z: -1.05 } }), k(1.83, { ...espera(paseA(4, 0.3)), sitio: { z: -1.05 } }), k(2.25, { ...paseA(2, 0.2, -0.04, 24), sitio: { z: -1.05 } }),
    ],
  }, {
    cuadros: [
      k(0, { ...espera(paseA(4, 0.3)), sitio: { z: 1.05, rumbo: 180 } }), k(0.43, { ...espera(paseA(4, 0.3)), sitio: { z: 1.05, rumbo: 180 } }), k(0.85, { ...paseA(2, 0.2, -0.04, 24), sitio: { z: 1.05, rumbo: 180 } }),
      k(1.4, { ...paseA(2, 0.2), sitio: { z: 1.05, rumbo: 180 } }), k(1.72, { ...paseA(12, 0.33, -0.02, 20), sitio: { z: 1.05, rumbo: 180 } }), k(1.82, { ...suelta(paseA(14, 0.4)), sitio: { z: 1.05, rumbo: 180 } }), k(2.4, { ...espera(paseA(4, 0.3)), sitio: { z: 1.05, rumbo: 180 } }),
    ],
  }, [
    fase(0, 'Empuja el balón desde el pecho', 'concentrica'),
    fase(0.43, 'Recibe flexionando los brazos', 'excentrica'),
    fase(1.4, 'Devuelve el pase', 'concentrica'),
    fase(1.83, 'Recibe y amortigua', 'excentrica'),
  ], {
    utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }, { t: 0.36, en: 'libre', p: [0, 1.17, -0.62] }, { t: 0.66, en: 'manos2' }, { t: 1.76, en: 'libre', p: [0, 1.17, 0.62] }, { t: 2.06, en: 'manos' }] }],
    camara: { azimut: 82, elevacion: 8 }, poses: [0, 0.5, 0.85],
  }),
  solo('lanzamiento-cenital', 'yaiza', 2.9, [
    k(0, ov(-0.02, 0.2, 2)), k(0.75, ov(0.4, 0.02, -8, -2, 14)), k(1.0, ov(0.38, -0.05, -12, -4, 16)), k(1.2, ov(0.47, 0.13, 4, 6, 8)),
    k(1.34, { ...ov(0.42, 0.3, 16, 10, 8), brazo: undefined, brazoI: { hombro: [138, 12, 0], codo: 8, prono: 150, mano: 'plana' }, brazoD: { hombro: [138, 12, 0], codo: 8, prono: 150, mano: 'plana' } }),
    k(1.75, { ...ov(0.42, 0.3, 14, 12, 14), brazoI: { hombro: [64, 10, 0], codo: 18, prono: 130 }, brazoD: { hombro: [64, 10, 0], codo: 18, prono: 130 } }),
    k(2.9, { ...ov(-0.02, 0.2, 2), brazoI: COLGANDO, brazoD: COLGANDO }),
  ], [
    fase(0, 'Lleva el balón por encima de la cabeza', 'transicion'),
    fase(0.75, 'Tensa el cuerpo como un arco', 'excentrica'),
    fase(1.0, 'Lanza hacia delante y arriba', 'concentrica'),
    fase(1.35, 'Acompaña el gesto', 'transicion'),
  ], { corte: true, utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }, { t: 1.24, en: 'libre', p: [0, 1.7, 0.36] }, { t: 1.95, en: 'libre', p: [0, 0.1, 5.4] }, { t: 2.3, en: 'suelo', p: [0, 0.1, 7] }] }], camara: { azimut: 66, elevacion: 6, zoom: 1.45, mira: [0, 0.92, 0.45] }, poses: [0, 1.0, 1.3] }),
  solo('giro-balon', 'airam', 3.6, [k(0, gir(52)), k(1.8, gir(-52))], [
    fase(0, 'Gira tronco y cadera hacia un lado', 'concentrica'),
    fase(1.8, 'Frena y gira hacia el otro', 'concentrica'),
  ], { utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 22, elevacion: 14 }, poses: [0, 1.8] }),
  solo('bisagra-balon', 'yaiza', 3.6, [k(0, pm0), k(1.45, pm1), k(1.75, pm1), k(2.95, pm0)], [
    fase(0, 'Lleva la cadera atrás con la espalda recta', 'excentrica'),
    fase(1.45, 'Balón cerca de las piernas', 'isometrica'),
    fase(1.75, 'Extiende la cadera y sube', 'concentrica'),
  ], { utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 76, elevacion: 8 }, poses: [0, 1.6] }),
  solo('press-balon', 'airam', 3.0, [k(0, pr0), k(0.95, pr1), k(1.35, pr1), k(2.5, pr0)], [
    fase(0, 'Empuja el balón hacia arriba', 'concentrica'),
    fase(0.95, 'Brazos estirados, costillas abajo', 'isometrica'),
    fase(1.35, 'Baja despacio al pecho', 'excentrica'),
  ], { utileria: [{ tipo: 'balon', radio: RM, medicinal: true, vida: [{ t: 0, en: 'manos' }] }], camara: { azimut: 40, elevacion: 5 }, poses: [0, 1.15] }),

  pareja('sentadilla-pareja', 3.8, { cuadros: [k(0, spA(6, 1.13, 0)), k(1.5, spA(92, 0.92, 16)), k(2.1, spA(92, 0.92, 16)), k(3.3, spA(6, 1.13, 0))] }, { cuadros: [k(0, spB(spA(6, 1.13, 0))), k(1.5, spB(spA(92, 0.92, 16))), k(2.1, spB(spA(92, 0.92, 16))), k(3.3, spB(spA(6, 1.13, 0)))] }, [
    fase(0, 'Bajen a la vez, equilibrándose', 'excentrica'),
    fase(1.5, 'Mantengan mirándose', 'isometrica'),
    fase(2.1, 'Suban a la vez', 'concentrica'),
  ], { camara: { azimut: 74, elevacion: 8 }, poses: [0, 1.8] }),
  pareja('plancha-choque', 4.0, { cuadros: [k(0, pcA(false, false)), k(0.65, pcA(true, false)), k(0.95, pcA(true, false)), k(1.6, pcA(false, false)), k(2.0, pcA(false, false)), k(2.65, pcA(false, true)), k(2.95, pcA(false, true)), k(3.6, pcA(false, false))] }, {
    cuadros: [k(0, pcB(pcA(false, false))), k(0.65, pcB(pcA(true, false))), k(0.95, pcB(pcA(true, false))), k(1.6, pcB(pcA(false, false))), k(2.0, pcB(pcA(false, false))), k(2.65, pcB(pcA(false, true))), k(2.95, pcB(pcA(false, true))), k(3.6, pcB(pcA(false, false)))],
  }, [
    fase(0, 'Choquen la mano derecha sin girar la cadera', 'isometrica'),
    fase(1.0, 'Vuelvan a la plancha', 'isometrica'),
    fase(2.0, 'Choquen la mano izquierda', 'isometrica'),
    fase(3.0, 'Vuelvan a la plancha', 'isometrica'),
  ], { camara: { azimut: 72, elevacion: 12 }, poses: [0, 0.8] }),
  pareja('tira-afloja', 2.4, { cuadros: [k(0, tir(0, 0)), k(0.6, tir(2, -0.035)), k(1.2, tir(0, 0)), k(1.8, tir(1, 0.03))] }, { cuadros: [k(0, { ...tir(0, 0), sitio: { z: TS, rumbo: 180 } }), k(0.6, { ...tir(1, 0.03), sitio: { z: TS, rumbo: 180 } }), k(1.2, { ...tir(0, 0), sitio: { z: TS, rumbo: 180 } }), k(1.8, { ...tir(2, -0.035), sitio: { z: TS, rumbo: 180 } })] }, [
    fase(0, 'Tiren con todo el cuerpo, brazos firmes', 'isometrica'),
  ], { utileria: [{ tipo: 'cuerda', puntos: [[0.05, 0.016, -1.75], [0, 0.4, -1.4], 'manoD', 'manoI', 'manoI2', 'manoD2', [0, 0.4, 1.4], [-0.05, 0.016, 1.75]], radio: 0.014 }, { tipo: 'linea', de: [-0.6, 0, 0], a: [0.6, 0, 0], color: 'blanco' }], camara: { azimut: 80, elevacion: 8 }, poses: [0, 0.6] }),
]
