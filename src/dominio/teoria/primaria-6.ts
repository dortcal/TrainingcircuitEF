import { MUSCULOS_DE, PAREJA } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, pasos, repaso, ritmos, tabla, terminos, texto } from './tipos'

export const PRIMARIA_6: Curso = {
  id: 'primaria-6', numero: '6.º', nombre: '6.º de Primaria', etapa: 'ciclo3',
  entrada: 'Quince músculos, qué significan agonista y antagonista, y todo lo necesario para diseñar un circuito equilibrado.',
  temas: [
    {
      id: 'capacidades', titulo: 'Capacidades físicas y sus tipos',
      idea: 'Para elegir bien un ejercicio hay que saber qué tipo de capacidad se quiere trabajar.',
      bloques: [
        tabla('Tipos principales', ['Capacidad', 'Tipo', 'Ejemplo'],
          ['Fuerza', 'Explosiva: mucha fuerza muy deprisa', 'Un salto'],
          ['Fuerza', 'Resistencia: repetir o mantener', 'Una plancha'],
          ['Resistencia', 'Aeróbica: esfuerzo suave o medio y largo', 'Carrera continua'],
          ['Resistencia', 'Anaeróbica: esfuerzo intenso y corto', 'Una carrera larga muy rápida'],
          ['Velocidad', 'De reacción', 'Salir al oír la señal'],
          ['Velocidad', 'De desplazamiento', 'Correr 20 metros'],
          ['Velocidad', 'Gestual', 'Un pase rápido'],
          ['Flexibilidad', 'Activa: con tu propia fuerza', 'Subir la pierna estirada'],
          ['Flexibilidad', 'Pasiva: con ayuda', 'Estirar con una cuerda']),
        texto('En el esfuerzo aeróbico, el oxígeno que respiras basta para casi toda la energía. En el anaeróbico, los músculos piden energía más deprisa y te cansas antes.'),
      ],
      repaso: repaso(
        ['¿Qué tipo de fuerza usas en un salto?', 'Fuerza explosiva.'],
        ['Corres a un ritmo que te deja hablar. ¿Es aeróbico o anaeróbico?', 'Sobre todo aeróbico.'],
        ['Estiras la pierna tirando de una cuerda. ¿Es flexibilidad activa o pasiva?', 'Pasiva, porque te ayuda la cuerda.'],
      ),
    },
    {
      id: 'coordinacion', titulo: 'Coordinación, equilibrio y agilidad',
      idea: 'Se llaman capacidades resultantes porque nacen de combinar otras.',
      bloques: [
        terminos('',
          ['Coordinación', 'Necesita que el cerebro ordene qué músculos actúan, cuándo y con cuánta fuerza.', 'coordinacion'],
          ['Equilibrio', 'Depende de tu base de apoyo. Cuanto más pequeña es, más difícil resulta.', 'equilibrio'],
          ['Agilidad', 'Une velocidad, fuerza, equilibrio y coordinación para cambiar de dirección o de postura.', 'agilidad']),
        ejercicios('Compáralas', 'toques-cruzados', 'pase-una-pierna', 'cuadrado-esquinas'),
        ojo('Para hacer más difícil un equilibrio, cambia una sola cosa cada vez: la base, la mirada, los brazos o un balón.'),
      ],
      repaso: repaso(
        ['¿Qué es la base de apoyo?', 'La zona del suelo que ocupan y encierran las partes del cuerpo que lo tocan.'],
        ['¿Qué capacidades se combinan en la agilidad?', 'Velocidad, fuerza, equilibrio y coordinación.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Quince músculos por zonas',
      idea: 'Un circuito equilibrado reparte el trabajo entre brazos, tronco y piernas.',
      bloques: [musculos('funcion', MUSCULOS_DE.p6)],
      repaso: repaso(
        ['¿Qué músculos giran e inclinan el tronco?', 'Los oblicuos.'],
        ['¿Qué músculo levanta la punta del pie?', 'El tibial anterior.'],
        ['¿Dónde están los aductores?', 'En la cara interna del muslo.'],
      ),
    },
    {
      id: 'agonista', titulo: 'Agonista y antagonista',
      idea: 'El agonista produce el movimiento. El antagonista hace el movimiento contrario y se relaja para dejarlo salir.',
      bloques: [
        { tipo: 'parejas', nombres: ['Agonista', 'Antagonista'], items: [PAREJA.codoDobla, PAREJA.codoEstira, PAREJA.rodillaDobla, PAREJA.puntillasGemelos, PAREJA.troncoDobla, PAREJA.troncoEstira] },
        ojo('Los papeles cambian con el movimiento: al doblar el codo, el agonista es el bíceps; al estirarlo contra una resistencia, el tríceps.'),
      ],
      repaso: repaso(
        ['¿Qué es el músculo agonista?', 'El que produce el movimiento.'],
        ['Te pones de puntillas. ¿Cuál es el antagonista?', 'El tibial anterior.'],
        ['¿Puede un músculo ser agonista en un ejercicio y antagonista en otro?', 'Sí. Depende del movimiento que se haga.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Tipos de circuito, trabajo y descanso',
      idea: 'El objetivo decide el tipo de circuito y cuánto se descansa.',
      bloques: [
        formatos(false, 'estaciones', 'tiempo', 'repeticiones', 'intervalico', 'parejas', 'cooperativo'),
        ritmos(
          { nombre: 'Resistencia', trabajo: 30, descanso: 30, capacidad: 'resistencia', texto: 'Trabajo y descanso iguales.' },
          { nombre: 'Fuerza', trabajo: 25, descanso: 25, capacidad: 'fuerza', texto: 'Iguales, cambiando de zona en cada estación.' },
          { nombre: 'Velocidad', trabajo: 6, descanso: 30, capacidad: 'velocidad', texto: 'Descanso cinco veces mayor, para repetir igual de rápido.' },
        ),
      ],
      repaso: repaso(
        ['¿Qué pasa si acortas mucho el descanso en un circuito de velocidad?', 'Te cansas, vas más lento y ya no trabajas la velocidad.'],
        ['¿Qué es una ronda?', 'Cada vez que se completa el circuito entero.'],
      ),
    },
    {
      id: 'disena', titulo: 'Diseña tu circuito',
      idea: 'Primero el objetivo, después los ejercicios.',
      bloques: [
        pasos('En seis pasos', 'Escriban un objetivo.', 'Elijan entre 6 y 8 estaciones.', 'Alternen zonas: piernas, brazos y tronco.', 'Decidan el tiempo de trabajo y el de descanso.', 'Comprueben el material y el espacio.', 'Pruébenlo y cambien lo que no funcione.'),
        tabla('Calcula cuánto dura', ['Dato', 'Ejemplo'],
          ['Cada estación', '25 s de trabajo + 25 s de descanso = 50 s'],
          ['Una ronda de 6 estaciones', '6 × 50 s = 300 s = 5 min'],
          ['Dos rondas', '10 min, más el descanso entre rondas']),
      ],
      repaso: repaso(
        ['¿Cuánto dura una ronda de 8 estaciones de 30 s de trabajo y 30 s de descanso?', '8 minutos: cada estación ocupa 60 segundos.'],
        ['¿Qué se decide primero?', 'El objetivo.'],
      ),
    },
    {
      id: 'cuidado', titulo: 'Esfuerzo y seguridad',
      idea: 'Dosificar es ajustar el esfuerzo para llegar bien hasta el final.',
      bloques: [
        lista('Tres formas de medir el esfuerzo', 'El pulso: latidos en 15 segundos por 4.', 'La prueba del habla: si dices frases enteras, el esfuerzo es moderado.', 'La escala de 0 a 10: 0 es reposo y 10, lo máximo que puedas imaginar.'),
        lista('Partes de la sesión', 'Calentamiento: movilidad, actividad suave y gestos parecidos a los del circuito.', 'Parte principal: el circuito.', 'Vuelta a la calma: caminar, respirar y estirar.'),
        pasos('Si alguien se hace daño', 'Para la actividad y aleja el peligro.', 'Avisa a una persona adulta.', 'Quédate cerca y no muevas a quien se ha caído.'),
        ojo('Dolor, mareo o falta de aire que no se pasa: para y avisa.'),
      ],
      repaso: repaso(
        ['¿Cuáles son las tres partes de una sesión?', 'Calentamiento, parte principal y vuelta a la calma.'],
        ['Alguien se cae y le duele mucho el tobillo. ¿Qué haces?', 'Paro la actividad, aviso a una persona adulta y me quedo cerca sin moverle.'],
        ['Cuentas 35 latidos en 15 segundos. ¿Cuál es tu pulso?', '140 pulsaciones por minuto.'],
      ),
    },
  ],
}
