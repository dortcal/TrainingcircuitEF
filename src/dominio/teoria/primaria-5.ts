import { MUSCULOS_DE, PAREJA } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, pasos, repaso, ritmos, terminos, texto } from './tipos'

export const PRIMARIA_5: Curso = {
  id: 'primaria-5', numero: '5.º', nombre: '5.º de Primaria', etapa: 'ciclo3',
  entrada: 'Los tipos de cada capacidad, doce músculos que trabajan en pareja, cuatro formas de circuito y cómo tomarte el pulso.',
  temas: [
    {
      id: 'capacidades', titulo: 'Capacidades físicas y sus tipos',
      idea: 'Cada capacidad tiene tipos distintos. No es lo mismo reaccionar rápido que correr rápido.',
      bloques: [
        terminos('',
          ['Fuerza', 'Puede ser para repetir muchas veces (subir escaleras) o para hacerlo muy deprisa (saltar).', 'fuerza'],
          ['Resistencia', 'Mantener un esfuerzo y recuperarte después. Si puedes hablar, el ritmo es adecuado para aguantar.', 'resistencia'],
          ['Velocidad', 'De reacción, al responder a una señal; de desplazamiento, al recorrer una distancia corta.', 'velocidad'],
          ['Flexibilidad', 'Alargar los músculos para que una articulación llegue lejos.', 'flexibilidad'],
          ['Movilidad', 'Mover una articulación por todo su recorrido, con control y sin ayuda.', 'movilidad']),
        ejercicios('Ejemplos', 'subir-bajar-banco', 'salto-horizontal', 'caida-balon', 'gemelos-pared'),
      ],
      repaso: repaso(
        ['Suena el silbato y sales. ¿Qué tipo de velocidad es la primera respuesta?', 'La velocidad de reacción.'],
        ['¿En qué se diferencian la flexibilidad y la movilidad?', 'La flexibilidad es cuánto se alarga el músculo. La movilidad es cuánto recorrido controlas por ti mismo.'],
      ),
    },
    {
      id: 'coordinacion', titulo: 'Coordinación, equilibrio y agilidad',
      idea: 'La agilidad une varias capacidades: cambias de dirección o de postura con rapidez y sin perder el control.',
      bloques: [
        terminos('',
          ['Coordinación', 'Ordenar los movimientos para lograr un gesto preciso. Puede ser con un objeto, con ritmo o con otras personas.', 'coordinacion'],
          ['Equilibrio', 'Mantener o recuperar la postura, en quietud (estático) o en movimiento (dinámico).', 'equilibrio'],
          ['Agilidad', 'Cambiar de dirección, de velocidad o de posición con rapidez y control.', 'agilidad']),
        texto('El equilibrio usa tres informaciones: lo que ves, lo que nota tu oído interno y lo que sienten tus músculos y articulaciones.'),
        ejercicios('Pruébalas', 'comba-basica', 'avion', 'sombra-espejo'),
      ],
      repaso: repaso(
        ['Esquivas a alguien que te persigue. ¿Qué capacidad destaca?', 'La agilidad.'],
        ['¿Por qué cuesta más el equilibrio con los ojos cerrados?', 'Porque pierdes la información de la vista.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Doce músculos por zonas',
      idea: 'Conocer dónde está cada músculo te ayuda a saber qué estás trabajando.',
      bloques: [musculos('funcion', MUSCULOS_DE.p5)],
      repaso: repaso(
        ['¿Qué músculo levanta el brazo?', 'El deltoides, en el hombro.'],
        ['¿Qué músculos mantienen la espalda erguida?', 'Los erectores de la columna.'],
      ),
    },
    {
      id: 'parejas', titulo: 'Los músculos trabajan en pareja',
      idea: 'Cuando un músculo tira, su compañero del otro lado se relaja y se alarga.',
      bloques: [
        texto('Un músculo no puede empujar. Por eso hace falta uno para doblar la articulación y otro para estirarla.'),
        { tipo: 'parejas', nombres: ['Tira', 'Cede'], items: [PAREJA.codoDobla, PAREJA.codoEstira, PAREJA.rodillaDobla, PAREJA.rodillaEstira] },
      ],
      repaso: repaso(
        ['Doblas el codo. ¿Qué músculo tira y cuál cede?', 'Tira el bíceps y cede el tríceps.'],
        ['¿Cuál es la pareja del cuádriceps?', 'Los isquiotibiales.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Cuatro formas de hacer un circuito',
      idea: 'Las estaciones pueden ser las mismas; lo que cambia es la organización.',
      bloques: [
        formatos(false, 'tiempo', 'repeticiones', 'parejas', 'cooperativo'),
        ritmos(
          { nombre: 'Fuerza o resistencia', trabajo: 25, descanso: 25, capacidad: 'fuerza', texto: 'El mismo tiempo de trabajo que de descanso.' },
          { nombre: 'Velocidad', trabajo: 6, descanso: 30, capacidad: 'velocidad', texto: 'Muy corto, con un descanso cinco veces más largo.' },
        ),
        ojo('Cuanto más intenso es el ejercicio, más descanso necesita.'),
      ],
      repaso: repaso(
        ['El equipo suma sus repeticiones para llegar a 100. ¿Qué circuito es?', 'Un circuito cooperativo.'],
        ['¿Qué necesita más descanso: correr al máximo o caminar deprisa?', 'Correr al máximo, porque es más intenso.'],
      ),
    },
    {
      id: 'cuidado', titulo: 'Calentamiento, pulso y calma',
      idea: 'El pulso te dice cuánto trabaja tu corazón.',
      bloques: [
        pasos('Tómate el pulso', 'Pon dos dedos en la muñeca, debajo del pulgar.', 'Cuenta los latidos durante 15 segundos.', 'Multiplica por 4: son tus pulsaciones por minuto.'),
        lista('Calentamiento general', 'Mueve las articulaciones con suavidad.', 'Haz una actividad ligera que acelere poco a poco el corazón.', 'Termina con gestos parecidos a los que vas a practicar.'),
        texto('Al acabar, la vuelta a la calma ayuda al cuerpo a pasar poco a poco del esfuerzo al reposo: camina, respira y estira con suavidad.'),
      ],
      repaso: repaso(
        ['Cuentas 30 latidos en 15 segundos. ¿Cuántas pulsaciones por minuto tienes?', '120, porque 30 por 4 son 120.'],
        ['¿Qué se hace al terminar la sesión?', 'La vuelta a la calma: bajar el ritmo, respirar y estirar con suavidad.'],
      ),
    },
  ],
}
