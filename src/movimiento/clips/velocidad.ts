import type { Clip, Cuadro } from '../clip'
import type { Brazo, Postura } from '../postura'
import { BRAZOS, RB, ciclo, con, espejo, espera, fase, k, pareja, paseA, pisa, solo, suelta } from './base'
import { ESTILOS, type Estilo, type Trazado, enCinta, porRecorrido, ritmo, senda } from './marcha'

const E = ESTILOS

// ------------------------------------------------------------------ salidas

type Paso = Trazado['pasos'][number]
const paso = (t: number, lado: 'I' | 'D', dura: number, x: number, z: number, giro = 4, talon0 = 16, talon1 = 50): Paso => ({ t, lado, dura, x, z, giro, talon0, talon1 })

/** Aceleración desde parado: tronco inclinado que se incorpora poco a poco. */
const zSalida = senda([[0, 0], [0.6, 0.03], [0.86, 0.32], [1.08, 0.86], [1.3, 1.58], [1.52, 2.46], [1.74, 3.48], [1.96, 4.62], [2.2, 5.95]])
const inclinado = senda([[0, 14], [0.55, 20], [0.8, 34], [1.1, 30], [1.6, 18], [2.2, 9]])
const salida = porRecorrido(E.sprint, {
  dur: 2.2,
  en: (t) => ({ x: 0, z: zSalida(t), rumbo: 0 }),
  pasos: [
    paso(-0.4, 'I', 1.24, 0.09, 0.16, 4, 0, 52), paso(-0.4, 'D', 1.08, -0.1, -0.26, 8, 26, 58),
    paso(0.9, 'D', 0.2, -0.075, 0.74), paso(1.12, 'I', 0.17, 0.07, 1.4), paso(1.33, 'D', 0.155, -0.065, 2.2),
    paso(1.55, 'I', 0.14, 0.06, 3.14), paso(1.765, 'D', 0.135, -0.06, 4.18), paso(1.98, 'I', 0.13, 0.06, 5.32),
  ],
}, {
  abierto: true, n: 34,
  extra: (t, p) => {
    const inc = inclinado(t), quieto = t < 0.55
    const q: Postura = {
      ...p, pelvis: { ...p.pelvis, inclina: inc, y: 0.79 - Math.max(0, inc - 9) * 0.0042 }, tronco: [4, 0, p.tronco?.[2] ?? 0], cabeza: [-inc * 0.72, 0, 0],
    }
    if (quieto) Object.assign(q, { brazoI: { hombro: [-34, 12, 0], codo: 78, prono: 78, mano: 'corre' }, brazoD: { hombro: [30, 10, -8], codo: 84, prono: 78, mano: 'corre' }, tronco: [6, 0, 4] })
    return q
  },
})

/** Salida de espaldas: gira por la izquierda y arranca. */
const zEsp = senda([[0, 0], [0.78, 0], [1.04, 0.2], [1.34, 0.86], [1.58, 1.56], [1.82, 2.42], [2.06, 3.42], [2.3, 4.5]])
const rEsp = senda([[0, 180], [0.74, 180], [1.0, 62], [1.18, 14], [1.34, 0]])
const espaldas = porRecorrido(E.viva, {
  dur: 2.3,
  en: (t) => ({ x: 0, z: zEsp(t), rumbo: rEsp(t) }),
  pasos: [
    // de espaldas, el pie izquierdo queda en -X
    { t: -0.4, lado: 'I', dura: 1.54, x: -0.13, z: 0, giro: 186, talon0: 0, talon1: 54 }, { t: -0.4, lado: 'D', dura: 1.17, x: 0.13, z: 0, giro: -174, talon0: 0, talon1: 26, bajo: 0.09 },
    { t: 1.02, lado: 'D', dura: 0.25, x: 0.07, z: 0.42, giro: 6, talon0: 14, talon1: 50 }, { t: 1.33, lado: 'I', dura: 0.18, x: 0.06, z: 1.12, giro: 4, talon0: 14, talon1: 50 },
    { t: 1.57, lado: 'D', dura: 0.16, x: -0.06, z: 1.86, giro: 4, talon0: 12, talon1: 50 }, { t: 1.81, lado: 'I', dura: 0.15, x: 0.06, z: 2.74, giro: 4 }, { t: 2.05, lado: 'D', dura: 0.15, x: -0.06, z: 3.74, giro: 4 },
  ],
}, {
  abierto: true, n: 36,
  extra: (t, p) => {
    if (t < 0.72) return { ...p, pelvis: { ...p.pelvis, y: 0.735, inclina: 16 }, tronco: [8, 0, 0], cabeza: [-14], brazoI: { hombro: [14, 14, 0], codo: 70, prono: 80, mano: 'corre' }, brazoD: { hombro: [14, 14, 0], codo: 70, prono: 80, mano: 'corre' } }
    const g = Math.max(0, Math.min(1, (t - 0.72) / 0.2)) * Math.max(0, 1 - (t - 0.98) / 0.3)
    return { ...p, cabeza: [-8, 0, Math.max(-58, Math.min(0, -58 * g))], pelvis: { ...p.pelvis, inclina: 12 + 14 * Math.max(0, 1 - Math.abs(t - 1.15) / 0.4) } }
  },
})

// ------------------------------------------------------------------ reacción a colores

const guardia: Brazo = { hombro: [40, 16, 0], codo: 62, prono: 88, mano: 'corre' }
const T2 = 1.9
const irX = senda([[0, 0], [0.34, 0], [0.92, 0.55], [1.1, 0.55], [1.66, 0], [1.9, 0]])
const irZ = senda([[0, 0], [0.34, 0], [0.92, 0.34], [1.1, 0.34], [1.66, 0], [1.9, 0]])
const irR = senda([[0, 0], [0.4, 0], [0.86, 34], [1.12, 34], [1.6, 0], [1.9, 0]])
const mediaColor = porRecorrido({ ...E.defensa, alto: 0.72 }, {
  dur: T2,
  en: (t) => ({ x: irX(t), z: irZ(t), rumbo: irR(t) }),
  pasos: [
    { t: -0.25, lado: 'I', dura: 0.62, x: 0.17, z: 0.05, giro: 8 }, { t: -0.25, lado: 'D', dura: 0.82, x: -0.17, z: 0.05, giro: 8, talon1: 48 },
    { t: 0.56, lado: 'I', dura: 0.2, x: 0.46, z: 0.24, giro: 30 }, { t: 0.74, lado: 'D', dura: 0.62, x: 0.3, z: 0.24, giro: -16, talon0: 36, medio: 50, talon1: 46 },
    { t: 0.9, lado: 'I', dura: 0.34, x: 0.76, z: 0.46, giro: 40, talon0: 0, talon1: 30 }, { t: 1.42, lado: 'I', dura: 0.18, x: 0.36, z: 0.22, giro: 14 },
    { t: 1.5, lado: 'D', dura: 0.9, x: -0.17, z: 0.05, giro: 8 }, { t: 1.7, lado: 'I', dura: 0.6, x: 0.17, z: 0.05, giro: 8 },
  ],
}, {
  huellas: 0.07, n: 30, abierto: true,
  extra: (t, p) => {
    const b = senda([[0.62, 0], [0.96, 1], [1.08, 1], [1.4, 0]])(t)
    const q: Postura = { ...p, pelvis: { ...p.pelvis, y: (p.pelvis?.y ?? 0.72) - 0.17 * b, inclina: 22 + 20 * b }, tronco: [6 + 12 * b, 0, 0], cabeza: [-22 - 8 * b, 0, 0], brazoI: guardia, brazoD: { hombro: [40, 16, 0], codo: 62, prono: 88, mano: 'corre' } }
    if (b > 0.9) q.brazoI = { en: [0.98, 0.33, 0.6], mundo: true, palma: [0.1, -1, 0.1], dedos: [0.55, -0.15, 0.82], codoHacia: [0.4, 0.4, -0.6], mano: 'plana' }
    return q
  },
})

// ------------------------------------------------------------------ parejas

const G0 = 0.6
const enG: Postura = { pierna: pisa(0.18, 0.05, { giro: 12, talon: 8, alza: 0.05 }), flexion: 44, pelvis: { inclina: 26 }, tronco: [8], cabeza: [-24], brazo: { hombro: [40, 20, 0], codo: 60, prono: 90, mano: 'plana' } }
const enG2: Postura = { ...enG, flexion: 34, pierna: pisa(0.18, 0.05, { giro: 12, talon: 20, alza: 0.05 }) }
const ataca: Postura = {
  apoyo: 'libre', piernaI: pisa(0.15, 0.4, { giro: 6, alza: 0.08 }), piernaD: pisa(-0.18, -0.02, { giro: 16, talon: 44 }), pelvis: { x: 0.02, y: 0.55, z: 0.17, inclina: 44, gira: 16 }, tronco: [16, 0, 14], cabeza: [-34, 0, -16],
  brazoD: { en: [-0.17, 0.52, 0.86], palma: [0, -0.4, 1], dedos: [0, 0.9, 0.5], codoHacia: [-1, -0.4, -0.4], mano: 'plana' }, brazoI: { hombro: [-24, 28, 0], codo: 40, prono: 86, mano: 'plana' },
}
const esquiva: Postura = {
  apoyo: 'libre', piernaI: pisa(0.19, -0.3, { giro: 10, talon: 12, alza: 0.08 }), piernaD: pisa(-0.19, -0.34, { giro: 10, talon: 12, alza: 0.08 }), pelvis: { x: 0, y: 0.6, z: -0.46, inclina: 48 }, tronco: [18], cabeza: [-40],
  brazo: { hombro: [58, 30, 0], codo: 34, prono: 92, mano: 'plana' },
}
const en = (p: Postura, z: number, rumbo = 0): Postura => ({ ...p, sitio: { z, rumbo } })
const lanceA: Cuadro[] = [k(0, enG), k(0.25, enG2), k(0.45, enG), k(0.72, ataca), k(0.86, ataca), k(1.22, enG), k(1.45, enG2), k(1.68, enG), k(1.94, esquiva), k(2.1, esquiva), k(2.46, enG)]
const lanceB: Cuadro[] = [k(0, enG2), k(0.25, enG), k(0.46, enG2), k(0.74, esquiva), k(0.88, esquiva), k(1.24, enG), k(1.45, enG), k(1.66, enG2), k(1.92, ataca), k(2.06, ataca), k(2.42, enG), k(2.6, enG2)]
const DL = 2.66

// caída del balón: airam suelta, yaiza sale y lo atrapa tras el primer bote
const zCaz = senda([[0, 0], [0.86, 0.02], [1.1, 0.34], [1.36, 0.92], [1.6, 1.22], [1.9, 1.28], [2.6, 1.28]])
const SB = 1.72
const caza = porRecorrido(E.viva, {
  dur: 2.6, en: (t) => ({ x: 0, z: zCaz(t), rumbo: 0 }),
  pasos: [
    paso(-0.4, 'I', 1.5, 0.09, 0.16, 4, 0, 50), paso(-0.4, 'D', 1.34, -0.1, -0.24, 8, 26, 56),
    paso(1.14, 'D', 0.24, -0.08, 0.62, 6, 14, 48), paso(1.4, 'I', 1.4, 0.13, 1.4, 6, 0, 0), { ...paso(1.62, 'D', 1.2, -0.14, 1.06, 10, 30, 14), medio: 34 },
  ],
}, {
  abierto: true, n: 34,
  extra: (t, p) => {
    const q: Postura = { ...p }
    if (t < 0.85) return { ...q, pelvis: { ...p.pelvis, y: 0.73, inclina: 24 }, tronco: [6], cabeza: [-22], brazoI: { hombro: [-24, 12, 0], codo: 76, prono: 78, mano: 'corre' }, brazoD: { hombro: [26, 10, -8], codo: 84, prono: 78, mano: 'corre' } }
    if (t < 1.24) return { ...q, pelvis: { ...p.pelvis, inclina: 24 } }
    const b = senda([[1.24, 0], [1.56, 1], [1.7, 1], [2.2, 0]])(t)
    q.pelvis = { ...p.pelvis, y: 0.76 - 0.15 * b, inclina: 10 + 22 * b, gira: 0, ladea: 0 }
    q.tronco = [4 + 8 * b]
    q.cabeza = [-8 - 6 * b]
    if (t >= 1.5) Object.assign(q, manosBalon(0.0 - 0.06 * b, 0.3 - 0.05 * (1 - b)))
    else Object.assign(q, espera({}, 0.36))
    return q
  },
})
function manosBalon(y: number, z: number): Partial<Postura> {
  const { brazoI, brazoD } = paseA(0, z, y, 10, RB)
  return { brazoI, brazoD }
}
const suelto = (mano: Brazo): Postura => ({ sitio: { z: SB + 0.32, rumbo: 180 }, pierna: pisa(0.11, 0.05, { giro: 8 }), flexion: 6, brazoI: BRAZOS.caderas, brazoD: mano })
const coge: Brazo = { en: [-0.16, 1.16 + RB, 0.46], palma: [0, -1, 0], dedos: [0.1, -0.1, 1], codoHacia: [-0.6, -1, 0], mano: 'balon' }
const abre: Brazo = { en: [-0.2, 1.33, 0.44], palma: [0, -1, 0], dedos: [0, 0.1, 1], codoHacia: [-0.6, -1, 0], mano: 'plana' }

// ------------------------------------------------------------------ ida y vuelta, zigzag, escalera

const TI = 1.8
const giraIda = (t: number) => {
  const s = (x: number) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x))
  return 180 * (s((t - (TI - 0.24)) / 0.48) - s((t - (2 * TI - 0.24)) / 0.48) - s((t - (-0.24)) / 0.48) + 1) - 0
}
const idaVuelta = porRecorrido({ ...E.viva, alto: 0.775 }, {
  dur: TI * 2,
  en: (t) => ({ x: 0, z: -1.2 * Math.cos((Math.PI * t) / TI), rumbo: giraIda(t) }),
  pasos: ritmo(TI * 2, 14, 0.62),
}, { n: 48 })

const zZig = (t: number) => -0.6 + 1.95 * t
const DZ = 2.6
const zigzag = porRecorrido({ ...E.viva, alto: 0.775 }, {
  dur: DZ,
  en: (t) => {
    const z = zZig(t), a = (Math.PI * z) / 0.95
    return { x: 0.36 * Math.sin(a), z, rumbo: (Math.atan2((0.36 * Math.PI) / 0.95 * Math.cos(a), 1) * 180) / Math.PI * 0.8 }
  },
  pasos: [{ t: -0.12, lado: 'D', dura: 0.18 }, ...ritmo(DZ, 9, 0.62)] as Paso[],
}, { abierto: true, n: 44 })

/** Dos apoyos por cuadro de la escalera de coordinación. */
const CP = 0.42, N0 = 6, RT = 0.19
const zEsc = (i: number) => -0.95 + i * CP
const pasosEsc: Paso[] = []
for (let i = -1; i <= N0 + 1; i++) {
  const t = (i + 0.35) * RT * 2
  pasosEsc.push({ t, lado: 'I', dura: RT * 1.12, x: 0.085, z: zEsc(i) + 0.02, giro: 3, talon0: 22, talon1: 30 }, { t: t + RT, lado: 'D', dura: RT * 1.12, x: -0.085, z: zEsc(i) + 0.02, giro: 3, talon0: 22, talon1: 30 })
}
const DE = (N0 + 0.2) * RT * 2
const escalera2 = porRecorrido({ ...E.skipping, alto: 0.8, bote: 0.012, braceo: 40, inclina: 7 }, {
  dur: DE, en: (t) => ({ x: 0, z: zEsc((t / (RT * 2)) - 0.35 - 0.5) - 0.0, rumbo: 0 }), pasos: pasosEsc,
}, { abierto: true, huellas: 0.12, n: 26 })

// ------------------------------------------------------------------ velocidad gestual

const braceo = ciclo(0.42, 8, (x) => {
  const f = Math.cos(2 * Math.PI * x)
  const b = (q: number): Brazo => ({ hombro: [q * 56 - 2, 10, q > 0 ? -14 * q : 0], codo: 90 + q * 14, prono: 78, mano: 'corre' })
  return { piernaI: pisa(0.1, 0.14, { giro: 4 }), piernaD: pisa(-0.1, -0.12, { giro: 8, talon: 8 }), flexion: 20, apoyoEn: 'I', pelvis: { inclina: 8, gira: -5 * f }, tronco: [6, 0, 9 * f], cabeza: [-8, 0, -4 * f], brazoI: b(-f), brazoD: b(f) } as Postura
})

const pr = (p: Postura) => con(p, { pierna: undefined })
const paredPase: Cuadro[] = [
  k(0, pr(paseA(2, 0.2, -0.04, 22, RB))), k(0.2, pr(paseA(10, 0.34, -0.02, 18, RB))), k(0.27, pr(suelta(paseA(12, 0.4, -0.02, 18, RB), 0.44))),
  k(0.5, pr(espera(paseA(6, 0.36, -0.02, 20, RB)))), k(0.66, pr(paseA(4, 0.3, -0.03, 22, RB))),
]

const cicl = (id: string, quien: 'yaiza' | 'airam', e: Estilo, ciclos: number, nombre: string, resto: object = {}): Clip => {
  const c = enCinta(e, { ciclos })
  return solo(id, quien, c.dur, c.cuadros, [fase(0, nombre, 'ciclica')], { cinta: c.cinta, camara: { azimut: 68, elevacion: 6 }, poses: [0, e.paso * 0.62], ...resto })
}

export const VELOCIDAD: Clip[] = [
  solo('salida-aceleracion', 'airam', 2.2, salida, [
    fase(0, 'Listos: peso delante y mirada baja', 'isometrica'),
    fase(0.62, 'Empuja con fuerza, inclinando el cuerpo', 'concentrica'),
    fase(1.3, 'Incorpórate poco a poco y alarga la zancada', 'ciclica'),
  ], { corte: true, utileria: [{ tipo: 'linea', de: [-0.6, 0, 0.3], a: [0.6, 0, 0.3], color: 'blanco' }], camara: { azimut: 72, elevacion: 6, sigue: true }, poses: [0.4, 1.0, 1.9] }),
  solo('salida-espaldas', 'yaiza', 2.3, espaldas, [
    fase(0, 'De espaldas a la carrera, en posición de alerta', 'isometrica'),
    fase(0.74, 'A la señal, gira la cabeza y abre la cadera', 'transicion'),
    fase(1.14, 'Arranca con pasos cortos y rápidos', 'concentrica'),
  ], { corte: true, camara: { azimut: 60, elevacion: 8, sigue: true }, poses: [0.4, 1.02, 1.9] }),
  cicl('carrera-lanzada', 'airam', E.sprint, 2, 'Zancada amplia, tronco estable y rodilla alta'),
  cicl('skipping', 'yaiza', E.skipping, 2, 'Rodilla a la altura de la cadera y apoyo rápido de metatarso'),
  cicl('talones-gluteos', 'airam', E.talones, 2, 'Talón hacia el glúteo sin adelantar la rodilla'),
  cicl('tapping', 'yaiza', E.tapping, 4, 'Apoyos cortos y muy rápidos en posición baja', { camara: { azimut: 34, elevacion: 7 } }),
  solo('reaccion-colores', 'airam', T2 * 2, [...mediaColor, ...mediaColor.map((c) => ({ ...c, t: c.t + T2, p: espejo(c.p) }))], [
    fase(0, 'Espera la señal con las rodillas flexionadas', 'isometrica'),
    fase(0.36, 'Reacciona hacia el color indicado', 'concentrica'),
    fase(0.92, 'Frena, toca el cono y vuelve', 'excentrica'),
    fase(T2, 'Espera la nueva señal', 'isometrica'),
    fase(T2 + 0.36, 'Reacciona hacia el otro color', 'concentrica'),
    fase(T2 + 0.92, 'Frena, toca el cono y vuelve', 'excentrica'),
  ], { utileria: [{ tipo: 'cono', en: [0.98, 0, 0.62], color: 'amarillo' }, { tipo: 'cono', en: [-0.98, 0, 0.62], color: 'verde' }, { tipo: 'cono', en: [0, 0, 1.15], color: 'rojo' }], camara: { azimut: 8, elevacion: 14 }, poses: [0.1, 1.0] }),
  solo('ida-vuelta', 'yaiza', TI * 2, idaVuelta, [
    fase(0, 'Acelera hacia la línea', 'concentrica'),
    fase(TI * 0.62, 'Frena bajando la cadera', 'excentrica'),
    fase(TI * 0.94, 'Gira y vuelve a acelerar', 'concentrica'),
    fase(TI * 1.62, 'Frena bajando la cadera', 'excentrica'),
    fase(TI * 1.94, 'Gira y vuelve a acelerar', 'concentrica'),
  ], { utileria: [{ tipo: 'linea', de: [-0.55, 0, 1.42], a: [0.55, 0, 1.42], color: 'blanco' }, { tipo: 'linea', de: [-0.55, 0, -1.42], a: [0.55, 0, -1.42], color: 'blanco' }, { tipo: 'cono', en: [0.72, 0, 1.42], color: 'naranja' }, { tipo: 'cono', en: [0.72, 0, -1.42], color: 'naranja' }], camara: { azimut: 78, elevacion: 10 }, poses: [0.9, 1.8] }),
  solo('zigzag-conos', 'airam', DZ, zigzag, [fase(0, 'Baja la cadera y empuja con la pierna de fuera en cada cambio', 'ciclica')], {
    corte: true, utileria: Array.from({ length: 6 }, (_, i) => ({ tipo: 'cono' as const, en: [0, 0, -0.475 + 0.95 * i] as [number, number, number], color: i % 2 ? ('amarillo' as const) : ('naranja' as const) })),
    camara: { azimut: 38, elevacion: 13, sigue: true }, poses: [0.6, 1.1],
  }),
  solo('escalera-dos-apoyos', 'yaiza', DE, escalera2, [fase(0, 'Dos apoyos en cada cuadro, de metatarso y sin pisar', 'ciclica')], {
    corte: true, utileria: [{ tipo: 'escalera', en: [0, 0, zEsc(0) - CP / 2], peldanos: N0 }], camara: { azimut: 42, elevacion: 13 }, poses: [0.7, 1.2],
  }),
  solo('braceo-rapido', 'airam', 0.42, braceo, [fase(0, 'Brazos rápidos con codos a 90° y hombros sueltos', 'ciclica')], { camara: { azimut: 58, elevacion: 5 }, poses: [0, 0.21] }),
  solo('pases-pared', 'yaiza', 0.8, paredPase, [
    fase(0, 'Pasa con las dos manos', 'concentrica'),
    fase(0.27, 'Prepara las manos', 'transicion'),
    fase(0.5, 'Recibe amortiguando y repite', 'excentrica'),
  ], {
    utileria: [{ tipo: 'pared', en: [0, 0, 1.22], giro: 180 }, { tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manos' }, { t: 0.235, en: 'libre', p: [0, 1.14, 0.46] }, { t: 0.37, en: 'libre', p: [0, 1.18, 1.22 - RB] }, { t: 0.53, en: 'manos' }] }],
    camara: { azimut: 116, elevacion: 8 }, poses: [0, 0.3],
  }),
  pareja('toca-esquiva', DL, { cuadros: lanceA.map((c) => k(c.t, en(c.p, -G0))) }, { cuadros: lanceB.map((c) => k(c.t, en(c.p, G0, 180))) }, [
    fase(0, 'Posición de alerta, pies activos', 'isometrica'),
    fase(0.45, 'Quien ataca busca tocar la rodilla', 'concentrica'),
    fase(0.9, 'Vuelvan a la posición de alerta', 'excentrica'),
    fase(1.68, 'Cambio de papeles', 'concentrica'),
    fase(2.1, 'Vuelvan a la posición de alerta', 'excentrica'),
  ], { camara: { azimut: 80, elevacion: 8 }, poses: [0.1, 0.8] }),
  pareja('caida-balon', 2.6, { cuadros: caza }, { cuadros: [k(0, suelto(coge)), k(0.8, suelto(coge)), k(0.92, suelto(abre)), k(1.6, suelto(abre)), k(2.1, suelto({ hombro: [10, 12, 0], codo: 16, prono: 78 })), k(2.6, suelto({ hombro: [10, 12, 0], codo: 16, prono: 78 }))] }, [
    fase(0, 'Mira el balón y prepárate para salir', 'isometrica'),
    fase(0.82, 'Sale en cuanto cae', 'concentrica'),
    fase(1.4, 'Atrapa antes del segundo bote', 'excentrica'),
  ], {
    corte: true,
    utileria: [{ tipo: 'balon', radio: RB, vida: [{ t: 0, en: 'manoD2' }, { t: 0.82, en: 'libre', p: [0.16, 1.16, SB - 0.14] }, { t: 1.28, en: 'libre', p: [0.13, RB, SB - 0.08] }, { t: 1.56, en: 'manos' }] }],
    camara: { azimut: 78, elevacion: 8 }, poses: [0.4, 1.2, 1.6],
  }),
]

