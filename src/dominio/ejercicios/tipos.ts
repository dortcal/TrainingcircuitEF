/** Ficha de un ejercicio. El identificador es también el de su animación. */
import type { CapacidadId, SubId } from '../capacidades'
import type { EtapaId } from '../etapas'
import type { MaterialId } from '../materiales'
import type { MusculoRef } from '../musculos'

/** Familia de movimiento: sirve para detectar estaciones demasiado parecidas y proponer alternativas. */
export type Patron =
  | 'dominante-rodilla' | 'dominante-cadera' | 'empuje' | 'traccion' | 'tronco-estable' | 'tronco-dinamico' | 'pantorrilla'
  | 'salto' | 'lanzamiento' | 'carrera' | 'reaccion' | 'cambio-direccion' | 'pies-rapidos' | 'cuadrupedia' | 'comba' | 'cardio-sitio'
  | 'manejo-balon' | 'equilibrio-estatico' | 'equilibrio-dinamico' | 'ritmo' | 'oposicion'
  | 'estirar-pierna' | 'estirar-cadera' | 'estirar-tronco' | 'movilidad-hombro' | 'movilidad-columna' | 'movilidad-cadera' | 'movilidad-tobillo'

export type Nivel = 1 | 2 | 3

export interface MaterialNecesario {
  id: MaterialId
  n: number
  /** Cantidad por cada persona que trabaja a la vez o para toda la estación. */
  por: 'persona' | 'puesto'
  opcional?: boolean
}

export interface Dosis {
  por: 'tiempo' | 'repeticiones'
  /** Intervalo orientativo en segundos o repeticiones. */
  primaria: [number, number]
  eso: [number, number]
  porLado?: boolean
  nota?: string
}

export interface Ejercicio {
  id: string
  nombre: string
  capacidad: CapacidadId
  tambien: CapacidadId[]
  sub: SubId[]
  patron: Patron
  resumen: string
  objetivo: string
  inicio: string
  pasos: string[]
  final: string
  claves: string[]
  errores: { error: string; mejora: string }[]
  /** Músculos que más trabajan. Puede quedar vacío en los estiramientos. */
  principales: MusculoRef[]
  /** Músculos que ayudan o sujetan la postura. */
  secundarios: MusculoRef[]
  /** Músculos que se alargan a propósito: se muestran aparte porque no están haciendo fuerza. */
  estira: MusculoRef[]
  material: MaterialNecesario[]
  /** Metros que ocupa un puesto de trabajo, con su margen de seguridad. */
  espacio: { largo: number; ancho: number; nota?: string }
  personas: 1 | 2
  nivel: Nivel
  etapas: EtapaId[]
  /** 1 suave, 2 medio, 3 alto: exigencia para la respiración y el corazón. */
  esfuerzo: 1 | 2 | 3
  /** 0 sin saltos, 1 apoyos rápidos o saltos bajos, 2 saltos con recepción exigente. */
  impacto: 0 | 1 | 2
  dosis: Dosis
  facil: string[]
  dificil: string[]
  adapta: string[]
  seguridad: string[]
}

// ---------------------------------------------------------------- escritura compacta de las fichas

type Entrada = Omit<Ejercicio, 'id' | 'tambien' | 'errores' | 'estira' | 'material' | 'espacio' | 'personas' | 'etapas'> & {
  tambien?: CapacidadId[]
  estira?: MusculoRef[]
  /** Pares error / cómo mejorarlo. */
  errores: [string, string][]
  material?: ([MaterialId, number, 'persona' | 'puesto'] | [MaterialId, number, 'persona' | 'puesto', 'opcional'])[]
  espacio: [number, number, string?]
  personas?: 1 | 2
  /** Primera etapa para la que se recomienda. */
  desde: EtapaId
}

const ETAPAS: EtapaId[] = ['ciclo2', 'ciclo3', 'eso1', 'eso2']

export function ficha(id: string, e: Entrada): Ejercicio {
  const { desde, errores, material, espacio, personas, tambien, estira, ...r } = e
  return {
    id, ...r,
    tambien: tambien ?? [],
    estira: estira ?? [],
    errores: errores.map(([error, mejora]) => ({ error, mejora })),
    material: (material ?? []).map(([m, n, por, o]) => ({ id: m, n, por, ...(o ? { opcional: true } : {}) })),
    espacio: { largo: espacio[0], ancho: espacio[1], ...(espacio[2] ? { nota: espacio[2] } : {}) },
    personas: personas ?? 1,
    etapas: ETAPAS.slice(ETAPAS.indexOf(desde)),
  }
}
