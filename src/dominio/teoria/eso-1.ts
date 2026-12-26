import { MUSCULOS_DE, PAREJA } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, pasos, repaso, ritmos, tabla, terminos, texto } from './tipos'

export const ESO_1: Curso = {
  id: 'eso-1', numero: '1.º', nombre: '1.º de ESO', etapa: 'eso1',
  entrada: 'El vocabulario de base: condición física, aparato locomotor, movimientos articulares y organización de un circuito.',
  temas: [
    {
      id: 'capacidades', titulo: 'Condición física y capacidades',
      idea: 'La condición física es el estado de tus capacidades. Mejora con práctica regular y se pierde si se abandona.',
      bloques: [
        texto('Las capacidades físicas básicas también se llaman condicionales, porque dependen sobre todo de la energía y de los músculos.'),
        terminos('Capacidades condicionales',
          ['Fuerza', 'Producir tensión para vencer, sostener o frenar una resistencia. Tipos: explosiva, resistencia y máxima.', 'fuerza'],
          ['Resistencia', 'Mantener un esfuerzo y recuperarse después. Tipos: aeróbica y anaeróbica.', 'resistencia'],
          ['Velocidad', 'Responder o moverse en el menor tiempo posible. Tipos: de reacción, gestual y de desplazamiento.', 'velocidad'],
          ['Flexibilidad', 'Alcanzar posiciones amplias. Tipos: activa y pasiva.', 'flexibilidad']),
        ojo('La fuerza máxima se estudia para entenderla. En clase no se mide ni se usan cargas máximas.'),
        ejercicios('Ejemplos', 'sentadilla-salto', 'carrera-continua', 'salida-aceleracion', 'isquios-cuerda'),
      ],
      repaso: repaso(
        ['¿Por qué se llaman condicionales la fuerza o la resistencia?', 'Porque dependen sobre todo de la energía disponible y de los músculos.'],
        ['¿Qué tipos de velocidad conoces?', 'De reacción, gestual y de desplazamiento.'],
        ['¿Qué ocurre con la condición física si se deja de practicar?', 'Se va perdiendo.'],
      ),
    },
    {
      id: 'coordinativas', titulo: 'Capacidades coordinativas',
      idea: 'Las coordinativas dependen sobre todo del sistema nervioso, que organiza el movimiento.',
      bloques: [
        terminos('Coordinación',
          ['Dinámica general', 'Mueve todo el cuerpo: correr, saltar, trepar.', 'coordinacion'],
          ['Oculomanual', 'Ajusta las manos a un objeto que ves: atrapar o botar.', 'coordinacion'],
          ['Oculopédica', 'Ajusta los pies a un objeto que ves: conducir o golpear.', 'coordinacion']),
        terminos('Equilibrio',
          ['Estático', 'Mantienes una postura sin desplazarte.', 'equilibrio'],
          ['Dinámico', 'Controlas la postura mientras te mueves.', 'equilibrio']),
        texto('Para mantener el equilibrio en quietud, el centro de gravedad tiene que quedar sobre la base de apoyo. Si agachas el cuerpo o separas los pies, ganas estabilidad.'),
        texto('La agilidad combina velocidad, fuerza, equilibrio y coordinación para cambiar de dirección o de posición con control.'),
        ejercicios('Pruébalas', 'escalera-lateral', 'estrella', 'vallas-rodilla-alta'),
      ],
      repaso: repaso(
        ['¿De qué sistema dependen sobre todo las capacidades coordinativas?', 'Del sistema nervioso.'],
        ['Conduces un balón con el pie. ¿Qué coordinación usas?', 'La oculopédica.'],
        ['Nombra dos maneras de ganar estabilidad.', 'Ampliar la base de apoyo y bajar el centro de gravedad.'],
      ),
    },
    {
      id: 'locomotor', titulo: 'El aparato locomotor',
      idea: 'Huesos, articulaciones y músculos forman un equipo: los músculos tiran, los huesos hacen de palanca y las articulaciones permiten el giro.',
      bloques: [
        terminos('Sus partes',
          ['Huesos', 'Sostienen el cuerpo, protegen los órganos y sirven de palanca.'],
          ['Articulaciones', 'Unen los huesos y permiten el movimiento.'],
          ['Músculos', 'Se contraen y tiran de los huesos.'],
          ['Tendones', 'Unen el músculo con el hueso.'],
          ['Ligamentos', 'Unen un hueso con otro y dan estabilidad a la articulación.']),
        tabla('Movimientos', ['Nombre', 'Qué significa', 'Ejemplo'],
          ['Flexión', 'Cerrar el ángulo de la articulación', 'Doblar el codo'],
          ['Extensión', 'Abrir el ángulo de la articulación', 'Estirar la rodilla'],
          ['Abducción', 'Alejar del centro del cuerpo', 'Separar la pierna'],
          ['Aducción', 'Acercar al centro del cuerpo', 'Juntar las piernas'],
          ['Rotación', 'Girar sobre el propio eje', 'Girar el tronco']),
      ],
      repaso: repaso(
        ['¿Qué une el músculo con el hueso?', 'El tendón.'],
        ['¿Qué diferencia hay entre abducción y aducción?', 'La abducción aleja del centro del cuerpo y la aducción acerca.'],
        ['Al chutar estiras la rodilla. ¿Qué movimiento es?', 'Extensión de rodilla.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Músculos principales por zonas',
      idea: 'Para saber qué hace un músculo, piensa qué articulación cruza y por qué lado.',
      bloques: [musculos('completo', MUSCULOS_DE.e1)],
      repaso: repaso(
        ['¿Qué músculo mantiene la pelvis nivelada cuando te apoyas en un pie?', 'El glúteo medio.'],
        ['¿Qué dos músculos elevan el talón?', 'Los gemelos y el sóleo.'],
        ['Nombra tres músculos de la espalda.', 'Trapecio, dorsal ancho y erectores de la columna.'],
      ),
    },
    {
      id: 'agonista', titulo: 'Agonistas y antagonistas',
      idea: 'El agonista produce el movimiento y el antagonista produce el contrario.',
      bloques: [
        { tipo: 'parejas', nombres: ['Agonista', 'Antagonista'], items: [PAREJA.codoDobla, PAREJA.codoEstira, PAREJA.rodillaDobla, PAREJA.rodillaEstira, PAREJA.puntillas, PAREJA.puntaArriba, PAREJA.troncoDobla, PAREJA.caderaAbre] },
        ojo('Trabajar los dos lados de una articulación ayuda a mantenerla estable. Si tu circuito tiene muchos empujes, añade alguna tracción.'),
      ],
      repaso: repaso(
        ['En la elevación de talones, ¿cuál es el agonista y cuál el antagonista?', 'Agonistas, los gemelos y el sóleo. Antagonista, el tibial anterior.'],
        ['¿Cuál es el antagonista del glúteo medio al separar la pierna?', 'Los aductores.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Circuitos: tipos, trabajo y descanso',
      idea: 'La relación entre trabajo y descanso cambia el efecto de un mismo ejercicio.',
      bloques: [
        texto('Un circuito es un conjunto de estaciones que se recorren en orden. Cada vuelta completa es una ronda.'),
        formatos(true, 'estaciones', 'tiempo', 'repeticiones', 'intervalico', 'parejas', 'cooperativo'),
        ritmos(
          { nombre: 'Fuerza resistencia', trabajo: 30, descanso: 25, capacidad: 'fuerza', texto: 'Relación cercana a 1:1, alternando zonas.' },
          { nombre: 'Resistencia por intervalos', trabajo: 30, descanso: 30, capacidad: 'resistencia', texto: 'Relación 1:1.' },
          { nombre: 'Velocidad', trabajo: 6, descanso: 30, capacidad: 'velocidad', texto: 'Relación 1:5. Sin descanso no hay velocidad.' },
        ),
        texto('La relación se lee así: 1:5 significa que por cada segundo de trabajo hay cinco de descanso.'),
      ],
      repaso: repaso(
        ['Trabajas 20 s y descansas 40 s. ¿Qué relación es?', '1:2.'],
        ['¿Qué diferencia hay entre un circuito por tiempo y uno por repeticiones?', 'En el primero manda el reloj; en el segundo, el número de repeticiones.'],
      ),
    },
    {
      id: 'sesion', titulo: 'Calentamiento, intensidad y vuelta a la calma',
      idea: 'Un buen calentamiento va de lo general a lo específico y de lo suave a lo intenso.',
      bloques: [
        pasos('Calentamiento general', 'Movilidad articular, de forma ordenada: de los tobillos al cuello o al revés.', 'Activación: carrera suave o juegos que suban el pulso poco a poco.', 'Estiramientos dinámicos, en movimiento.', 'Gestos parecidos a los de la parte principal.'),
        tabla('Cómo medir la intensidad', ['Intensidad', 'Al hablar', 'Escala de 0 a 10'],
          ['Suave', 'Hablas o cantas sin dificultad', 'De 1 a 4'],
          ['Moderada', 'Hablas, pero no podrías cantar', '5 o 6'],
          ['Vigorosa', 'Solo palabras sueltas', '7 u 8']),
        pasos('Vuelta a la calma', 'Baja el ritmo poco a poco: trote suave y después caminar.', 'Respira de forma lenta y profunda.', 'Estira con suavidad los músculos que más han trabajado, sin dolor.'),
        lista('Postura al hacer fuerza', 'Pies firmes y repartiendo el peso.', 'Rodillas en la dirección de los pies.', 'Espalda en su posición natural y abdomen activo.', 'Respira: suelta el aire en la parte más difícil.'),
      ],
      repaso: repaso(
        ['¿Qué estiramientos convienen al calentar?', 'Los dinámicos, en movimiento.'],
        ['¿Para qué sirve la vuelta a la calma?', 'Para pasar poco a poco del esfuerzo al reposo.'],
        ['Puedes hablar, pero no cantar. ¿Qué intensidad es?', 'Moderada.'],
      ),
    },
  ],
}
