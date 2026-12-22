/**
 * Grupos musculares. El identificador coincide con las piezas del modelo anatómico: `grupo` incluye todas las
 * que empiezan por `grupo.`, y una referencia `grupo.parte` señala solo esa pieza.
 */
export type MusculoId =
  | 'pectoral' | 'deltoides' | 'manguito' | 'serrato' | 'biceps' | 'triceps' | 'antebrazo'
  | 'trapecio' | 'romboides' | 'dorsal' | 'erectores' | 'cuello'
  | 'abdominal' | 'oblicuos' | 'transverso'
  | 'psoasIliaco' | 'gluteoMayor' | 'gluteoMedio' | 'aductores'
  | 'cuadriceps' | 'sartorio' | 'isquiotibiales'
  | 'gemelos' | 'soleo' | 'tibialAnterior' | 'peroneos'

/** Grupo completo o una de sus piezas. */
export type MusculoRef = MusculoId | `${MusculoId}.${string}`

export type RegionId = 'hombro' | 'brazo' | 'espalda' | 'tronco' | 'cadera' | 'muslo' | 'pierna'

export interface Region {
  id: RegionId
  nombre: string
  /** Punto de mira y acercamiento del modelo. */
  mira: [number, number, number]
  zoom: number
}

export const REGIONES: Region[] = [
  { id: 'hombro', nombre: 'Pecho y hombro', mira: [0, 1.17, 0], zoom: 2.1 },
  { id: 'brazo', nombre: 'Brazo y antebrazo', mira: [0, 1.05, 0], zoom: 1.7 },
  { id: 'espalda', nombre: 'Espalda y cuello', mira: [0, 1.14, 0], zoom: 1.9 },
  { id: 'tronco', nombre: 'Abdomen', mira: [0, 0.98, 0], zoom: 2.2 },
  { id: 'cadera', nombre: 'Cadera', mira: [0, 0.78, 0], zoom: 2.2 },
  { id: 'muslo', nombre: 'Muslo', mira: [0, 0.62, 0], zoom: 2 },
  { id: 'pierna', nombre: 'Pierna y tobillo', mira: [0, 0.26, 0], zoom: 2.2 },
]

export interface Musculo {
  id: MusculoId
  nombre: string
  /** Para listas y etiquetas pequeñas. */
  corto: string
  region: RegionId
  donde: string
  funcion: string
  cadaDia: string
  /** Azimut desde el que mejor se ve en el modelo. */
  vista: number
  profundo?: boolean
}

export const MUSCULOS: Musculo[] = [
  { id: 'pectoral', nombre: 'Pectoral mayor', corto: 'Pectoral', region: 'hombro', donde: 'En la parte delantera del pecho, desde la clavícula y el esternón hasta el brazo.', funcion: 'Acerca el brazo al cuerpo y lo lleva hacia delante.', cadaDia: 'Empujar una puerta, abrazar o pasar un balón desde el pecho.', vista: 12 },
  { id: 'deltoides', nombre: 'Deltoides', corto: 'Deltoides', region: 'hombro', donde: 'Cubre el hombro como una hombrera. Tiene una parte delantera, una lateral y una posterior.', funcion: 'Levanta el brazo hacia delante, hacia el lado y hacia atrás.', cadaDia: 'Levantar la mano en clase o colocar algo en una estantería.', vista: 52 },
  { id: 'manguito', nombre: 'Manguito rotador', corto: 'Manguito rotador', region: 'hombro', donde: 'Cuatro músculos pequeños y profundos que rodean el hombro.', funcion: 'Centra y estabiliza el hombro mientras el brazo se mueve, y lo hace girar.', cadaDia: 'Lanzar, peinarte o ponerte la mochila.', vista: 165, profundo: true },
  { id: 'serrato', nombre: 'Serrato anterior', corto: 'Serrato', region: 'hombro', donde: 'En el costado, sobre las costillas, por debajo de la axila.', funcion: 'Pega el omóplato a las costillas y lo adelanta al empujar.', cadaDia: 'Empujar el suelo en una plancha o alargar el brazo para alcanzar algo.', vista: 62 },
  { id: 'biceps', nombre: 'Bíceps y braquial', corto: 'Bíceps', region: 'brazo', donde: 'En la parte delantera del brazo.', funcion: 'Doblan el codo. El bíceps también gira la palma hacia arriba.', cadaDia: 'Acercarte un vaso a la boca o levantar la mochila.', vista: 24 },
  { id: 'triceps', nombre: 'Tríceps', corto: 'Tríceps', region: 'brazo', donde: 'En la parte posterior del brazo.', funcion: 'Estira el codo.', cadaDia: 'Empujar, lanzar o levantarte de una silla con las manos.', vista: 150 },
  { id: 'antebrazo', nombre: 'Músculos del antebrazo', corto: 'Antebrazo', region: 'brazo', donde: 'Entre el codo y la muñeca, por delante y por detrás.', funcion: 'Mueven la muñeca y los dedos y permiten agarrar.', cadaDia: 'Escribir, sujetar una comba o colgarte de una barra.', vista: 35 },
  { id: 'trapecio', nombre: 'Trapecio', corto: 'Trapecio', region: 'espalda', donde: 'Desde la nuca hasta media espalda y hacia los hombros, en forma de rombo.', funcion: 'Eleva, junta y baja los omóplatos.', cadaDia: 'Encogerte de hombros o sujetar una bolsa.', vista: 180 },
  { id: 'romboides', nombre: 'Romboides', corto: 'Romboides', region: 'espalda', donde: 'Entre la columna y los omóplatos, debajo del trapecio.', funcion: 'Acercan los omóplatos a la columna.', cadaDia: 'Tirar de algo hacia ti o sacar pecho al sentarte.', vista: 180, profundo: true },
  { id: 'dorsal', nombre: 'Dorsal ancho y redondo mayor', corto: 'Dorsal', region: 'espalda', donde: 'En los lados de la espalda, desde la zona lumbar hasta el brazo.', funcion: 'Lleva el brazo hacia abajo y hacia atrás.', cadaDia: 'Trepar, remar o tirar de una cuerda.', vista: 158 },
  { id: 'erectores', nombre: 'Erectores de la columna', corto: 'Erectores', region: 'espalda', donde: 'Dos columnas de músculo a cada lado de la espalda, de la pelvis a la nuca.', funcion: 'Mantienen la espalda erguida y la enderezan.', cadaDia: 'Sentarte bien o recoger algo del suelo con la espalda recta.', vista: 180 },
  { id: 'cuello', nombre: 'Músculos del cuello', corto: 'Cuello', region: 'espalda', donde: 'Alrededor del cuello, por delante y por detrás.', funcion: 'Sujetan la cabeza y la mueven en todas las direcciones.', cadaDia: 'Mirar a los lados antes de cruzar.', vista: 40 },
  { id: 'abdominal', nombre: 'Recto abdominal', corto: 'Abdominal', region: 'tronco', donde: 'En el centro del abdomen, desde las costillas hasta el pubis.', funcion: 'Acerca las costillas a la pelvis y evita que la espalda se arquee.', cadaDia: 'Levantarte de la cama o mantener una plancha.', vista: 8 },
  { id: 'oblicuos', nombre: 'Oblicuos', corto: 'Oblicuos', region: 'tronco', donde: 'En los lados del abdomen, con las fibras en diagonal.', funcion: 'Giran e inclinan el tronco y evitan que gire cuando no debe.', cadaDia: 'Lanzar, golpear un balón o llevar una bolsa en una sola mano.', vista: 42 },
  { id: 'transverso', nombre: 'Transverso del abdomen', corto: 'Transverso', region: 'tronco', donde: 'La capa más profunda del abdomen. Lo rodea como una faja.', funcion: 'Da estabilidad al tronco antes de mover brazos y piernas.', cadaDia: 'Se activa al toser, al reír o justo antes de cargar peso.', vista: 24, profundo: true },
  { id: 'psoasIliaco', nombre: 'Psoas ilíaco', corto: 'Psoas ilíaco', region: 'cadera', donde: 'Profundo, desde la zona lumbar y la pelvis hasta el fémur.', funcion: 'Sube la rodilla hacia el pecho.', cadaDia: 'Subir escaleras o correr con la rodilla alta.', vista: 14, profundo: true },
  { id: 'gluteoMayor', nombre: 'Glúteo mayor', corto: 'Glúteo mayor', region: 'cadera', donde: 'En la parte posterior de la cadera. Es uno de los músculos más grandes del cuerpo.', funcion: 'Estira la cadera: lleva el muslo hacia atrás.', cadaDia: 'Levantarte de una silla, subir cuestas o saltar.', vista: 168 },
  { id: 'gluteoMedio', nombre: 'Glúteo medio y tensor', corto: 'Glúteo medio', region: 'cadera', donde: 'En el lateral de la cadera.', funcion: 'Separa la pierna y mantiene la pelvis nivelada cuando te apoyas en un solo pie.', cadaDia: 'Caminar: trabaja en cada paso para que la cadera no se caiga.', vista: 96 },
  { id: 'aductores', nombre: 'Aductores', corto: 'Aductores', region: 'cadera', donde: 'En la cara interna del muslo.', funcion: 'Acercan una pierna a la otra.', cadaDia: 'Sentarte en una bici o frenar un desplazamiento lateral.', vista: 8 },
  { id: 'cuadriceps', nombre: 'Cuádriceps', corto: 'Cuádriceps', region: 'muslo', donde: 'En la parte delantera del muslo. Lo forman cuatro porciones.', funcion: 'Estira la rodilla. Una de sus porciones también ayuda a subir el muslo.', cadaDia: 'Chutar, bajar escaleras o levantarte del suelo.', vista: 14 },
  { id: 'sartorio', nombre: 'Sartorio', corto: 'Sartorio', region: 'muslo', donde: 'Una cinta larga que cruza el muslo por delante, de la cadera a la cara interna de la rodilla.', funcion: 'Ayuda a doblar y girar la cadera y a doblar la rodilla.', cadaDia: 'Sentarte con las piernas cruzadas.', vista: 22 },
  { id: 'isquiotibiales', nombre: 'Isquiotibiales', corto: 'Isquiotibiales', region: 'muslo', donde: 'En la parte posterior del muslo.', funcion: 'Doblan la rodilla y ayudan a estirar la cadera.', cadaDia: 'Correr: frenan la pierna en cada zancada.', vista: 172 },
  { id: 'gemelos', nombre: 'Gemelos', corto: 'Gemelos', region: 'pierna', donde: 'En la parte posterior de la pierna. Dan forma a la pantorrilla.', funcion: 'Elevan el talón y ayudan a doblar la rodilla.', cadaDia: 'Ponerte de puntillas o saltar.', vista: 176 },
  { id: 'soleo', nombre: 'Sóleo', corto: 'Sóleo', region: 'pierna', donde: 'Debajo de los gemelos.', funcion: 'Eleva el talón, sobre todo con la rodilla flexionada, y mantiene la postura de pie.', cadaDia: 'Estar de pie y caminar mucho rato.', vista: 140 },
  { id: 'tibialAnterior', nombre: 'Tibial anterior', corto: 'Tibial anterior', region: 'pierna', donde: 'En la parte delantera de la pierna, junto a la espinilla.', funcion: 'Levanta la punta del pie.', cadaDia: 'Evita que tropieces al caminar.', vista: 22 },
  { id: 'peroneos', nombre: 'Peroneos', corto: 'Peroneos', region: 'pierna', donde: 'En el lateral de la pierna.', funcion: 'Estabilizan el tobillo y llevan la planta del pie hacia fuera.', cadaDia: 'Caminar por un terreno irregular.', vista: 100 },
]

export const MUS = Object.fromEntries(MUSCULOS.map((m) => [m.id, m])) as Record<MusculoId, Musculo>
export const REG = Object.fromEntries(REGIONES.map((r) => [r.id, r])) as Record<RegionId, Region>
export const grupoDe = (r: MusculoRef): MusculoId => r.split('.')[0] as MusculoId
/** ¿La pieza del modelo pertenece a la referencia? */
export const incluye = (r: MusculoRef, pieza: string) => pieza === r || pieza.startsWith(r + '.')

const PIEZAS: Record<string, string> = {
  'pectoral.clavicular': 'Pectoral (parte alta)', 'pectoral.esternal': 'Pectoral (parte media y baja)',
  'deltoides.anterior': 'Deltoides anterior', 'deltoides.medio': 'Deltoides lateral', 'deltoides.posterior': 'Deltoides posterior',
  'trapecio.superior': 'Trapecio superior', 'trapecio.medio': 'Trapecio medio', 'trapecio.inferior': 'Trapecio inferior',
  'antebrazo.flexores': 'Flexores del antebrazo', 'antebrazo.extensores': 'Extensores del antebrazo',
  'cuadriceps.rectoFemoral': 'Recto femoral (cuádriceps)', 'cuadriceps.vastos': 'Vastos (cuádriceps)',
  'cuello.flexores': 'Flexores del cuello', 'cuello.extensores': 'Extensores del cuello',
  'manguito.externos': 'Manguito rotador (rotadores externos)', 'gluteoMedio.tensor': 'Tensor de la fascia lata',
}
export const nombreMusculo = (r: MusculoRef) => PIEZAS[r] ?? MUS[grupoDe(r)].corto
