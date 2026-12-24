/** Capacidades físicas: identidad visual, subcategorías y explicación educativa. */

export type CapacidadId = 'velocidad' | 'resistencia' | 'fuerza' | 'flexibilidad' | 'movilidad' | 'coordinacion' | 'agilidad' | 'equilibrio'

export type SubId =
  | 'reaccion' | 'gestual' | 'desplazamiento' | 'aceleracion' | 'velocidad-maxima' | 'cambios-direccion'
  | 'aerobica' | 'anaerobica' | 'continua' | 'intervalica' | 'circuitos'
  | 'fuerza-maxima' | 'explosiva' | 'pliometrica' | 'fuerza-resistencia' | 'concentrica' | 'excentrica' | 'isometrica' | 'autocargas'
  | 'flex-activa' | 'flex-pasiva' | 'estatico'
  | 'articular' | 'dinamica' | 'control-amplitud'
  | 'segmentaria' | 'oculomanual' | 'ritmica' | 'con-otros'
  | 'pies-rapidos' | 'obstaculos' | 'oposicion'
  | 'estatico-eq' | 'dinamico-eq' | 'recepcion' | 'postural'

export interface Subcategoria {
  id: SubId
  nombre: string
  texto: string
}

export interface Capacidad {
  id: CapacidadId
  nombre: string
  /** Color de la línea pintada en la pista (sobre azul u oscuro). */
  pintura: string
  /** Paso del mismo color para marcas sobre blanco. */
  tinta: string
  pregunta: string
  definicion: string
  /** Qué ocurre en el cuerpo: explicación científica adaptada. */
  cuerpo: string[]
  /** Cómo se nota al hacerlo. */
  senales: string
  /** Cómo se organiza en clase: orientación práctica para grupos, no una receta individual. */
  practica: string[]
  /** Idea extendida que conviene matizar. */
  mito: { dicen: string; realidad: string }
  dondeAparece: string[]
  sub: Subcategoria[]
}

export const CAPACIDADES: Capacidad[] = [
  {
    id: 'velocidad',
    nombre: 'Velocidad',
    pintura: '#ffd21f',
    tinta: '#ac860d',
    pregunta: '¿Cuánto tardas en reaccionar, arrancar o hacer un gesto?',
    definicion: 'Capacidad de responder a una señal o de realizar un movimiento o un desplazamiento en el menor tiempo posible.',
    cuerpo: [
      'El sistema nervioso manda la orden y los músculos responden: cuanto mejor se coordinan, más rápido sale el gesto.',
      'Los esfuerzos muy rápidos gastan una reserva de energía que se agota en pocos segundos. Por eso no se puede correr al máximo mucho tiempo.',
      'Recuperar esa reserva lleva más tiempo que gastarla: descansar bien entre repeticiones forma parte del ejercicio.',
    ],
    senales: 'Piernas ligeras, gestos precisos y ganas de repetir. Si el movimiento se vuelve torpe o lento, ya estás practicando otra cosa.',
    practica: [
      'Repeticiones cortas, de 3 a 8 segundos.',
      'Descansos largos en relación con el trabajo: cinco veces más, o hasta sentir que puedes repetir igual de rápido.',
      'Colócala al principio del circuito, después de calentar y sin cansancio.',
    ],
    mito: { dicen: 'La velocidad se entrena corriendo hasta no poder más.', realidad: 'Si llegas cansado, corres más despacio y tu cuerpo aprende a ir despacio. Para mejorar la velocidad hay que descansar.' },
    dondeAparece: ['Salir a por un balón', 'Reaccionar en el pilla-pilla', 'Un pase rápido en baloncesto'],
    sub: [
      { id: 'reaccion', nombre: 'De reacción', texto: 'Tiempo entre una señal (un sonido, un color, un movimiento) y el inicio de tu respuesta.' },
      { id: 'gestual', nombre: 'Gestual', texto: 'Rapidez de un gesto concreto, como un pase, un golpeo o un braceo.' },
      { id: 'aceleracion', nombre: 'Aceleración', texto: 'Capacidad de ganar velocidad en los primeros metros, partiendo de parado.' },
      { id: 'desplazamiento', nombre: 'De desplazamiento', texto: 'Recorrer una distancia corta en el menor tiempo.' },
      { id: 'velocidad-maxima', nombre: 'Máxima', texto: 'La mayor velocidad que alcanzas corriendo. Solo se mantiene unos segundos.' },
      { id: 'cambios-direccion', nombre: 'Cambios de dirección', texto: 'Frenar y volver a acelerar hacia otro lado perdiendo el menor tiempo posible.' },
    ],
  },
  {
    id: 'resistencia',
    nombre: 'Resistencia',
    pintura: '#17cfe3',
    tinta: '#205bf7',
    pregunta: '¿Cuánto tiempo puedes mantener un esfuerzo?',
    definicion: 'Capacidad de mantener un esfuerzo durante un tiempo prolongado y de recuperarse después.',
    cuerpo: [
      'El corazón late más deprisa y los pulmones mueven más aire para que llegue oxígeno a los músculos.',
      'A ritmo suave o medio, los músculos obtienen casi toda la energía usando oxígeno: es la vía aeróbica.',
      'Si el ritmo es muy alto, los músculos necesitan energía más deprisa de lo que llega el oxígeno: aumenta el uso de la vía anaeróbica y el cansancio aparece antes.',
    ],
    senales: 'Respiras más rápido y notas calor. Si puedes decir una frase entera, el ritmo es moderado; si solo te salen palabras sueltas, es intenso.',
    practica: [
      'Ritmo que permita hablar para el trabajo continuo.',
      'En intervalos, alterna tramos vivos y suaves de duración parecida.',
      'Usa la prueba del habla o una escala de esfuerzo del 0 al 10 para regular tu ritmo.',
    ],
    mito: { dicen: 'Si no acabas agotado, no sirve.', realidad: 'Un esfuerzo moderado y constante mejora la resistencia y se puede repetir más días. Terminar agotado no es un objetivo de clase.' },
    dondeAparece: ['Una caminata larga por el monte', 'Jugar un partido completo', 'Nadar varios largos'],
    sub: [
      { id: 'aerobica', nombre: 'Aeróbica', texto: 'Esfuerzos de intensidad suave o media en los que el oxígeno que llega es suficiente.' },
      { id: 'anaerobica', nombre: 'Anaeróbica', texto: 'Esfuerzos cortos e intensos. En el centro se trabajan en dosis pequeñas y con pausas amplias.' },
      { id: 'continua', nombre: 'Continua', texto: 'Se mantiene la actividad sin parar, a un ritmo estable.' },
      { id: 'intervalica', nombre: 'Interválica', texto: 'Se alternan tramos de trabajo y tramos de recuperación.' },
      { id: 'circuitos', nombre: 'En circuito', texto: 'Se encadenan estaciones diferentes con descansos cortos.' },
    ],
  },
  {
    id: 'fuerza',
    nombre: 'Fuerza',
    pintura: '#ff7066',
    tinta: '#bc0012',
    pregunta: '¿Qué puedes empujar, sostener, frenar o lanzar?',
    definicion: 'Capacidad de los músculos de producir tensión para vencer, sostener o frenar una resistencia, que puede ser tu propio cuerpo.',
    cuerpo: [
      'El músculo se acorta y vence la resistencia (concéntrica), la sostiene sin moverse (isométrica) o la frena mientras se alarga (excéntrica).',
      'Ningún músculo trabaja solo: unos producen el movimiento, otros ayudan y otros sujetan las articulaciones.',
      'Al principio se gana fuerza sobre todo porque el sistema nervioso aprende a usar mejor los músculos.',
    ],
    senales: 'Tensión y calor en la zona que trabaja. Un pinchazo o un dolor en la articulación es una señal para parar.',
    practica: [
      'Primero la técnica: movimientos lentos, completos y sin dolor.',
      'De 6 a 15 repeticiones o de 15 a 40 segundos, terminando con la sensación de poder hacer alguna más.',
      'Alterna zonas del cuerpo entre estaciones seguidas para que cada una descanse.',
    ],
    mito: { dicen: 'El trabajo de fuerza frena el crecimiento.', realidad: 'Los estudios no lo confirman. Con ejercicios adecuados a la edad, buena técnica y supervisión, la fuerza es segura y beneficiosa.' },
    dondeAparece: ['Trepar o colgarte de una barra', 'Llevar la mochila', 'Saltar para rematar'],
    sub: [
      { id: 'fuerza-maxima', nombre: 'Máxima (explicación)', texto: 'La mayor fuerza posible en un solo intento. Aquí se explica para entenderla, no para medirla: en clase no se usan cargas máximas. Empujar o tirar entre dos ayuda a comprenderla sin riesgo.' },
      { id: 'explosiva', nombre: 'Explosiva', texto: 'Producir fuerza muy deprisa, como en un salto o un lanzamiento.' },
      { id: 'pliometrica', nombre: 'Pliometría', texto: 'Frenar y volver a empujar enseguida, como un muelle: el músculo se estira al caer y aprovecha ese estiramiento para saltar o empujar con más fuerza. Pide pocas repeticiones, buena caída y mucho descanso.' },
      { id: 'fuerza-resistencia', nombre: 'Fuerza resistencia', texto: 'Repetir o mantener un esfuerzo de fuerza sin perder la técnica. Es la más útil en los circuitos escolares.' },
      { id: 'concentrica', nombre: 'Contracción concéntrica', texto: 'El músculo se acorta mientras hace fuerza: subir en la sentadilla.' },
      { id: 'excentrica', nombre: 'Contracción excéntrica', texto: 'El músculo se alarga mientras frena: bajar despacio o caer de un salto.' },
      { id: 'isometrica', nombre: 'Contracción isométrica', texto: 'El músculo hace fuerza sin que haya movimiento: mantener una plancha.' },
      { id: 'autocargas', nombre: 'Autocargas', texto: 'La resistencia es el peso de tu propio cuerpo.' },
    ],
  },
  {
    id: 'flexibilidad',
    nombre: 'Flexibilidad',
    pintura: '#b99dff',
    tinta: '#9b41ea',
    pregunta: '¿Hasta dónde se estiran tus músculos sin molestia?',
    definicion: 'Capacidad de músculos y tejidos de alargarse para que una articulación alcance una posición amplia.',
    cuerpo: [
      'Al mantener un estiramiento, el sistema nervioso va tolerando mejor la tensión y el músculo cede poco a poco.',
      'Los rebotes provocan el efecto contrario: el músculo se protege y se contrae.',
      'La flexibilidad cambia con la edad y con los estirones: es normal sentirse más rígido en algunas épocas.',
    ],
    senales: 'Tirantez suave que se puede mantener respirando con calma. Si duele o te obliga a contener el aire, has ido demasiado lejos.',
    practica: [
      'Mantén entre 10 y 30 segundos cada posición, sin rebotes.',
      'Mejor con el cuerpo caliente: es una buena estación para el final.',
      'Antes de correr o saltar, elige movilidad dinámica en lugar de estiramientos largos.',
    ],
    mito: { dicen: 'Si no duele, no estiras.', realidad: 'El dolor hace que el músculo se defienda. Una tirantez suave y mantenida es suficiente.' },
    dondeAparece: ['Atarte los cordones con la pierna estirada', 'Un salto en gimnasia', 'Una patada alta en artes marciales'],
    sub: [
      { id: 'estatico', nombre: 'Estiramiento estático', texto: 'Llegas a la posición despacio y la mantienes sin moverte.' },
      { id: 'flex-activa', nombre: 'Activa', texto: 'Llegas a la posición con la fuerza de tus propios músculos.' },
      { id: 'flex-pasiva', nombre: 'Pasiva', texto: 'Te ayuda algo externo: el suelo, una cuerda, tus manos o una compañera o un compañero.' },
    ],
  },
  {
    id: 'movilidad',
    nombre: 'Movilidad',
    pintura: '#74fff0',
    tinta: '#06a295',
    pregunta: '¿Controlas todo el recorrido de tus articulaciones?',
    definicion: 'Capacidad de mover una articulación por todo su recorrido con control y sin ayuda.',
    cuerpo: [
      'Al mover una articulación, el líquido que la lubrica se reparte y el movimiento se hace más suave.',
      'No basta con ser flexible: hay que tener fuerza y coordinación para controlar esa amplitud.',
      'Cada articulación tiene su función. La cadera, el tobillo y la parte alta de la espalda agradecen moverse mucho; la zona lumbar y la rodilla, ser estables.',
    ],
    senales: 'Movimiento cada vez más amplio y suave, sin tirones. Notas la articulación caliente y suelta.',
    practica: [
      'De 6 a 12 repeticiones lentas por lado, aumentando el recorrido poco a poco.',
      'Ideal para calentar y para las estaciones de recuperación activa.',
      'Controla el movimiento de principio a fin: el impulso no cuenta.',
    ],
    mito: { dicen: 'Movilidad y flexibilidad son lo mismo.', realidad: 'La flexibilidad es cuánto cede el músculo. La movilidad es cuánto recorrido puedes controlar por ti mismo.' },
    dondeAparece: ['Agacharte para jugar en el suelo', 'Girarte para mirar atrás', 'Preparar un lanzamiento'],
    sub: [
      { id: 'articular', nombre: 'Articular', texto: 'Se mueve una articulación concreta por todo su recorrido.' },
      { id: 'dinamica', nombre: 'Dinámica', texto: 'Movimientos amplios y continuos que implican varias articulaciones.' },
      { id: 'control-amplitud', nombre: 'Control y amplitud', texto: 'Llegar lejos y volver despacio sin perder la postura.' },
    ],
  },
  {
    id: 'coordinacion',
    nombre: 'Coordinación',
    pintura: '#ff96d3',
    tinta: '#af0578',
    pregunta: '¿Consigues que todo tu cuerpo trabaje a la vez?',
    definicion: 'Capacidad de ordenar los movimientos de distintas partes del cuerpo para lograr un gesto preciso y sin esfuerzo de más.',
    cuerpo: [
      'El cerebro combina lo que ves, lo que oyes y lo que sienten tus músculos para ajustar cada movimiento.',
      'Con la práctica, las conexiones que se usan mucho funcionan mejor y dejas de pensar en cada paso.',
      'Primaria y el inicio de la ESO son etapas muy buenas para probar movimientos nuevos y variados.',
    ],
    senales: 'Al principio va a trompicones y, de repente, sale solo. Equivocarse forma parte del aprendizaje.',
    practica: [
      'Empieza despacio y sube el ritmo solo cuando salga bien.',
      'Cambia una sola cosa cada vez: la mano, la dirección, el ritmo o la mirada.',
      'Estaciones cortas y variadas, con la mente despejada.',
    ],
    mito: { dicen: 'O naces con coordinación o no la tienes.', realidad: 'Se aprende. Quien ha practicado movimientos muy variados aprende antes los nuevos.' },
    dondeAparece: ['Saltar a la comba', 'Botar mientras corres', 'Una coreografía'],
    sub: [
      { id: 'segmentaria', nombre: 'Brazos y piernas', texto: 'Mover a la vez brazos y piernas siguiendo un patrón.' },
      { id: 'oculomanual', nombre: 'Ojo y mano', texto: 'Ajustar las manos a un objeto que ves, como un balón.' },
      { id: 'ritmica', nombre: 'Rítmica', texto: 'Mantener o cambiar un ritmo con el cuerpo.' },
      { id: 'con-otros', nombre: 'Con otras personas', texto: 'Ajustar tu movimiento al de alguien más.' },
    ],
  },
  {
    id: 'agilidad',
    nombre: 'Agilidad',
    pintura: '#ff9d1a',
    tinta: '#dc7106',
    pregunta: '¿Puedes cambiar de dirección o de postura sin perder el control?',
    definicion: 'Capacidad de cambiar de dirección, de velocidad o de posición con rapidez y control, muchas veces respondiendo a lo que ocurre alrededor.',
    cuerpo: [
      'Para cambiar de dirección primero hay que frenar: bajas la cadera y las piernas absorben el impulso.',
      'Une velocidad, fuerza, equilibrio y coordinación en un solo gesto.',
      'Cuando además tienes que decidir (hacia dónde, cuándo), trabajan también la atención y la anticipación.',
    ],
    senales: 'Pies activos, cadera baja y mirada alta. Sientes que puedes salir hacia cualquier lado.',
    practica: [
      'Tramos de 5 a 15 segundos con pausas suficientes para mantener la calidad.',
      'Suelo seco y calzado que agarre; separación amplia entre recorridos.',
      'Primero el recorrido conocido; después, con señales o con una persona a la que seguir.',
    ],
    mito: { dicen: 'Agilidad es correr rápido entre conos.', realidad: 'Eso es solo una parte. En el juego casi siempre hay que reaccionar a algo que no sabías que iba a pasar.' },
    dondeAparece: ['Esquivar en balón prisionero', 'Defender en baloncesto', 'Regatear'],
    sub: [
      { id: 'pies-rapidos', nombre: 'Pies rápidos', texto: 'Apoyos cortos y frecuentes en poco espacio.' },
      { id: 'obstaculos', nombre: 'Con obstáculos', texto: 'Superar vallas, aros u otros elementos adaptando el paso.' },
      { id: 'oposicion', nombre: 'Con oposición', texto: 'Responder a lo que hace otra persona.' },
    ],
  },
  {
    id: 'equilibrio',
    nombre: 'Equilibrio',
    pintura: '#79ff9c',
    tinta: '#036a34',
    pregunta: '¿Cómo te mantienes estable cuando casi todo se mueve?',
    definicion: 'Capacidad de mantener o recuperar la postura, en quietud o en movimiento.',
    cuerpo: [
      'Tu cuerpo combina tres fuentes de información: la vista, el oído interno y los sensores de músculos y articulaciones.',
      'El equilibrio depende de que el centro de masas quede sobre la base de apoyo. Cuanto más pequeña es la base, más difícil.',
      'El tobillo hace pequeñas correcciones todo el tiempo: tambalearse un poco es tu cuerpo trabajando.',
    ],
    senales: 'Pequeños temblores en el tobillo y en la pierna de apoyo. Fijar la mirada en un punto ayuda.',
    practica: [
      'Mantén entre 10 y 30 segundos por lado, descansando antes de perder la postura.',
      'Aumenta la dificultad de una en una: menos base, mirada, brazos o un balón.',
      'Superficie despejada; el banco invertido, siempre con colchonetas y ayuda.',
    ],
    mito: { dicen: 'Tener equilibrio es quedarse completamente quieto.', realidad: 'Incluso de pie, tu cuerpo se balancea y se corrige sin parar. Equilibrio es saber recuperarse.' },
    dondeAparece: ['Montar en bici o en patinete', 'Caer bien después de un salto', 'Vestirte de pie'],
    sub: [
      { id: 'estatico-eq', nombre: 'Estático', texto: 'Mantener una postura sin desplazarse.' },
      { id: 'dinamico-eq', nombre: 'Dinámico', texto: 'Mantener el control mientras te mueves.' },
      { id: 'recepcion', nombre: 'Recuperación', texto: 'Volver a estar estable después de un salto o un giro.' },
      { id: 'postural', nombre: 'Control postural', texto: 'Sostener el tronco y la espalda mientras se mueven brazos o piernas.' },
    ],
  },
]

export const CAP = Object.fromEntries(CAPACIDADES.map((c) => [c.id, c])) as Record<CapacidadId, Capacidad>
export const SUB = Object.fromEntries(CAPACIDADES.flatMap((c) => c.sub.map((s) => [s.id, { ...s, capacidad: c.id }]))) as Record<SubId, Subcategoria & { capacidad: CapacidadId }>
export const ORDEN_CAPACIDADES = CAPACIDADES.map((c) => c.id)
/** Nombre en minúscula, con su artículo: «la fuerza», «el equilibrio». */
export const conArticulo = (id: CapacidadId) => `${id === 'equilibrio' ? 'el' : 'la'} ${CAP[id].nombre.toLowerCase()}`
