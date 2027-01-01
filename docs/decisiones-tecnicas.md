# Decisiones técnicas

Este documento explica qué se eligió, qué se descartó y por qué. Los números de rendimiento y tamaño son de la versión 1.0.0.

## 1. Punto de partida

La aplicación tiene que funcionar en el aula real: ordenadores de distintas épocas, pizarras táctiles, tabletas y móviles, con una conexión que a veces falla y sin permiso para instalar programas. De ahí salen cuatro condiciones que mandan sobre las demás:

1. Sitio estático, sin servidor ni cuentas.
2. Todo lo necesario viaja con la aplicación y queda guardado en el equipo.
3. Las animaciones tienen que ser movimiento de verdad, no imágenes, y pesar poco.
4. Los contenidos se amplían sin tocar el resto del programa.

## 2. Tecnologías

| Necesidad | Elección | Alternativa descartada y motivo |
| --- | --- | --- |
| Interfaz | React 19 y TypeScript 7 | HTML y JavaScript sin biblioteca: el laboratorio tiene demasiados estados que mantener a mano. |
| Compilación | Vite 8 | Un marco con servidor (Next y similares): no aporta nada a un sitio estático. |
| 3D | three.js, usado directamente | Una capa de React para 3D: complicaba compartir un único contexto gráfico entre decenas de miniaturas. |
| Arrastrar y soltar | dnd-kit | La función nativa del navegador: no responde al dedo en tabletas ni pizarras. |
| PDF | jsPDF, cargado solo al exportar | Imprimir la página: no garantiza la misma maquetación en cada equipo. |
| Datos | IndexedDB, con acceso propio | `localStorage`: es pequeño, bloquea la página y guarda solo texto. |
| Estado | Almacén propio de unas 30 líneas | Una biblioteca de estado: aquí hay un solo documento abierto y una lista. |
| Direcciones | Tras almohadilla (`#/biblioteca`) | Rutas normales: exigen configurar el servidor y GitHub Pages no lo permite. |
| Estilos | CSS con variables, un archivo por pantalla | Una colección de componentes: habría dado aspecto de plantilla. |

Las dependencias que llegan al navegador son once, contando las dos tipografías.

## 3. Estructura

```
src/
  dominio/        Contenidos y reglas. No conoce la interfaz ni el 3D, y se prueba sin navegador.
    capacidades, etapas, materiales, musculos
    ejercicios/   Fichas, una lista por capacidad.
    circuitos/    Modelo, operaciones, cálculo de tiempos, colocación en pista, análisis, ejemplos y sesión.
    teoria/       Apuntes: un archivo por curso, con temas hechos de bloques.
    examenes/     Montaje de los modelos, notas, análisis y medidas de la hoja de respuestas.
    evaluacion/   Contratos para las futuras rúbricas y referencias curriculares comprobadas.
  movimiento/     Animaciones descritas con posturas y el motor que las convierte en movimiento.
  escena/         Dibujo en 3D: figura, ropa, músculos, material deportivo, cámara y portada.
  pdf/            Una sección por archivo.
  lector/         Reconoce la hoja de respuestas en una imagen.
  persistencia/   Guardar, leer con migraciones, archivo y enlace. Cifrado de la zona docente.
  estado/         Circuito abierto, lista, papelera, deshacer y rehacer.
  nucleo/         Utilidades: rutas, almacén, cronómetro, sonido, modo sin conexión.
  ui/             Pantallas y controles.
  estilos/        Una hoja por pantalla o componente.
public/           Figura en 3D, miniaturas, tipografías del PDF e iconos.
herramientas/     Generación de la figura, las miniaturas, los iconos y la copia sin conexión.
pruebas/          Pruebas automáticas.
```

La regla que mantiene el orden es la dirección de las dependencias: `ui` usa todo lo demás, `dominio` no usa nada de fuera.

### Volver a la pantalla anterior

El botón «Volver» (`ui/Volver.tsx`) retrocede dentro de la aplicación y nunca sale de ella. Cada entrada del historial del navegador lleva anotado de qué pantalla viene (`nucleo/recorrido.ts`); si no viene de ninguna, porque se entró por un enlace o un QR, el botón lleva a la pantalla de la que cuelga: de una ficha a la biblioteca, de un circuito a «Mis circuitos». Hace lo mismo que el retroceso del navegador, así que se pueden mezclar.

Al volver, cada pantalla conserva los filtros y se recoloca tomando como referencia el enlace por el que se salió, no solo la altura, porque las tarjetas que no se ven tienen una altura estimada. Los enlaces que cierran una pantalla (salir de la sesión, «Todos los ejemplos») usan `regresa`, para que «Volver» no reabra lo que se acaba de cerrar.

## 4. Animaciones

Es la decisión más importante del proyecto. Se valoraron cuatro caminos:

- **Vídeo o secuencias grabadas.** Piden cientos de megas, no se pueden girar y no permiten iluminar músculos.
- **Archivos de captura de movimiento.** Las colecciones libres no cubren ejercicios escolares y mezclan licencias.
- **Dibujo 2D animado.** Ligero, pero no enseña la profundidad: una sentadilla se entiende girándola.
- **Movimiento calculado a partir de posturas clave.** Es lo que se eligió.

Cada animación es una lista corta de posturas («pies aquí, flexión de rodilla de 98°, manos al frente») con su tiempo. El motor calcula el resto al abrir el ejercicio:

1. Resuelve cada postura con cinemática inversa: dónde se apoyan pies y manos, y qué ángulo exige eso en cada articulación.
2. Coloca la pelvis para que el centro de masas caiga sobre los apoyos, con la proporción de masa por segmento de De Leva (1996).
3. Interpola con curvas suaves y clava los apoyos para que los pies no patinen.
4. Aplica la caída libre en los saltos: el tiempo en el aire corresponde a la altura.
5. Evita que el cuerpo atraviese el suelo y añade la respiración y el movimiento del pelo.

Un control automático revisa cada animación: contacto con el suelo, apoyos que resbalan y límites de las articulaciones. No sustituye a mirarla.

Las 344 animaciones ocupan unos 86 KB comprimidos. Se pueden corregir como texto, girar, ralentizar, congelar por fases y convertir en las imágenes del PDF.

La misma figura tiene dos aspectos. En **Técnica** se ve a una persona con ropa deportiva. En **Músculos** aparece un modelo anatómico que se deforma con el mismo esqueleto. Los músculos se marcan en rojo si trabajan más, en ámbar si ayudan o sujetan y en azul claro si se estiran. Nunca dependen solo del color: siempre hay una lista con los nombres.

El modelo anatómico procede de BodyParts3D y está adaptado a la postura y las proporciones de la figura. El dorsal ancho, el recto abdominal y el transverso no están en ese atlas y se modelaron para este proyecto: son didácticos, no una segmentación clínica.

### Rendimiento del 3D

- Hay un único contexto gráfico para toda la aplicación. Cada miniatura es un lienzo normal donde se copia el resultado, así que una página con cien ejercicios no agota los recursos del equipo.
- Solo se dibuja lo que se ve y ha cambiado.
- Si el equipo no llega a los fotogramas necesarios, baja la resolución por su cuenta.
- El cálculo del movimiento se hace en un hilo aparte.
- La portada no espera al 3D (motor, figura y cálculo suman más de 1 MB). Enseña desde el principio las mismas figuras, quietas: dos imágenes de `src/recursos`, una para pantallas altas y otra para anchas, hechas con la propia escena y colocadas con las mismas medidas (`marcasDe`). La escena aparece encima. Si cambian los accesos de la portada, hay que repetirlas con `herramientas/taller/portada.mjs`.
- Las miniaturas quietas son imágenes creadas con el mismo motor. La animación arranca justo desde ese instante.
- Sin gráficos 3D, la aplicación funciona entera con esas imágenes, incluido el PDF.
- Con la preferencia de movimiento reducido activada, nada se mueve hasta que se pulsa.

## 5. Modelo de datos

**Ejercicio.** Identificador estable, capacidad principal y complementarias, tipos, patrón de movimiento, objetivo, posición inicial, pasos, posición final, claves, errores con su corrección, músculos según su papel, material por persona o por puesto, espacio en metros, nivel, etapas, esfuerzo, impacto, dosis por etapa, variantes, adaptaciones y seguridad.

**Circuito.** Datos generales, formato, tiempos, participantes, material disponible, medidas de la pista y lista de estaciones. Cada estación guarda el identificador del ejercicio y sus ajustes, nunca una copia de la ficha: si se mejora una ficha, mejora en todos los circuitos.

Los identificadores publicados no se cambian. Si un ejercicio se retirase, el circuito se abriría igualmente y avisaría de la estación que falta.

### Versiones

Cada circuito lleva el número de esquema con el que se guardó. Al leerlo, venga del navegador, de un archivo o de un enlace, pasa por dos filtros:

1. **Migración** paso a paso hasta el esquema actual (`src/persistencia/migraciones.ts`).
2. **Comprobación campo a campo:** lo que falta o no se entiende toma un valor válido y se avisa de ello.

Así, una versión futura abre los circuitos de hoy, y un enlace manipulado no rompe la aplicación.

## 6. Persistencia

- Se guarda solo, unos instantes después de cada cambio.
- Las pantallas hablan con una interfaz (`Repositorio`) y no con IndexedDB. Añadir más adelante un servidor del centro significa escribir otra implementación.
- Si el navegador no permite guardar, por ejemplo en modo privado, se trabaja en memoria y la aplicación lo dice.
- Lo borrado pasa treinta días en la papelera.
- El enlace para compartir contiene el circuito completo, comprimido. No se sube a ningún sitio. Usa la dirección de la página, salvo que al construir se fije otra con `VITE_DIRECCION`.

## 7. Análisis del circuito

El análisis no pone nota. Calcula y explica: tiempos, reparto de capacidades, carga por grupo muscular, estaciones seguidas que repiten músculos, relación entre esfuerzo y pausa, saltos acumulados, material y espacio. Cada observación dice qué ocurre, por qué importa y qué se puede hacer. El equipo puede aplicar el cambio o **justificar por qué lo deja así**, y esa justificación se guarda y sale en el PDF.

Los porcentajes de capacidades proceden de una regla sencilla: el 70 % del tiempo de cada estación cuenta para su capacidad principal y el 30 % se reparte entre las complementarias. Es un convenio propio para poder comparar circuitos, no una medida fisiológica.

## 8. Exportación

El PDF se dibuja en el navegador con tipografías propias y texto seleccionable. Cada sección es un módulo independiente en `src/pdf`: portada, resumen, estaciones, preparación de la presentación y carteles. La sección de evaluación ya existe y aparecerá sola en cuanto haya rúbricas registradas.

Los apuntes tienen su propio documento, `src/pdf/apuntes.ts`. La pantalla y el PDF leen los mismos datos, así que un texto se corrige una sola vez. Las láminas de músculos son imágenes fijas de `public/teoria`; los nombres y sus líneas se dibujan encima desde `src/dominio/teoria/lamina.ts`, y por eso se ven aunque el equipo no tenga 3D.

## 9. Sin conexión y actualizaciones

En la primera visita, la copia empieza cuando la primera pantalla ya se ve (`src/nucleo/arranque.ts`): antes competía con ella por la red y descargaba la figura dos veces. Primero se guarda lo imprescindible; después, en segundo plano y con prioridad baja, las miniaturas, las láminas de los apuntes y el PDF. En total son unos 5 MB. La pantalla **Para docentes** dice si el equipo ya está listo.

Una versión nueva no interrumpe nada: se avisa y se aplica cuando alguien lo decide. Nunca durante una sesión. Solo se descargan los archivos que han cambiado.

## 10. Seguridad y privacidad

- La versión compilada incluye una política de contenido que impide pedir nada a otros sitios.
- No se recogen datos personales. El campo de equipo recomienda usar un nombre de grupo.
- Todo lo que llega de fuera, sea archivo o enlace, se comprueba antes de usarse.

## 11. Zona docente y exámenes

### Qué protege la contraseña

La aplicación es un sitio estático de un repositorio público. Una contraseña comprobada en el navegador no protegería nada: cualquiera podría leer el código y saltársela. Por eso no hay comprobación, hay **cifrado**:

- El banco de preguntas se publica cifrado con AES-256-GCM. La llave se obtiene de la contraseña con PBKDF2-SHA256 y 600 000 vueltas. Ni la contraseña ni un resumen suyo están en el código.
- Dentro del banco va otra llave, fija, con la que se cifran los exámenes, las notas, las copias de seguridad y el enlace que lleva un examen al móvil. Así se puede cambiar la contraseña sin perder lo guardado.
- La llave abierta solo vive en la memoria de la página. Al recargar, al pulsar «Cerrar la zona» o tras 20 minutos sin uso hay que volver a entrar.

**Límite:** el archivo cifrado es público, de modo que alguien puede descargarlo y probar contraseñas en su equipo sin que nadie lo note. Las 600 000 vueltas lo hacen lento, pero la seguridad es la de la contraseña: larga, sin datos personales y sin usarla en otro sitio. Un acceso comprobado en un servidor evitaría ese ataque, a cambio de configurar el servidor y de no poder abrir la zona sin conexión.

El código de las pantallas y del lector es público, como el resto. Lo reservado son las preguntas escritas, los exámenes y las notas.

### La hoja se explica sola

Una fila de 32 casillas dice el código del examen, el modelo, cuántas preguntas y opciones tiene y si es la plantilla, con 8 bits de control. Quien corrige no elige nada: pasa hojas de exámenes y modelos mezclados y cada nota va a su sitio. Si el dispositivo no conoce el examen, aprende las respuestas al enseñarle la plantilla.

Al descargar el primer PDF las preguntas quedan fijas. Es la única forma de garantizar que lo impreso y lo que sabe la aplicación coinciden.

### El lector

Está escrito para esta hoja, sin bibliotecas de visión: son unos 8 kB en otro hilo (`src/lector`). Busca las cuatro dianas, deshace la perspectiva, compara el papel con sus dos testigos para corregir la curvatura y mide cada círculo respecto al papel que tiene al lado, lo que lo hace indiferente a las sombras.

Una nota equivocada es peor que una hoja sin leer. Por eso exige dos lecturas iguales seguidas y, ante una marca floja, doble o mal borrada, se detiene y pregunta. Las hojas muy movidas o borrosas no se leen.

La nota se guarda por número de lista. La aplicación no pide nombres.

## 12. Accesibilidad

- Los controles principales miden al menos 44 píxeles, y la letra crece en las pantallas grandes, más aún si son táctiles.
- Todo lo que se arrastra se puede hacer también con botones y con teclado.
- Foco visible, textos para lector de pantalla y contraste suficiente. La revisión automática con axe (WCAG 2.2 AA) no da avisos en ninguna pantalla, en ordenador ni en móvil.
- La tipografía de lectura es Atkinson Hyperlegible Next, pensada para distinguir letras parecidas.

## 13. Rigor

- **Escolar, no adulto.** Sin cargas máximas ni programas de rendimiento. La fuerza máxima se explica como concepto, no se practica.
- **Explicación separada de recomendación.** Las fichas de capacidades enseñan; las dosis se presentan como orientación por etapa.
- **Sin normativa inventada.** Solo se muestran textos curriculares leídos en la fuente oficial, con su enlace, su fecha de consulta y su estado. Lo que no se pudo leer aparece como pendiente.

## 14. Pruebas

`npm test` comprueba, entre otras cosas, que cada ejercicio tiene ficha completa y animación con el mismo identificador, que los ejemplos caben en su tiempo y su espacio, que el reloj no se desvía, que los circuitos sobreviven a guardar, exportar y compartir, que ninguna referencia curricular marcada como verificada carece de fuente, y que el lector entiende hojas de respuestas dibujadas de lado, tumbadas, en sombra o con marcas dudosas.
