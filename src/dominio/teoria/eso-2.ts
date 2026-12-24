import { MUSCULOS_DE, PAREJA } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, pasos, repaso, ritmos, tabla, terminos, texto } from './tipos'

export const ESO_2: Curso = {
  id: 'eso-2', numero: '2.º', nombre: '2.º de ESO', etapa: 'eso1',
  entrada: 'Cómo se trabajan las capacidades, los tres tipos de contracción y las variables que controlan un circuito.',
  temas: [
    {
      id: 'capacidades', titulo: 'Cómo se trabaja cada capacidad',
      idea: 'Cada capacidad mejora con un tipo de esfuerzo distinto.',
      bloques: [
        tabla('Formas de trabajo', ['Capacidad', 'Cómo se trabaja', 'Descanso'],
          ['Resistencia aeróbica', 'Continuo a ritmo suave o medio, o por intervalos', 'Poco o ninguno'],
          ['Fuerza resistencia', 'Autocargas con buena técnica, en circuito', 'Medio'],
          ['Fuerza explosiva', 'Pocos saltos o lanzamientos, rápidos y bien hechos', 'Amplio'],
          ['Velocidad', 'Repeticiones de 3 a 8 segundos', 'Muy amplio'],
          ['Flexibilidad', 'Posiciones mantenidas de 10 a 30 segundos, sin rebotes', 'Breve']),
        terminos('Métodos de resistencia',
          ['Continuo', 'No se para. El ritmo puede ser estable o variable.', 'resistencia'],
          ['Fraccionado', 'El esfuerzo se divide en tramos con pausas. El interválico es el más conocido.', 'resistencia'],
          ['En circuito', 'Se encadenan estaciones diferentes.', 'resistencia']),
        ejercicios('Ejemplos', 'carrera-intervalica', 'zancada-atras', 'triple-salto', 'psoas-zancada'),
      ],
      repaso: repaso(
        ['¿Qué distingue el método continuo del fraccionado?', 'El continuo no tiene pausas; el fraccionado divide el esfuerzo en tramos con descanso.'],
        ['¿Cuánto dura una repetición de velocidad?', 'Muy poco: entre 3 y 8 segundos.'],
        ['¿Por qué no se rebota al estirar?', 'Porque el músculo se protege contrayéndose.'],
      ),
    },
    {
      id: 'coordinativas', titulo: 'Coordinación, equilibrio y agilidad',
      idea: 'Se progresa cambiando una sola variable cada vez.',
      bloques: [
        tabla('Cómo aumentar la dificultad', ['Capacidad', 'Qué puedes cambiar'],
          ['Coordinación', 'La velocidad, el ritmo, el lado, el objeto o el número de personas'],
          ['Equilibrio', 'La base de apoyo, la mirada, los brazos o un pase'],
          ['Agilidad', 'El recorrido, la señal o un oponente']),
        terminos('Los sensores del equilibrio',
          ['Vista', 'Te sitúa en el espacio.'],
          ['Sistema vestibular', 'Está en el oído interno y detecta giros y aceleraciones.'],
          ['Propiocepción', 'Informa de la posición y la tensión de músculos y articulaciones.']),
        ejercicios('Pruébalas', 'paso-cruzado', 'media-luna', 'patinador'),
      ],
      repaso: repaso(
        ['¿Qué es la propiocepción?', 'La información que dan músculos y articulaciones sobre su posición y su tensión.'],
        ['Pon un ejemplo para hacer más difícil un equilibrio.', 'Reducir la base de apoyo, cerrar los ojos o añadir un pase.'],
      ),
    },
    {
      id: 'contracciones', titulo: 'Tipos de contracción',
      idea: 'Un músculo puede hacer fuerza mientras se acorta, mientras se alarga o sin cambiar de longitud.',
      bloques: [
        tabla('Los tres tipos', ['Contracción', 'Qué le pasa al músculo', 'Ejemplo'],
          ['Concéntrica', 'Se acorta y vence la resistencia', 'Cuádriceps al subir en la sentadilla'],
          ['Excéntrica', 'Se alarga mientras frena', 'Cuádriceps al bajar en la sentadilla'],
          ['Isométrica', 'Hace fuerza sin movimiento', 'Abdomen en una plancha']),
        ejercicios('Fíjate en las fases', 'sentadilla', 'elevacion-gemelos', 'plancha-frontal'),
        ojo('Bajar despacio también es trabajar. La fase excéntrica es la que más agujetas suele dejar cuando no hay costumbre.'),
      ],
      repaso: repaso(
        ['¿Qué contracción hace el cuádriceps al bajar en la sentadilla?', 'Excéntrica: frena mientras se alarga.'],
        ['¿Y en la silla en la pared, sin moverte?', 'Isométrica.'],
        ['Subes despacio de puntillas. ¿Qué contracción hacen los gemelos?', 'Concéntrica.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Músculos por zonas',
      idea: 'Algunos músculos importantes no se ven porque están debajo de otros.',
      bloques: [musculos('completo', MUSCULOS_DE.e2)],
      repaso: repaso(
        ['¿Qué músculo profundo sube la rodilla hacia el pecho?', 'El psoas ilíaco.'],
        ['¿Qué músculos acercan los omóplatos a la columna?', 'Los romboides, con ayuda del trapecio.'],
        ['¿Qué hace el serrato anterior?', 'Pega el omóplato a las costillas y lo adelanta al empujar.'],
      ),
    },
    {
      id: 'agonista', titulo: 'Agonistas, antagonistas y sinergistas',
      idea: 'En cada gesto actúa un equipo: uno manda, otros ayudan y otro cede.',
      bloques: [
        terminos('Papeles',
          ['Agonista', 'Es el principal responsable del movimiento.'],
          ['Sinergista', 'Ayuda al agonista.'],
          ['Antagonista', 'Produce el movimiento contrario. Se relaja lo necesario y ayuda a frenar.']),
        { tipo: 'parejas', nombres: ['Agonista', 'Antagonista'], items: [PAREJA.codoDobla, PAREJA.codoEstira, PAREJA.rodillaDobla, PAREJA.puntillas, PAREJA.troncoDobla, PAREJA.troncoEstira, PAREJA.caderaDobla, PAREJA.caderaEstira, PAREJA.caderaAbre] },
        texto('Ejemplo de sinergista: en el puente de glúteos, los isquiotibiales ayudan al glúteo mayor a extender la cadera.'),
      ],
      repaso: repaso(
        ['¿Qué papel tiene un músculo sinergista?', 'Ayuda al agonista a producir el movimiento.'],
        ['Subes la rodilla en el skipping. ¿Cuál es el agonista y cuál el antagonista?', 'El psoas ilíaco y el glúteo mayor.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Las variables del circuito',
      idea: 'Con volumen, intensidad y densidad puedes describir y cambiar cualquier circuito.',
      bloques: [
        terminos('Tres palabras clave',
          ['Volumen', 'Cuánto se hace: minutos, repeticiones, estaciones o rondas.'],
          ['Intensidad', 'Con cuánto esfuerzo se hace.'],
          ['Densidad', 'Relación entre el trabajo y el descanso. Con menos descanso, más densidad.']),
        formatos(true, 'estaciones', 'tiempo', 'repeticiones', 'intervalico', 'parejas', 'cooperativo', 'combinado'),
        ritmos(
          { nombre: 'Fuerza resistencia', trabajo: 30, descanso: 25, capacidad: 'fuerza', texto: 'Densidad alta: cambia de zona en cada estación.' },
          { nombre: 'Resistencia por intervalos', trabajo: 30, descanso: 30, capacidad: 'resistencia', texto: 'Densidad media, 1:1.' },
          { nombre: 'Fuerza explosiva', trabajo: 10, descanso: 40, capacidad: 'agilidad', texto: 'Densidad baja, 1:4: pocos saltos y buenos.' },
          { nombre: 'Velocidad', trabajo: 6, descanso: 30, capacidad: 'velocidad', texto: 'Densidad baja, 1:5.' },
        ),
        tabla('Calcula la duración', ['Paso', 'Ejemplo'],
          ['Suma trabajo y descanso', '30 s + 30 s = 60 s'],
          ['Multiplica por las estaciones', '60 s × 8 = 8 min por ronda'],
          ['Multiplica por las rondas', '8 min × 2 = 16 min'],
          ['Suma el descanso entre rondas', '16 min + 90 s = 17 min 30 s']),
      ],
      repaso: repaso(
        ['Reduces el descanso de 40 a 20 segundos. ¿Qué variable has cambiado?', 'La densidad, que aumenta.'],
        ['¿Cuánto duran 3 rondas de 6 estaciones de 30 s de trabajo y 30 s de descanso, con 1 min entre rondas?', '20 minutos: 18 de circuito y 2 de descanso entre rondas.'],
        ['Añades una ronda. ¿Qué variable aumenta?', 'El volumen.'],
      ),
    },
    {
      id: 'sesion', titulo: 'Calentamiento e intensidad',
      idea: 'El calentamiento específico prepara justo lo que se va a hacer después.',
      bloques: [
        terminos('Dos partes',
          ['General', 'Sirve para cualquier actividad: movilidad, activación y estiramientos dinámicos.'],
          ['Específico', 'Usa los gestos y los músculos de la actividad que viene.']),
        lista('Qué consigue', 'Sube la temperatura de los músculos.', 'Aumenta poco a poco el pulso y la respiración.', 'Mejora la atención y la coordinación.', 'Prepara las articulaciones para moverse.'),
        pasos('Controla tu pulso', 'Tómalo en reposo.', 'Tómalo justo al terminar el esfuerzo: 15 segundos por 4.', 'Tómalo un minuto después. Si baja rápido, te recuperas bien.'),
        ojo('Dos personas con el mismo pulso pueden sentir esfuerzos distintos. Compara tus datos solo con los tuyos.'),
      ],
      repaso: repaso(
        ['Vas a hacer un circuito de saltos. Pon un ejemplo de calentamiento específico.', 'Saltos suaves y de poca altura, cuidando la caída.'],
        ['¿Para qué se toma el pulso un minuto después?', 'Para ver cómo te recuperas.'],
      ),
    },
  ],
}
