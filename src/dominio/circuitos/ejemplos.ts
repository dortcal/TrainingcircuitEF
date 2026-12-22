/** Circuitos de ejemplo. Se abren para estudiarlos, y se copian para cambiarlos: el original nunca se modifica. */
import type { CapacidadId } from '../capacidades'
import { EJ } from '../ejercicios'
import type { EtapaId } from '../etapas'
import { FORMATO } from './formatos'
import { nuevoCircuito, pautaPara } from './operaciones'
import type { Circuito, Estacion, FormatoId } from './tipos'

export type GrupoEjemplos = 'inicio' | 'capacidad' | 'medios' | 'compania'
/** Orden y título con que se enseñan los ejemplos. */
export const GRUPOS: { id: GrupoEjemplos; titulo: string; texto: string }[] = [
  { id: 'inicio', titulo: 'Para empezar', texto: 'Si es la primera vez que diseñan un circuito, miren este.' },
  { id: 'capacidad', titulo: 'Según la capacidad que quieran trabajar', texto: '' },
  { id: 'medios', titulo: 'Según lo que tengan a mano', texto: '' },
  { id: 'compania', titulo: 'Para hacer en pareja o en equipo', texto: '' },
]

export interface Plantilla {
  id: string
  grupo: GrupoEjemplos
  nombre: string
  /** Objetivo por el que se busca en la lista. */
  tema: string
  /** Decisiones de diseño, para aprender mirando cómo está hecho. */
  porque: string[]
  /** Propuestas para modificarlo. */
  retos: string[]
  circuito: Circuito
}

interface Entrada {
  id: string
  grupo: GrupoEjemplos
  nombre: string
  tema: string
  etapa: EtapaId
  objetivo: string
  capacidades: CapacidadId[]
  formato: FormatoId
  estaciones: (string | [string, Partial<Estacion>])[]
  comun?: Partial<Estacion>
  datos?: Partial<Circuito>
  instrucciones: string
  porque: string[]
  retos: string[]
}

const FECHA = '2026-12-22T00:00:00.000Z'

function plantilla(e: Entrada): Plantilla {
  const f = FORMATO[e.formato]
  const estaciones = e.estaciones.map((x, i): Estacion => {
    const [ejercicio, propio] = typeof x === 'string' ? [x, {}] : x
    return {
      id: `${e.id}-${i + 1}`, ejercicio, ...pautaPara(EJ.get(ejercicio)!, e.formato, e.etapa), personas: 4, notas: '',
      ...e.comun, ...propio,
    }
  })
  return {
    id: e.id, grupo: e.grupo, nombre: e.nombre, tema: e.tema, porque: e.porque, retos: e.retos,
    circuito: nuevoCircuito({
      id: `ejemplo-${e.id}`, nombre: e.nombre, etapa: e.etapa, objetivo: e.objetivo, capacidades: e.capacidades, formato: e.formato,
      organizacion: f.organizacion, rondas: f.rondas, descansoRonda: f.descansoRonda, instrucciones: e.instrucciones,
      creado: FECHA, modificado: FECHA, estaciones, ...e.datos,
    }),
  }
}

export const EJEMPLOS: Plantilla[] = [
  plantilla({
    id: 'fuerza-resistencia', grupo: 'capacidad', nombre: 'Aguanta con técnica', tema: 'Fuerza resistencia', etapa: 'ciclo3',
    objetivo: 'Repetir movimientos de fuerza con buena técnica durante varios minutos, sin buscar el máximo.',
    capacidades: ['fuerza'], formato: 'tiempo',
    estaciones: ['sentadilla', 'flexiones-inclinadas', 'plancha-frontal', 'puente-gluteos', 'traccion-espaldera', 'bicho-muerto'],
    datos: { rondas: 2 },
    instrucciones: 'Empiecen despacio. Si la postura cambia, paren unos segundos y sigan. En cada estación hay una versión más sencilla a la vista.',
    porque: [
      'Alterna piernas, brazos y tronco: mientras una zona trabaja, la otra se recupera.',
      'Incluye un ejercicio de empujar y otro de tirar para equilibrar el hombro.',
      'Se trabaja por tiempo, así cada persona hace las repeticiones que le salen bien.',
    ],
    retos: ['Cambien una estación sin repetir la zona del cuerpo de la anterior.', '¿Qué estación quitarían si no hubiera espalderas y qué pondrían en su lugar?'],
  }),
  plantilla({
    id: 'resistencia-aerobica', grupo: 'capacidad', nombre: 'A ritmo constante', tema: 'Resistencia aeróbica', etapa: 'ciclo3',
    objetivo: 'Mantener un esfuerzo medio que permita hablar con frases cortas durante todo el circuito.',
    capacidades: ['resistencia'], formato: 'tiempo',
    estaciones: ['saltos-tijera', 'relevo-balon', 'subir-bajar-banco', 'marcha-activa', 'desplazamiento-lateral', 'boxeo-sombra'],
    comun: { trabajo: 35, descanso: 25 }, datos: { rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'Elijan un ritmo que puedan mantener hasta el final. Prueba rápida: si no pueden decir una frase, aflojen.',
    porque: [
      'Todos los ejercicios mueven grupos musculares grandes, que es lo que hace trabajar al corazón y a los pulmones.',
      'La marcha activa, a mitad del recorrido, permite recuperar sin parar.',
      'El descanso es más corto que el trabajo para que el esfuerzo no se interrumpa del todo.',
    ],
    retos: ['Midan las pulsaciones al acabar cada ronda y compárenlas.', 'Conviertan el circuito en interválico: ¿qué cambia en los tiempos?'],
  }),
  plantilla({
    id: 'velocidad-reaccion', grupo: 'capacidad', nombre: 'A la señal', tema: 'Velocidad y reacción', etapa: 'ciclo3',
    objetivo: 'Responder lo antes posible a una señal y mover el cuerpo a la máxima velocidad durante muy poco tiempo.',
    capacidades: ['velocidad'], formato: 'intervalico',
    estaciones: ['salida-aceleracion', 'caida-balon', 'escalera-dos-apoyos', 'reaccion-colores', 'pases-pared', 'zigzag-conos'],
    comun: { trabajo: 20, descanso: 45 },
    datos: { organizacion: 'rotacion', rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'Cada intento, al máximo. Entre intentos, caminen y respiren. Si ya no salen rápido, descansen una vez más.',
    porque: [
      'El descanso dura más del doble que el trabajo: sin recuperación no hay velocidad.',
      'Las señales cambian: una palmada, un color o un balón que cae.',
      'Las carreras se separan con estaciones de manos y de apoyos rápidos para llegar con piernas frescas.',
    ],
    retos: ['Inventen una señal nueva que nadie pueda adivinar.', 'Reduzcan el descanso a la mitad y observen qué pasa con la velocidad.'],
  }),
  plantilla({
    id: 'agilidad-coordinacion', grupo: 'capacidad', nombre: 'Pies listos, manos listas', tema: 'Agilidad y coordinación', etapa: 'ciclo2',
    objetivo: 'Controlar pies y manos a la vez y cambiar de dirección con el cuerpo equilibrado.',
    capacidades: ['agilidad', 'coordinacion'], formato: 'estaciones',
    estaciones: ['carrera-aros', 'bote-alterno', 'vallas-rodilla-alta', 'lanza-palmada', 'roba-peto', 'toques-cruzados'],
    datos: { rondas: 2 },
    instrucciones: 'Primero bien, después rápido. Quien espera cuenta en voz alta el ritmo de los apoyos.',
    porque: [
      'Las estaciones de carrera se alternan con otras de manos, casi sin desplazarse.',
      'Todo el material es ligero y se monta en pocos minutos.',
      'En la quinta estación hay que decidir según lo que haga la otra persona.',
    ],
    retos: ['Añadan un segundo balón en la estación de lanzamientos.', 'Creen una nueva secuencia de apoyos para los aros y enséñenla.'],
  }),
  plantilla({
    id: 'movilidad-flexibilidad', grupo: 'capacidad', nombre: 'Cuerpo suelto', tema: 'Movilidad y flexibilidad', etapa: 'ciclo3',
    objetivo: 'Mover las articulaciones en toda su amplitud y estirar con calma, sin dolor y respirando.',
    capacidades: ['movilidad', 'flexibilidad'], formato: 'estaciones',
    estaciones: ['gato-vaca', 'circulos-brazos', 'sentadilla-profunda', 'psoas-zancada', 'isquios-sentado', 'postura-nino'],
    comun: { trabajo: 40, descanso: 20 }, datos: { rondas: 2 },
    instrucciones: 'Lleguen hasta notar tensión suave, nunca dolor. Suelten el aire al estirar. En los ejercicios de un lado, cambien a la mitad.',
    porque: [
      'Empieza con movimientos lentos y termina con estiramientos mantenidos.',
      'Recorre todo el cuerpo: columna, hombros, caderas y piernas.',
      'El trabajo es suave, por eso el tiempo de cada estación puede ser más largo.',
    ],
    retos: ['¿Qué dos estaciones usarían para la vuelta a la calma de otro circuito?', 'Busquen un estiramiento para la musculatura que más usan en su deporte.'],
  }),
  plantilla({
    id: 'autocargas', grupo: 'medios', nombre: 'Solo tu cuerpo', tema: 'Autocargas, sin material', etapa: 'eso1',
    objetivo: 'Entrenar la fuerza en cualquier sitio usando el propio peso y ajustando la dificultad.',
    capacidades: ['fuerza'], formato: 'repeticiones',
    estaciones: ['sentadilla', 'flexiones', 'elevacion-gemelos', 'gusano', 'zancada-lateral', 'plancha-choque'],
    datos: { organizacion: 'rotacion', rondas: 2 },
    instrucciones: 'Cada persona elige la versión que puede hacer con buena técnica. Al terminar las repeticiones, descanso activo hasta la señal.',
    porque: [
      'No necesita material: sirve para el patio, un parque o casa.',
      'Las repeticiones fijas quitan la prisa y permiten cuidar la técnica.',
      'La última estación es en pareja para cerrar cada ronda con otra persona.',
    ],
    retos: ['Preparen tres niveles para la misma estación.', 'Cambien las repeticiones por tiempo. ¿Qué versión les parece más justa?'],
  }),
  plantilla({
    id: 'material-escolar', grupo: 'medios', nombre: 'El almacén en la pista', tema: 'Con material escolar', etapa: 'ciclo3',
    objetivo: 'Usar el material del centro para trabajar fuerza, resistencia y coordinación en un mismo circuito.',
    capacidades: ['fuerza', 'resistencia', 'coordinacion'], formato: 'estaciones',
    estaciones: ['subir-bajar-banco', 'giro-balon', 'rayuela-aros', 'flexiones-inclinadas', 'comba-basica', 'superman', 'bote-carrera', 'bicho-muerto'],
    comun: { personas: 3 }, datos: { rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'Cada grupo monta y revisa su estación antes de empezar, y la recoge al terminar.',
    porque: [
      'Bancos y colchonetas se usan en dos estaciones: menos material que mover.',
      'Después de cada estación intensa llega una de fuerza más tranquila.',
      'Los grupos son de tres personas para que nadie espere mucho.',
    ],
    retos: ['Rehagan el circuito con solo tres tipos de material.', 'Dibujen el plano de montaje y repartan responsables.'],
  }),
  plantilla({
    id: 'observo-ayudo', grupo: 'compania', nombre: 'Observo y ayudo', tema: 'Por parejas: una trabaja y otra observa', etapa: 'eso1',
    objetivo: 'Reconocer una buena técnica en otra persona y dar una indicación útil y respetuosa.',
    capacidades: ['fuerza', 'equilibrio'], formato: 'parejas',
    estaciones: ['sentadilla', 'plancha-frontal', 'avion', 'flexiones-rodillas', 'estrella', 'traccion-espaldera'],
    datos: { rondas: 2 },
    instrucciones: 'Quien observa mira solo una clave de la ficha y la comenta al cambiar de turno: primero lo que sale bien y después una mejora.',
    porque: [
      'Hay dos turnos en cada estación. Observar también enseña, y además es descanso.',
      'Los ejercicios son lentos y con claves fáciles de ver.',
      'Se alternan fuerza y equilibrio para variar lo que hay que mirar.',
    ],
    retos: ['Escriban una pregunta de observación para cada estación.', 'Graben un turno, con permiso, y comparen con la animación.'],
  }),
  plantilla({
    id: 'de-dos-en-dos', grupo: 'compania', nombre: 'De dos en dos', tema: 'Ejercicios en pareja', etapa: 'ciclo3',
    objetivo: 'Coordinar fuerza, ritmo y equilibrio con otra persona, ajustándose a su nivel.',
    capacidades: ['fuerza', 'agilidad', 'equilibrio'], formato: 'estaciones',
    estaciones: ['sentadilla-pareja', 'sombra-espejo', 'avion-pareja', 'pase-pecho-medicinal', 'roba-peto', 'pase-una-pierna'],
    comun: { trabajo: 20, descanso: 30 }, datos: { rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'Cambien de pareja en la segunda ronda. Antes de empezar, acuerden una palabra para parar.',
    porque: [
      'En todas las estaciones se necesita a la otra persona para poder hacerlo.',
      'Hay dos estaciones para cada capacidad, y las tranquilas separan a las intensas.',
      'El tiempo es corto para mantener la concentración y el cuidado mutuo.',
    ],
    retos: ['Adapten una estación para un trío.', '¿Qué estación cambia más al cambiar de pareja? Expliquen por qué.'],
  }),
  plantilla({
    id: 'reto-equipo', grupo: 'compania', nombre: 'Cuenta todo el equipo', tema: 'Cooperación', etapa: 'ciclo3',
    objetivo: 'Alcanzar un reto común en el que cada persona aporta lo que puede.',
    capacidades: ['resistencia', 'fuerza', 'coordinacion'], formato: 'cooperativo',
    estaciones: ['relevo-balon', 'sentadilla-pareja', 'pases-movimiento', 'superman', 'comba-basica', 'encogimiento'],
    comun: { trabajo: 30, descanso: 30 }, datos: { rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'Antes de empezar cada estación tienen 10 segundos para repartirse el reto. Vale cualquier reparto si el equipo está de acuerdo.',
    porque: [
      'El resultado es del equipo: nadie queda en evidencia por hacer menos.',
      'Mezcla estaciones de sumar repeticiones y de colaborar a la vez.',
      'Las estaciones de suelo dan un respiro después de correr o saltar.',
    ],
    retos: ['Propongan un reto que solo se consiga hablando.', 'Después de la primera ronda, cambien la estrategia y comparen.'],
  }),
  plantilla({
    id: 'combinado', grupo: 'capacidad', nombre: 'Un poco de todo, con sentido', tema: 'Combinado: cuatro capacidades', etapa: 'eso1',
    objetivo: 'Trabajar fuerza, resistencia, velocidad y flexibilidad en una sesión, en un orden que permita rendir.',
    capacidades: ['velocidad', 'fuerza', 'resistencia', 'flexibilidad'], formato: 'combinado',
    estaciones: [
      'reaccion-colores', ['flexiones-rodillas', { medida: 'repeticiones', repeticiones: 10 }], 'comba-basica',
      ['zancada-atras', { medida: 'repeticiones', repeticiones: 6 }], 'boxeo-sombra', 'isquios-sentado', 'escalera-dos-apoyos', 'pectoral-pared',
    ],
    comun: { trabajo: 35, descanso: 35, personas: 3, medida: 'tiempo' }, datos: { rondas: 2, pista: { largo: 40, ancho: 20 } },
    instrucciones: 'En las estaciones por repeticiones, si terminan antes, repasen la técnica en la ficha hasta la señal.',
    porque: [
      'Dos estaciones para cada capacidad, repartidas por todo el circuito.',
      'Los estiramientos aparecen después de las estaciones que más cansan.',
      'Mezcla tiempo y repeticiones según lo que mejor se adapta a cada ejercicio.',
    ],
    retos: ['Cambien las proporciones: que una capacidad tenga el doble de peso.', '¿Pondrían la velocidad al principio o al final? Justifíquenlo.'],
  }),
  plantilla({
    id: 'equilibrio-postura', grupo: 'capacidad', nombre: 'Firmes y en calma', tema: 'Equilibrio y control postural', etapa: 'ciclo2',
    objetivo: 'Mantener el cuerpo estable en apoyos distintos y sentir cómo trabajan los pies y el tronco.',
    capacidades: ['equilibrio'], formato: 'estaciones',
    estaciones: ['una-pierna', 'perro-pajaro', 'linea-talon-punta', 'plancha-frontal', 'banco-invertido', 'avion-pareja'],
    datos: { rondas: 2 },
    instrucciones: 'Miren un punto fijo. Si pierden el equilibrio, apoyen el pie, respiren y vuelvan a empezar.',
    porque: [
      'Combina equilibrio quieto, en movimiento y con ayuda.',
      'El tronco se trabaja en dos estaciones porque es la base de la postura.',
      'Es un circuito tranquilo: sirve también para volver a la calma tras una actividad intensa.',
    ],
    retos: ['¿Qué pasa si cierran los ojos? Prueben solo con los dos pies en el suelo.', 'Ordenen las estaciones de más fácil a más difícil para su grupo.'],
  }),
  plantilla({
    id: 'en-el-aula', grupo: 'medios', nombre: 'Sin salir de clase', tema: 'Poco espacio y poco ruido', etapa: 'ciclo3',
    objetivo: 'Activarse en un espacio pequeño, sin material y sin saltos.',
    capacidades: ['movilidad', 'fuerza', 'equilibrio'], formato: 'tiempo',
    estaciones: ['rotaciones-tronco', 'sentadilla-pared', 'circulos-brazos', 'una-pierna', 'pectoral-pared', 'elevacion-gemelos'],
    datos: { rondas: 1, calentamiento: 4, calma: 2, disponible: 15, pista: { largo: 12, ancho: 8 } },
    instrucciones: 'Aparten las sillas y dejen libre el paso a la puerta. Todo en silencio: se oye la respiración, no los pies.',
    porque: [
      'Ninguna estación necesita más de dos metros por persona.',
      'No hay saltos ni balones, así no se molesta al aula de al lado.',
      'Dura menos de un cuarto de hora: sirve como pausa activa.',
    ],
    retos: ['Diseñen otra versión en la que nadie tenga que levantarse de la silla.', 'Conviertan el circuito en una pausa de cinco minutos.'],
  }),
  plantilla({
    id: 'primer-circuito', grupo: 'inicio', nombre: 'Mi primer circuito', tema: 'Cinco estaciones con ejercicios conocidos', etapa: 'ciclo2',
    objetivo: 'Conocer cómo funciona un circuito: estaciones, señal, descanso y cambio.',
    capacidades: ['coordinacion', 'fuerza'], formato: 'estaciones',
    estaciones: ['bote-alterno', 'sentadilla', 'saltos-tijera', 'flexiones-inclinadas', 'rayuela-aros'],
    comun: { personas: 5 }, datos: { rondas: 2, disponible: 35 },
    instrucciones: 'A la señal, dejen el material en su sitio y pasen caminando a la siguiente estación.',
    porque: [
      'Solo cinco estaciones, con ejercicios que ya se conocen o se aprenden enseguida.',
      'Se alternan ejercicios de moverse mucho y de moverse poco.',
      'Sobra tiempo para explicar, probar y comentar.',
    ],
    retos: ['Añadan una sexta estación. ¿Dónde la pondrían?', 'Cambien la señal de cambio por una inventada por el grupo.'],
  }),
]

export const EJEMPLO: ReadonlyMap<string, Plantilla> = new Map(EJEMPLOS.map((e) => [e.id, e]))
/** Un ejemplo se puede ver y dirigir tal cual, sin copiarlo: se reconoce por el identificador de su circuito. */
export const deEjemplo = (idCircuito: string) => EJEMPLOS.find((p) => p.circuito.id === idCircuito)
