import type { EtapaId } from '../etapas'
import type { Formato, FormatoId } from './tipos'

export const FORMATOS: Formato[] = [
  {
    id: 'estaciones', nombre: 'Por estaciones', resumen: 'Cada grupo en una estación y todos cambian a la señal.',
    como: 'La clase se reparte en grupos. Cada grupo trabaja en una estación y, a la señal, todos pasan a la siguiente.',
    cuando: 'Para clases completas y circuitos con material repartido por la pista.',
    medida: 'tiempo', organizacion: 'rotacion', turnos: 1, rondas: 1, descansoRonda: 90, trabajo: 1.2, descanso: 1,
  },
  {
    id: 'tiempo', nombre: 'Por tiempo', resumen: 'Mismo trabajo y mismo descanso en todas las estaciones.',
    como: 'Un cronómetro marca trabajo y descanso iguales para todo el circuito. Cada persona hace las repeticiones que le salgan bien.',
    cuando: 'Para que cada persona trabaje a su nivel sin comparar repeticiones.',
    medida: 'tiempo', organizacion: 'rotacion', turnos: 1, rondas: 2, descansoRonda: 90, trabajo: 1, descanso: 1,
  },
  {
    id: 'repeticiones', nombre: 'Por repeticiones', resumen: 'Cada persona completa las repeticiones a su ritmo.',
    como: 'Cada estación tiene un número de repeticiones. Al terminarlas con buena técnica se descansa y se pasa a la siguiente.',
    cuando: 'Para cuidar la técnica y evitar las prisas.',
    medida: 'repeticiones', organizacion: 'simultaneo', turnos: 1, rondas: 2, descansoRonda: 90, trabajo: 1, descanso: 0.8,
  },
  {
    id: 'intervalico', nombre: 'Interválico', resumen: 'Trabajo corto e intenso con descansos largos.',
    como: 'Tramos breves a buen ritmo y descansos iguales o más largos, repetidos varias veces.',
    cuando: 'Para resistencia y velocidad: el descanso permite repetir con calidad.',
    medida: 'tiempo', organizacion: 'simultaneo', turnos: 1, rondas: 3, descansoRonda: 120, trabajo: 0.7, descanso: 1.4,
  },
  {
    id: 'parejas', nombre: 'Por parejas', resumen: 'Una persona trabaja, la otra observa y ayuda; después cambian.',
    como: 'En cada estación hay dos turnos. Quien no trabaja mira la técnica y da una sola indicación útil.',
    cuando: 'Para aprender a observar, corregir con respeto y descansar de forma activa.',
    medida: 'tiempo', organizacion: 'rotacion', turnos: 2, rondas: 1, descansoRonda: 90, trabajo: 0.9, descanso: 0.8,
  },
  {
    id: 'cooperativo', nombre: 'Cooperativo', resumen: 'El equipo suma sus repeticiones para lograr un reto común.',
    como: 'Cada estación tiene un reto total. El equipo decide cómo repartirlo: cada persona aporta lo que puede.',
    cuando: 'Para que todas las personas cuenten, tengan el nivel que tengan.',
    medida: 'libre', organizacion: 'rotacion', turnos: 1, reto: true, rondas: 1, descansoRonda: 90, trabajo: 1.4, descanso: 1,
  },
  {
    id: 'combinado', nombre: 'Combinado', resumen: 'Cada estación con su propia medida: tiempo o repeticiones.',
    como: 'Mezcla estaciones por tiempo y por repeticiones, y también ejercicios de distintas capacidades.',
    cuando: 'Para diseños con experiencia previa.',
    medida: 'libre', organizacion: 'rotacion', turnos: 1, rondas: 1, descansoRonda: 90, trabajo: 1.2, descanso: 1,
  },
]
export const FORMATO = Object.fromEntries(FORMATOS.map((f) => [f.id, f])) as Record<FormatoId, Formato>

/** Pauta prudente de trabajo y descanso, en segundos, para empezar a diseñar en cada etapa. */
export const PAUTA: Record<EtapaId, { trabajo: number; descanso: number }> = {
  ciclo2: { trabajo: 20, descanso: 25 },
  ciclo3: { trabajo: 25, descanso: 25 },
  eso1: { trabajo: 30, descanso: 25 },
  eso2: { trabajo: 35, descanso: 25 },
}
/** Segundos para cambiar los papeles en el formato por parejas. */
export const CAMBIO_TURNO = 5
export const a5 = (s: number) => Math.max(5, Math.round(s / 5) * 5)

export const etapaDosis = (e: EtapaId): 'primaria' | 'eso' => (e.startsWith('eso') ? 'eso' : 'primaria')
