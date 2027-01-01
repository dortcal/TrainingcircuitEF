# Estado del proyecto

Versión 1.5.0, 1 de enero de 2027: 100 ejercicios nuevos, hasta 344. La 1.4.1 (1 de enero de 2027) hizo que la portada mostrara sus figuras desde el primer momento. La 1.4.0 (26 de diciembre de 2026) trajo los exámenes tipo test por cursos, corregidos con la cámara, y apuntes de teoría en pantalla y en PDF. La aplicación se publica en <https://educadozc.es/trainingef/>.

## Terminado

- [x] Investigación, elección de tecnologías y arquitectura modular.
- [x] Identidad visual propia, portada animada y navegación para ratón, dedo y teclado.
- [x] Biblioteca: 344 ejercicios en 8 capacidades, todos con ficha completa y animación en 3D. La segunda colección está en `src/dominio/ejercicios/originales` y la pliometría, en `src/dominio/ejercicios/pliometria.ts`; la tercera colección (1.5.0), en `src/dominio/ejercicios/tercera`.
- [x] Anatomía: figura que se gira, se toca y enlaza cada músculo con sus ejercicios.
- [x] Laboratorio: arrastrar estaciones, siete formatos, tiempos, material, plano de la pista y deshacer.
- [x] Análisis razonado, con propuestas que se aplican con un toque y espacio para justificar decisiones.
- [x] 14 circuitos de ejemplo, que se usan tal cual o se copian.
- [x] Apuntes de teoría para ocho cursos, de 3.º de Primaria a 4.º de ESO, con láminas rotuladas, preguntas de repaso y PDF.
- [x] Zona docente con contraseña: exámenes tipo test por curso en dos modelos, hojas de respuestas, plantilla, corrección con la cámara o con fotos, notas y análisis por pregunta.
- [x] Currículo de Educación Física de Canarias citado literalmente, de 2.º ciclo de Primaria a 4.º de ESO.
- [x] Guardado automático, papelera, archivo, enlace y código QR.
- [x] Presentación y dirección de la sesión con reloj, avisos y rotaciones.
- [x] PDF del circuito y carteles para la pista.
- [x] Licencia CC BY-NC-ND 4.0 y autoría en la portada.
- [x] Funcionamiento sin conexión y actualización voluntaria.
- [x] Pruebas automáticas y revisión en móvil, tableta, portátil y pizarra de 1920 × 1080.
- [x] Revisión automática de accesibilidad (axe, WCAG 2.2 AA) sin avisos en ninguna pantalla.

## Pendiente

Por orden de importancia.

- [ ] **Revisión docente de las fichas.** Los contenidos están redactados con criterio técnico y fuentes generales, pero nadie de Educación Física los ha revisado uno a uno. Conviene hacerlo antes de usarlos con alumnado, empezando por seguridad, etapa recomendada y dosis.
- [ ] **Revisión docente de los apuntes.** El reparto por cursos se ha contrastado con los Decretos 211/2022 y 30/2023, que no concretan qué músculos, tipos de circuito o descansos corresponden a cada curso: ese detalle es una propuesta propia.
- [ ] **Revisión docente del banco de exámenes.** Son 303 preguntas escritas y las que salen de las láminas y los ejercicios. Proceden de los apuntes, así que dependen de su revisión.
- [ ] **Corrección con hojas de verdad.** El lector se ha probado con más de cien imágenes simuladas a partir de los PDF (torcidas, curvadas, con sombra, a lápiz y a bolígrafo) y con una cámara simulada. Falta imprimir, marcar y pasar un grupo real antes de poner notas con él.
- [ ] **Prueba en equipos reales del centro.** El 3D solo se ha probado con un procesador sin tarjeta gráfica. Falta ver la fluidez en una pizarra, una tableta y un portátil del aula.
- [ ] **Enseñanzas mínimas estatales de ESO.** No se pudo leer el texto del Real Decreto 217/2022.
- [ ] **Rúbricas** de autoevaluación, coevaluación y evaluación docente. La estructura y su sección en el PDF están preparadas; el contenido debe validarlo el profesorado.
- [ ] **Nombre definitivo.** Se cambia en tres archivos, indicados en [Ampliar los contenidos](ampliar.md).

## Ideas para más adelante

- Prueba de tiempo de reacción y juego de ritmo dentro de la biblioteca.
- Más ejercicios con alternativas en silla de ruedas, con animación propia.
- Compartir circuitos dentro de un centro, con un espacio común. Exige servidor, cuentas y una decisión sobre protección de datos.
- Traducción a otros idiomas para programas bilingües.

## Límites conocidos

- Los circuitos viven en el navegador de cada equipo. Si se borran los datos del navegador se pierden, salvo que se haya guardado una copia.
- El mapa muscular y los porcentajes son estimaciones didácticas, no mediciones.
- Tres modelos de músculos (dorsal ancho, recto abdominal y transverso) son didácticos y no proceden de un atlas anatómico.
- Las adaptaciones para otras necesidades están escritas, pero no animadas.
- Los exámenes y las notas también viven en el navegador. Safari puede borrar los datos de una web que lleva días sin abrirse: hay que guardar copia después de corregir.
- La zona docente protege con cifrado, no con un servidor: aguanta tanto como la contraseña. Véase [Decisiones técnicas](decisiones-tecnicas.md#11-zona-docente-y-exámenes).
- La hoja de respuestas admite hasta 40 preguntas y números de lista del 1 al 39.
- Hace falta un navegador de finales de 2022 o posterior.
