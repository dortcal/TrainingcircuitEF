/** Lo que comparten varios cursos: qué músculos se suman en cada uno y las parejas que se estudian. */
import type { MusculoId } from '../musculos'
import type { Pareja } from './tipos'

/** Cada curso conserva los músculos del anterior y añade unos pocos. */
const suma = (antes: MusculoId[], ...nuevos: MusculoId[]) => [...antes, ...nuevos]
const p3: MusculoId[] = ['biceps', 'pectoral', 'abdominal', 'gluteoMayor', 'cuadriceps', 'gemelos']
const p4 = suma(p3, 'triceps', 'dorsal', 'isquiotibiales')
const p5 = suma(p4, 'deltoides', 'trapecio', 'erectores')
const p6 = suma(p5, 'oblicuos', 'aductores', 'tibialAnterior')
const e1 = suma(p6, 'antebrazo', 'gluteoMedio', 'soleo')
const e2 = suma(e1, 'psoasIliaco', 'romboides', 'serrato')
const e3 = suma(e2, 'transverso', 'manguito', 'peroneos')
const e4 = suma(e3, 'cuello', 'sartorio')
export const MUSCULOS_DE = { p3, p4, p5, p6, e1, e2, e3, e4 }

/** Para 2.º ciclo: qué hace cada músculo en una frase muy corta. */
export const SENCILLO: Partial<Record<MusculoId, string>> = {
  biceps: 'Dobla el codo.',
  triceps: 'Estira el codo.',
  pectoral: 'Lleva los brazos hacia delante, como al empujar o abrazar.',
  dorsal: 'Lleva los brazos hacia abajo y hacia atrás, como al trepar.',
  abdominal: 'Dobla el tronco hacia delante y lo mantiene firme.',
  gluteoMayor: 'Lleva la pierna hacia atrás y te ayuda a levantarte.',
  cuadriceps: 'Estira la rodilla, como al chutar.',
  isquiotibiales: 'Doblan la rodilla y llevan el talón hacia atrás.',
  gemelos: 'Te ponen de puntillas.',
}

const pareja = (accion: string, agonistas: MusculoId[], antagonistas: MusculoId[], ejercicio: string, plano = 1.12): Pareja => ({ accion, agonistas, antagonistas, ejercicio, plano })
export const PAREJA = {
  codoDobla: pareja('Doblar el codo', ['biceps'], ['triceps'], 'traccion-espaldera', 0.74),
  codoEstira: pareja('Estirar el codo', ['triceps'], ['biceps'], 'flexiones-inclinadas'),
  rodillaDobla: pareja('Doblar la rodilla', ['isquiotibiales'], ['cuadriceps'], 'talones-gluteos'),
  rodillaEstira: pareja('Estirar la rodilla', ['cuadriceps'], ['isquiotibiales'], 'subir-bajar-banco'),
  puntillas: pareja('Ponerse de puntillas', ['gemelos', 'soleo'], ['tibialAnterior'], 'elevacion-gemelos'),
  puntillasGemelos: pareja('Ponerse de puntillas', ['gemelos'], ['tibialAnterior'], 'elevacion-gemelos'),
  puntaArriba: pareja('Levantar la punta del pie', ['tibialAnterior'], ['gemelos', 'soleo'], 'puntas-pared'),
  troncoDobla: pareja('Doblar el tronco hacia delante', ['abdominal'], ['erectores'], 'encogimiento'),
  troncoEstira: pareja('Extender el tronco', ['erectores'], ['abdominal'], 'superman'),
  caderaDobla: pareja('Subir la rodilla (flexión de cadera)', ['psoasIliaco'], ['gluteoMayor'], 'skipping'),
  caderaEstira: pareja('Llevar el muslo atrás (extensión de cadera)', ['gluteoMayor', 'isquiotibiales'], ['psoasIliaco'], 'puente-gluteos'),
  caderaAbre: pareja('Separar la pierna (abducción de cadera)', ['gluteoMedio'], ['aductores'], 'desplazamiento-lateral', 0.86),
  empuja: pareja('Empujar hacia delante', ['pectoral', 'triceps'], ['dorsal', 'biceps'], 'pase-pecho-medicinal'),
  tira: pareja('Tirar hacia el cuerpo', ['dorsal', 'biceps'], ['pectoral', 'triceps'], 'remo-pica'),
}
