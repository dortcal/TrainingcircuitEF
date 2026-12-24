import { MUSCULOS_DE, PAREJA } from './comun'
import { type Curso, ejercicios, formatos, lista, musculos, ojo, pasos, repaso, ritmos, tabla, terminos, texto } from './tipos'

export const ESO_3: Curso = {
  id: 'eso-3', numero: '3.º', nombre: '3.º de ESO', etapa: 'eso2',
  entrada: 'Por qué mejora el cuerpo: principios del entrenamiento, control de la intensidad y papel de cada músculo en un gesto.',
  temas: [
    {
      id: 'capacidades', titulo: 'Capacidades y energía',
      idea: 'La intensidad y la duración deciden de dónde sale la mayor parte de la energía.',
      bloques: [
        terminos('Dos vías',
          ['Aeróbica', 'Usa oxígeno. Domina en esfuerzos suaves o medios y largos. Da mucha energía, pero despacio.', 'resistencia'],
          ['Anaeróbica', 'No depende del oxígeno en ese momento. Domina en esfuerzos cortos e intensos. Da energía deprisa, pero se agota antes.', 'velocidad']),
        texto('Las dos vías funcionan siempre a la vez. Lo que cambia es cuánto aporta cada una.'),
        tabla('Tipos de cada capacidad', ['Capacidad', 'Tipos', 'Ejemplo'],
          ['Fuerza', 'Máxima, explosiva y resistencia', 'Salto, plancha'],
          ['Resistencia', 'Aeróbica y anaeróbica', 'Carrera continua, intervalos intensos'],
          ['Velocidad', 'Reacción, gestual, aceleración y máxima', 'Salida, pase, carrera de 30 m'],
          ['Flexibilidad', 'Activa y pasiva; estática y dinámica', 'Estiramiento mantenido, balanceo de pierna']),
        ejercicios('Compara la energía que piden', 'marcha-nordica', 'escaladores', 'carrera-lanzada'),
      ],
      repaso: repaso(
        ['¿Qué vía domina en una carrera suave de 20 minutos?', 'La aeróbica.'],
        ['¿Es cierto que en un esprint solo funciona la vía anaeróbica?', 'No. Las dos funcionan a la vez, pero domina la anaeróbica.'],
        ['¿Qué ventaja y qué límite tiene la vía anaeróbica?', 'Da energía muy deprisa, pero se agota pronto.'],
      ),
    },
    {
      id: 'coordinativas', titulo: 'Capacidades coordinativas en el deporte',
      idea: 'En una situación real hay que percibir, decidir y ejecutar.',
      bloques: [
        pasos('Qué ocurre en cada acción', 'Percibes: dónde está el balón, quién se mueve.', 'Decides: qué respuesta conviene.', 'Ejecutas: el sistema nervioso coordina los músculos.', 'Corriges: comparas el resultado con lo que querías.'),
        tabla('En qué fijarse', ['Capacidad', 'De qué depende'],
          ['Coordinación', 'Ritmo, orden de los segmentos y precisión'],
          ['Equilibrio', 'Base de apoyo, altura del centro de gravedad y propiocepción'],
          ['Agilidad', 'Frenada, cambio de apoyo, reaceleración y toma de decisiones']),
        ojo('Un recorrido de conos conocido entrena el cambio de dirección. Para trabajar la agilidad completa hace falta reaccionar a algo imprevisto.'),
        ejercicios('Compruébalo', 'pases-movimiento', 'salto-recepcion', 'roba-peto'),
      ],
      repaso: repaso(
        ['¿Cuáles son las fases de una acción motriz?', 'Percibir, decidir, ejecutar y corregir.'],
        ['¿Qué falta en un zigzag entre conos para ser agilidad completa?', 'Reaccionar a un estímulo imprevisto.'],
      ),
    },
    {
      id: 'musculos', titulo: 'Músculos superficiales y profundos',
      idea: 'Los músculos profundos estabilizan para que los superficiales muevan.',
      bloques: [
        musculos('completo', MUSCULOS_DE.e3),
        texto('Se llama zona media al conjunto de músculos que rodea el tronco y la pelvis: recto abdominal, oblicuos, transverso, erectores y glúteos, entre otros. Transmite la fuerza entre piernas y brazos.'),
      ],
      repaso: repaso(
        ['¿Qué músculo rodea el abdomen como una faja?', 'El transverso del abdomen.'],
        ['¿Qué función tiene el manguito rotador?', 'Centrar, estabilizar y hacer girar el hombro.'],
        ['¿Para qué sirve la zona media al lanzar?', 'Para estabilizar el tronco y transmitir la fuerza de las piernas a los brazos.'],
      ),
    },
    {
      id: 'agonista', titulo: 'El papel de cada músculo',
      idea: 'El papel depende del gesto, no del músculo.',
      bloques: [
        terminos('Cuatro papeles',
          ['Agonista', 'Principal responsable del movimiento.'],
          ['Sinergista', 'Colabora con el agonista.'],
          ['Antagonista', 'Actúa en sentido contrario. Regula y frena.'],
          ['Fijador o estabilizador', 'Sujeta una zona para que otra pueda moverse.']),
        { tipo: 'parejas', nombres: ['Agonista', 'Antagonista'], items: [PAREJA.empuja, PAREJA.tira, PAREJA.codoDobla, PAREJA.rodillaDobla, PAREJA.caderaDobla, PAREJA.caderaEstira, PAREJA.caderaAbre, PAREJA.puntillas, PAREJA.troncoDobla] },
        texto('A veces agonista y antagonista se activan a la vez para dar estabilidad. Se llama coactivación y ocurre, por ejemplo, al caer de un salto.'),
        tabla('Ejemplo: flexión de brazos', ['Papel', 'Músculos'],
          ['Agonistas', 'Pectoral mayor y tríceps'],
          ['Sinergistas', 'Deltoides anterior y serrato'],
          ['Estabilizadores', 'Abdominales y glúteos'],
          ['Antagonistas', 'Dorsal y bíceps']),
      ],
      repaso: repaso(
        ['En una flexión de brazos, ¿qué papel tienen los abdominales?', 'Estabilizadores: mantienen el tronco firme.'],
        ['¿Qué es la coactivación?', 'La activación a la vez de agonista y antagonista para dar estabilidad.'],
        ['Tu circuito tiene cuatro ejercicios de empuje. ¿Qué añadirías?', 'Ejercicios de tracción, para trabajar dorsal, romboides y bíceps.'],
      ),
    },
    {
      id: 'principios', titulo: 'Principios del entrenamiento',
      idea: 'El cuerpo se adapta al esfuerzo si es suficiente, progresivo y deja tiempo para recuperarse.',
      bloques: [
        terminos('',
          ['Individualización', 'Cada persona parte de un nivel distinto.'],
          ['Progresión', 'El esfuerzo aumenta poco a poco.'],
          ['Continuidad', 'Hace falta regularidad. Lo que no se practica se pierde.'],
          ['Especificidad', 'Mejora sobre todo lo que se trabaja.'],
          ['Variedad', 'Cambiar los estímulos mantiene la mejora y la motivación.'],
          ['Recuperación', 'La mejora ocurre al descansar después del esfuerzo.']),
        ojo('Las agujetas no indican que hayas trabajado bien. Solo indican un esfuerzo al que no tenías costumbre.'),
      ],
      repaso: repaso(
        ['Quieres mejorar la resistencia y solo haces estiramientos. ¿Qué principio no cumples?', 'El de especificidad.'],
        ['Aumentas de 20 a 60 minutos en una semana. ¿Qué principio no cumples?', 'El de progresión.'],
        ['¿Por qué dos personas no deben hacer siempre lo mismo?', 'Por el principio de individualización: parten de niveles distintos.'],
      ),
    },
    {
      id: 'circuitos', titulo: 'Elegir el circuito según el objetivo',
      idea: 'Tipo de circuito, orden de las estaciones y descanso tienen que apuntar al mismo objetivo.',
      bloques: [
        formatos(true, 'estaciones', 'tiempo', 'repeticiones', 'intervalico', 'parejas', 'cooperativo', 'combinado'),
        ritmos(
          { nombre: 'Fuerza resistencia', trabajo: 35, descanso: 25, capacidad: 'fuerza', texto: 'Alterna tren superior, tronco y tren inferior.' },
          { nombre: 'Resistencia aeróbica', trabajo: 45, descanso: 15, capacidad: 'resistencia', texto: 'Densidad alta con intensidad moderada, 3:1.' },
          { nombre: 'Resistencia por intervalos', trabajo: 30, descanso: 30, capacidad: 'resistencia', texto: 'Intensidad más alta, 1:1.' },
          { nombre: 'Fuerza explosiva', trabajo: 10, descanso: 40, capacidad: 'agilidad', texto: 'Pocas repeticiones de calidad, 1:4.' },
          { nombre: 'Velocidad', trabajo: 6, descanso: 30, capacidad: 'velocidad', texto: 'Recuperación casi completa, 1:5 o más.' },
        ),
        lista('El orden importa', 'Velocidad, saltos y técnica difícil: al principio, sin cansancio.', 'Fuerza resistencia y resistencia: después.', 'Flexibilidad: al final o como recuperación activa.', 'Evita dos estaciones seguidas con los mismos agonistas.'),
      ],
      repaso: repaso(
        ['¿Por qué los saltos van al principio?', 'Porque necesitan calidad y con cansancio empeora la técnica y aumenta el riesgo.'],
        ['¿Qué relación de trabajo y descanso es 45 segundos y 15 segundos?', '3:1.'],
        ['Dos estaciones seguidas son sentadilla y zancada. ¿Qué problema hay?', 'Repiten los mismos agonistas, cuádriceps y glúteo mayor, sin descanso.'],
      ),
    },
    {
      id: 'intensidad', titulo: 'Controlar la intensidad',
      idea: 'Combina el pulso con lo que sientes: ninguno basta por separado.',
      bloques: [
        texto('La frecuencia cardíaca máxima se puede estimar con una fórmula. Una de las más usadas es 208 − 0,7 × edad. Con 14 años: 208 − 9,8 = 198,2, unas 198 pulsaciones por minuto.'),
        tabla('Zonas orientativas para esa estimación', ['Intensidad', 'Parte de la máxima', 'Pulsaciones', 'Escala de 0 a 10'],
          ['Moderada', 'Del 64 al 76 %', 'De 127 a 150', '5 o 6'],
          ['Vigorosa', 'Del 77 al 95 %', 'De 152 a 188', '7 u 8']),
        ojo('La fórmula es una media. Tu máxima real puede ser diez o más pulsaciones distinta, así que usa también la prueba del habla. No hace falta alcanzarla ni medirla.'),
      ],
      repaso: repaso(
        ['Estima la frecuencia cardíaca máxima con 15 años.', '208 − 10,5 = 197,5. Unas 198 pulsaciones por minuto.'],
        ['¿Por qué no basta con la fórmula?', 'Porque es una media y cada persona puede alejarse bastante de ella.'],
      ),
    },
    {
      id: 'seguridad', titulo: 'Prevención y primeros auxilios',
      idea: 'La mejor lesión es la que no ocurre. Si ocurre, el orden es proteger, avisar y socorrer.',
      bloques: [
        lista('Prevenir', 'Calentamiento general y específico.', 'Técnica correcta antes de sumar velocidad o repeticiones.', 'Espacio y material revisados.', 'Descanso suficiente e hidratación.'),
        pasos('Conducta PAS', 'Proteger: evita que haya más personas heridas.', 'Avisar: llama a una persona adulta y, si es grave, al 112.', 'Socorrer: ayuda solo en lo que sepas hacer.'),
      ],
      repaso: repaso(
        ['¿Qué significa PAS?', 'Proteger, avisar y socorrer.'],
        ['¿A qué número se llama en una emergencia?', 'Al 112.'],
      ),
    },
  ],
}
