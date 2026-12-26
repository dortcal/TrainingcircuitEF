import { MUSCULOS_DE } from './comun'
import { type Curso, ejercicios, lista, musculos, ojo, repaso, ritmos, terminos, texto } from './tipos'

export const PRIMARIA_3: Curso = {
  id: 'primaria-3', numero: '3.º', nombre: '3.º de Primaria', etapa: 'ciclo2',
  entrada: 'Lo primero que hay que saber: qué puede hacer tu cuerpo, seis músculos y cómo funciona un circuito.',
  temas: [
    {
      id: 'capacidades', titulo: 'Lo que puede hacer tu cuerpo',
      idea: 'Las capacidades físicas básicas son cuatro: fuerza, resistencia, velocidad y flexibilidad.',
      bloques: [
        terminos('Las cuatro capacidades',
          ['Fuerza', 'Para empujar, levantar, saltar o trepar.', 'fuerza'],
          ['Resistencia', 'Para aguantar mucho rato, como en una caminata.', 'resistencia'],
          ['Velocidad', 'Para moverte o reaccionar muy deprisa.', 'velocidad'],
          ['Flexibilidad', 'Para estirarte y llegar más lejos.', 'flexibilidad']),
        ejercicios('Una de cada', 'sentadilla', 'carrera-continua', 'reaccion-colores', 'mariposa'),
      ],
      repaso: repaso(
        ['¿Cuáles son las cuatro capacidades físicas básicas?', 'Fuerza, resistencia, velocidad y flexibilidad.'],
        ['¿Qué capacidad usas en una caminata muy larga?', 'La resistencia.'],
      ),
    },
    {
      id: 'coordinacion', titulo: 'Coordinación y equilibrio',
      idea: 'La coordinación ordena tus movimientos. El equilibrio evita que te caigas.',
      bloques: [
        terminos('',
          ['Coordinación', 'Mover varias partes del cuerpo a la vez y en orden: botar un balón mientras caminas.', 'coordinacion'],
          ['Equilibrio', 'Mantenerte estable, en quietud o en movimiento: aguantar sobre un pie.', 'equilibrio']),
        ejercicios('Pruébalas', 'lanza-palmada', 'arbol'),
        ojo('Para no caerte, mira a un punto fijo y abre los brazos.'),
      ],
      repaso: repaso(['Estás a la pata coja sin moverte. ¿Qué trabajas?', 'El equilibrio.']),
    },
    {
      id: 'musculos', titulo: 'Seis músculos importantes',
      idea: 'Los músculos tiran de los huesos y así te mueves.',
      bloques: [musculos('sencillo', MUSCULOS_DE.p3)],
      repaso: repaso(
        ['¿Qué músculo dobla el codo?', 'El bíceps.'],
        ['¿Dónde están los gemelos?', 'En la parte de atrás de la pierna, debajo de la rodilla.'],
      ),
    },
    {
      id: 'circuito', titulo: 'Qué es un circuito',
      idea: 'Un circuito es un recorrido con varias estaciones. En cada estación se hace un ejercicio.',
      bloques: [
        lista('Cómo funciona', 'Cada grupo empieza en una estación.', 'Suena la señal: todos trabajan.', 'Suena otra vez: descansan y pasan a la siguiente.'),
        ritmos({ nombre: 'Trabajo y descanso', trabajo: 20, descanso: 25, capacidad: 'fuerza', texto: 'Así tu cuerpo se recupera.' }),
        ojo('Descansar también es parte del circuito.'),
      ],
      repaso: repaso(
        ['¿Qué es una estación?', 'Cada lugar del circuito donde se hace un ejercicio.'],
        ['¿Para qué sirve el descanso?', 'Para que el cuerpo se recupere y puedas hacer bien el siguiente ejercicio.'],
      ),
    },
    {
      id: 'cuidado', titulo: 'Cuida tu cuerpo',
      idea: 'Primero calientas, luego juegas y al final te relajas.',
      bloques: [
        lista('Recuerda', 'Al calentar, empieza suave y ve subiendo.', 'Al hacer ejercicio tu corazón late más deprisa. Es normal.', 'Bebe agua y respira tranquilo al terminar.'),
        texto('Si algo te duele o te mareas, para y avisa a tu maestra o a tu maestro.'),
      ],
      repaso: repaso(['¿Qué haces si sientes dolor?', 'Parar y avisar a una persona adulta.']),
    },
  ],
}
