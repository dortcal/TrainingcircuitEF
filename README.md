# TRAINING EF

Laboratorio de entrenamiento para Educación Física. El alumnado de 2.º y 3.er ciclo de Primaria y de ESO aprende qué son las capacidades físicas, estudia ejercicios en movimiento, diseña su propio circuito, lo revisa con datos y dirige la sesión con toda la clase.

Funciona en el navegador, sin instalar nada, sin cuentas y sin conexión después de la primera visita.

![Portada con seis accesos: cada uno es una figura en movimiento sobre una pista azul](docs/imagenes/portada.webp)

## Qué incluye

| Zona | Qué se hace en ella |
| --- | --- |
| **Biblioteca** | 244 ejercicios animados en 3D, con filtros por capacidad, músculo, material, espacio, etapa y dificultad. |
| **Ficha de ejercicio** | Animación con control de velocidad, fases y giro; músculos que trabajan más, que ayudan y que se estiran; técnica, errores, seguridad, variantes y adaptaciones. |
| **Capacidades físicas** | Ocho capacidades explicadas para el alumnado, con sus tipos y ejemplos. |
| **Anatomía muscular** | Figura en 3D que se gira y se toca. Cada músculo enseña dónde está, qué hace y en qué ejercicios trabaja. |
| **Apuntes por cursos** | La teoría de los circuitos en ocho niveles, de 3.º de Primaria a 4.º de ESO, con preguntas de repaso y descarga en PDF. |
| **Zona docente** | Con contraseña. Exámenes tipo test por curso en dos modelos, hojas de respuestas y corrección con la cámara. |
| **Laboratorio** | Diseñar el circuito arrastrando ejercicios, colocarlo en la pista, revisarlo y presentarlo. Siete formatos de organización. |
| **Circuitos de ejemplo** | 14 circuitos listos para usar o copiar, con las razones de su diseño y retos para cambiarlos. |
| **Dirigir la sesión** | Reloj a pantalla completa con avisos, grupos, rotaciones y demostración de cada estación. |
| **PDF y compartir** | Dossier del circuito, carteles para la pista, enlace, código QR y archivo. |

| Músculos | Laboratorio | Sesión |
| --- | --- | --- |
| ![Sentadilla con los músculos que trabajan en rojo](docs/imagenes/musculos.webp) | ![Circuito de seis estaciones en el laboratorio](docs/imagenes/laboratorio.webp) | ![Reloj de la sesión con ocho estaciones](docs/imagenes/sesion.webp) |

## Ponerla en marcha

Hace falta [Node.js](https://nodejs.org), versión 22.12 o una LTS posterior.

```bash
npm ci            # instala las dependencias
npm run dev       # abre la aplicación en http://localhost:5173
npm test          # pruebas automáticas
npm run build     # comprueba los tipos y genera la carpeta dist
npm run preview   # sirve dist tal como se publicará
```

El modo sin conexión solo existe en la versión compilada: se prueba con `npm run build` y `npm run preview`.

## Publicarla

`dist` es un sitio estático con rutas relativas. Sirve en GitHub Pages, en la web de un centro, en un subdirectorio o en cualquier alojamiento con HTTPS.

La versión pública está en <https://educadozc.es/trainingef/>. Es la carpeta `trainingef/` del repositorio `dortcal/educadozc`: su README explica cómo actualizarla.

Con GitHub Pages:

1. En **Settings > Pages > Build and deployment > Source**, elegir **GitHub Actions**.
2. En **Actions > Publicar**, pulsar **Run workflow**. A partir de ahí, cada cambio en `main` se comprueba y se publica solo.

La corrección con la cámara necesita HTTPS y que el alojamiento no la bloquee. Si envía la cabecera `Permissions-Policy: camera=()`, hay que cambiarla por `camera=(self)` en la carpeta de la aplicación. Sin ese cambio se puede corregir con fotos.

Quien ya la tenga abierta verá el aviso «Hay una versión nueva» y decidirá cuándo actualizar. Los circuitos guardados se conservan.

Los enlaces y códigos QR para compartir usan la dirección de la propia página. Si la aplicación va dentro de otra cosa, como un paquete de eXeLearning, esa dirección no le sirve a nadie más. Hay dos salidas al construirla:

```bash
VITE_DIRECCION=https://dortcal.github.io/TrainingcircuitEF/ npm run build   # los enlaces apuntan a la versión publicada
VITE_DIRECCION=no npm run build                                             # se comparte solo por archivo
```

## Documentación

- [Decisiones técnicas](docs/decisiones-tecnicas.md): por qué está hecha así.
- [Ampliar los contenidos](docs/ampliar.md): añadir ejercicios, animaciones, ejemplos, preguntas de examen o rúbricas.
- [Estado del proyecto](docs/estado.md): qué está terminado, qué falta y qué límites tiene.
- [Créditos y licencias](docs/creditos.md): autoría, licencia, modelos, tipografías, programas y fuentes consultadas.

## Privacidad

Los circuitos se guardan en el propio navegador. No hay servidor, cuentas, publicidad ni seguimiento, y la versión publicada bloquea por diseño cualquier petición a otros sitios. Los exámenes y sus notas se guardan cifrados, con número de lista y sin nombres, y las imágenes de la cámara no se guardan ni se envían. En los equipos compartidos conviene usar nombres de equipo, no de personas.

## Autoría y licencia

[![Licencia CC BY-NC-ND 4.0](public/licencia/by-nc-nd.svg)](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es)

Diseñado por David OZC. © David 2026. Uso gratuito en centros educativos. Licencia [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es) (Reconocimiento - NoComercial - SinObraDerivada). Los recursos de terceros conservan su licencia: véase [Créditos y licencias](docs/creditos.md).

## Uso educativo

Las dosis, las explicaciones y las sugerencias son orientaciones para la clase, no un plan de entrenamiento individual. No sustituyen el criterio del profesorado ni el consejo sanitario.
