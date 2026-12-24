import { MUSCULOS_DE } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, repaso, ritmos, terminos, texto } from './tipos'

export const PRIMARIA_4: Curso = {
  id: 'primaria-4', numero: '4.º', nombre: '4.º de Primaria', etapa: 'ciclo2',
  entrada: 'Cómo se nota cada capacidad, nueve músculos ordenados por zonas y dos maneras de organizar un circuito.',
  temas: [
    {
      id: 'capacidades', titulo: 'Las capacidades físicas básicas',
      idea: 'Casi todos los juegos mezclan varias capacidades, pero suele haber una que manda.',
      bloques: [
        terminos('Qué son y cómo se notan',
          ['Fuerza', 'Vencer, sujetar o frenar un peso, que puede ser tu cuerpo. Notas los músculos duros y calientes.', 'fuerza'],
          ['Resistencia', 'Mantener un esfuerzo mucho tiempo. Respiras más deprisa y tienes calor.', 'resistencia'],
          ['Velocidad', 'Reaccionar o moverte en el menor tiempo posible. Dura solo unos segundos.', 'velocidad'],
          ['Flexibilidad', 'Estirar los músculos para llegar más lejos. Notas tirantez suave, nunca dolor.', 'flexibilidad']),
        ejercicios('Ejemplos', 'flexiones-inclinadas', 'marcha-activa', 'ida-vuelta', 'isquios-sentado'),
      ],
      repaso: repaso(
        ['En el pilla-pilla sales corriendo de golpe. ¿Qué capacidad manda?', 'La velocidad.'],
        ['¿Cómo debe sentirse un estiramiento?', 'Con una tirantez suave, sin dolor.'],
      ),
    },
    {
      id: 'coordinacion', titulo: 'Coordinación y equilibrio',
      idea: 'La coordinación y el equilibrio mejoran con la práctica: cuanto más variada, mejor.',
      bloques: [
        terminos('Tipos',
          ['Coordinación ojo y mano', 'Ajustas las manos a lo que ves: lanzar, atrapar o botar.', 'coordinacion'],
          ['Coordinación ojo y pie', 'Ajustas los pies a lo que ves: conducir o golpear un balón.', 'coordinacion'],
          ['Equilibrio estático', 'Te mantienes estable sin desplazarte.', 'equilibrio'],
          ['Equilibrio dinámico', 'Te mantienes estable mientras te mueves.', 'equilibrio']),
        ejercicios('Pruébalas', 'bote-alterno', 'una-pierna', 'linea-talon-punta'),
        ojo('Con los dos pies separados es más fácil mantener el equilibrio que con los pies juntos.'),
      ],
      repaso: repaso(
        ['Caminas sobre una línea sin salirte. ¿Qué equilibrio es?', 'Equilibrio dinámico, porque te estás moviendo.'],
        ['Atrapas un balón. ¿Qué coordinación usas?', 'La coordinación ojo y mano.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Músculos por zonas',
      idea: 'Un músculo solo sabe tirar. Al acortarse tira del hueso y mueve la articulación.',
      bloques: [
        texto('Las articulaciones son las uniones entre los huesos: el codo, la rodilla, el hombro, la cadera o el tobillo.'),
        musculos('sencillo', MUSCULOS_DE.p4),
      ],
      repaso: repaso(
        ['¿Qué músculo estira el codo?', 'El tríceps.'],
        ['Nombra dos músculos del muslo.', 'El cuádriceps, delante, y los isquiotibiales, detrás.'],
        ['¿Qué es una articulación?', 'La unión entre dos o más huesos, como el codo o la rodilla.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Circuitos por tiempo y por repeticiones',
      idea: 'En un circuito se alternan ejercicios distintos con descansos para que cada zona del cuerpo se recupere.',
      bloques: [
        formatos(false, 'tiempo', 'repeticiones'),
        ritmos({ nombre: 'Por tiempo', trabajo: 20, descanso: 25, capacidad: 'fuerza', texto: 'Descansas un poco más de lo que trabajas.' }),
        ojo('Si una estación es de piernas, la siguiente puede ser de brazos. Así unas descansan mientras los otros trabajan.'),
      ],
      repaso: repaso(
        ['Haces 10 sentadillas y pasas a la siguiente estación. ¿Qué circuito es?', 'Un circuito por repeticiones.'],
        ['¿Por qué conviene cambiar de zona del cuerpo en cada estación?', 'Para que unos músculos descansen mientras trabajan otros.'],
      ),
    },
    {
      id: 'cuidado', titulo: 'Esfuerzo y seguridad',
      idea: 'Escucha a tu cuerpo: tú puedes subir o bajar el esfuerzo.',
      bloques: [
        terminos('El semáforo del esfuerzo',
          ['Verde', 'Puedes hablar sin problema. Es un esfuerzo suave.'],
          ['Amarillo', 'Hablas con frases cortas. Es un buen esfuerzo.'],
          ['Rojo', 'Casi no puedes hablar. Baja el ritmo.']),
        lista('Antes y después', 'Calienta moviendo todo el cuerpo, de suave a más rápido.', 'Mira que el suelo esté libre y el material, en su sitio.', 'Termina despacio, respira y bebe agua.'),
      ],
      repaso: repaso(
        ['Casi no puedes hablar. ¿En qué color estás y qué haces?', 'En rojo. Bajo el ritmo.'],
        ['¿Para qué calentamos?', 'Para preparar el cuerpo poco a poco antes del esfuerzo.'],
      ),
    },
  ],
}
