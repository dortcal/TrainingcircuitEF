# Ampliar los contenidos

Las recetas de este documento añaden contenido sin tocar la estructura de la aplicación. En todas vale la misma regla: **los identificadores publicados no se cambian ni se reutilizan**, porque los circuitos guardados se refieren a ellos.

Después de cualquier cambio:

```bash
npm test          # avisa de fichas incompletas, animaciones que faltan o ejemplos que no caben
npm run build     # comprueba los tipos y compila
```

## Añadir un ejercicio

Son tres pasos: la ficha, la animación y la miniatura.

### 1. La ficha

Va en `src/dominio/ejercicios/<capacidad>.ts`. Un ejemplo real, abreviado:

```ts
ficha('sentadilla', {
  nombre: 'Sentadilla', capacidad: 'fuerza', tambien: ['movilidad'],
  sub: ['fuerza-resistencia', 'autocargas', 'concentrica', 'excentrica'], patron: 'dominante-rodilla',
  resumen: 'Bajar y subir como si te sentaras en una silla que no está.',
  objetivo: 'Fortalecer las piernas y aprender un gesto que usas cada día…',
  inicio: 'De pie, pies a la anchura de los hombros…',
  pasos: ['Lleva la cadera atrás y abajo…', 'Baja hasta donde mantengas los talones en el suelo…', 'Empuja el suelo…'],
  final: 'De pie, con la cadera estirada…',
  claves: ['Las rodillas siguen la dirección de las puntas de los pies.', '…'],
  errores: [['Levantar los talones.', 'Baja un poco menos o separa más los pies.']],
  principales: ['cuadriceps', 'gluteoMayor'], secundarios: ['isquiotibiales', 'aductores', 'erectores', 'soleo'],
  espacio: [1.5, 1.5], nivel: 1, desde: 'ciclo2', esfuerzo: 2, impacto: 0,
  dosis: { por: 'repeticiones', primaria: [8, 12], eso: [10, 15] },
  facil: ['…'], dificil: ['…'], adapta: ['…'], seguridad: ['…'],
}),
```

| Campo | Qué se pone |
| --- | --- |
| `principales`, `secundarios`, `estira` | Músculos de `src/dominio/musculos.ts`. Se puede indicar una parte: `deltoides.anterior`. |
| `material` | `[id, cantidad, 'persona' o 'puesto']`, con `'opcional'` al final si se puede prescindir de él. |
| `espacio` | Largo y ancho en metros de un puesto, con su margen de seguridad. |
| `desde` | Primera etapa recomendada: `ciclo2`, `ciclo3`, `eso1` (1.º-2.º) o `eso2` (3.º-4.º). |
| `esfuerzo` e `impacto` | De 1 a 3 y de 0 a 2. El análisis los usa para valorar descansos y saltos. |
| `dosis` | Intervalo para Primaria y para ESO. Es una orientación de clase, no una prescripción. |

Todos los campos y su significado están en `src/dominio/ejercicios/tipos.ts`. Si falta alguno obligatorio, la compilación lo dice.

### 2. La animación

Va en `src/movimiento/clips/<capacidad>.ts`, **con el mismo identificador**. Se describe con posturas y tiempos:

```ts
solo('sentadilla', 'yaiza', 3.4,                                   // quién la hace y cuántos segundos dura
  [k(0, sq0), k(1.35, sq1), k(1.75, sq1), k(2.85, sq0)],           // instante y postura
  [
    fase(0, 'Baja como si te sentaras', 'excentrica'),             // rótulo de cada fase
    fase(1.35, 'Mantén un instante', 'isometrica'),
    fase(1.75, 'Empuja el suelo y sube', 'concentrica'),
  ],
  { camara: { azimut: 48 }, poses: [0, 1.5] }),                    // punto de vista e imágenes para el PDF
```

La segunda colección (1.1.0) está en `src/dominio/ejercicios/originales` y `src/movimiento/clips/originales`, con un archivo por capacidad. La pliometría (1.2.0) está en `pliometria.ts`, en las dos carpetas: su función `serie` enlaza saltos que empiezan y terminan de pie, y calcula el vuelo a partir de los apoyos. La tercera colección (1.5.0) está en `tercera`, en las dos carpetas.

El material se anima en `utileria`: los balones pueden ir en manos, pies o rodillas (`vida`), y `mueve` lleva conos, aros y picas de un punto a otro o los sujeta a una mano, con giro (`voltea`). Una cuerda ondula con `onda`. Las opciones están en `src/movimiento/utileria.ts`.

Una postura indica dónde están los apoyos y qué ángulo tienen las articulaciones que importan; el resto lo calcula el motor. Los tipos están en `src/movimiento/postura.ts` y las posturas de partida (`DE_PIE`, `CUATRO`, `BOCA_ARRIBA`, `tabla`, `manoSuelo`…) en `src/movimiento/clips/base.ts`. Lo más rápido es partir de un ejercicio parecido.

Hay ayudas para lo que se repite: `espejo` y `alterno` hacen el otro lado (si la postura usa `pierna` o `brazo` para los dos lados, el reflejo los resuelve por separado para que no se crucen), `pareja` pone a dos personas, `ciclo` sirve para carreras, y `k(t, postura, true)` marca una fase en el aire, donde se aplica la caída libre.

### 3. La miniatura y la revisión

Hace falta Chrome y Playwright, que se instala sin añadirlo al proyecto:

```bash
npm install --no-save playwright
npx vite --config herramientas/taller/vite.config.ts        # deja abierto el taller

# en otra terminal
node herramientas/taller/fotos.mjs revisar mi-ejercicio     # avisa si el cuerpo se hunde o flota
node herramientas/taller/fotos.mjs hoja.png '[{"clip":"mi-ejercicio","n":6}]'
node herramientas/taller/carteles.mjs mi-ejercicio          # crea la miniatura
```

La biblioteca pide cada miniatura al acercarse a ella, así que añadir ejercicios no retrasa la entrada.

Las cifras no bastan: hay que mirar la hoja de fotogramas y el movimiento a velocidad lenta, mejor con alguien de Educación Física al lado.

## Añadir un circuito de ejemplo

En `src/dominio/circuitos/ejemplos.ts`, con `plantilla({ … })`. Además de las estaciones, lleva **las razones de su diseño** (`porque`) y **retos para cambiarlo** (`retos`), que es lo que lo convierte en material didáctico. Las pruebas exigen que quepa en su sesión, que las estaciones no se pisen y que la revisión no tenga nada que corregir.

## Añadir un material

1. En `src/dominio/materiales.ts`: nombre, plural, seguridad y con qué sustituirlo.
2. En `src/ui/iconos.tsx`: su dibujo en `MATERIAL`. La compilación avisa si falta.
3. Si tiene que verse en las animaciones: su forma en `src/movimiento/utileria.ts` y en `src/escena`.

## Añadir una capacidad o un tipo

En `src/dominio/capacidades.ts`. La biblioteca, los filtros, el análisis, los colores y el PDF la leen de ahí.

## Añadir rúbricas

El sitio está preparado y vacío a propósito.

1. **Referencias curriculares**, en `src/dominio/evaluacion/curriculo.ts`: norma, código y **texto literal copiado de la fuente oficial**, con su fecha de consulta. Una prueba impide citar una norma que no se haya leído.
2. **Rúbricas**, en `RUBRICAS` (`src/dominio/evaluacion/tipos.ts`): instrumento (autoevaluación, coevaluación o docente), etapas, aspectos, niveles y referencias.

En cuanto haya una rúbrica registrada para la etapa del circuito, el PDF la incluye. Rellenarlas dentro de la aplicación y guardar resultados es trabajo pendiente, y obliga a decidir antes qué datos del alumnado se guardan y dónde.

## Cambiar el formato de los circuitos

Solo si hace falta añadir o cambiar un campo que se guarda:

1. Subir `ESQUEMA` en `src/dominio/circuitos/tipos.ts`.
2. Añadir en `PASOS` (`src/persistencia/migraciones.ts`) la función que lleva un circuito de la versión anterior a la nueva.
3. No modificar nunca un paso ya publicado.
4. Añadir a las pruebas un circuito guardado con la versión anterior.

## Cambiar los apuntes

Cada curso es un archivo de `src/dominio/teoria`, por ejemplo `eso-4.ts`. Un tema tiene título, idea principal, bloques y preguntas de repaso con su respuesta. Los bloques (texto, lista, términos, tabla, ejercicios, músculos, parejas, formatos y ritmos) están descritos en `tipos.ts`, y la pantalla y el PDF los dibujan solos.

Los músculos de cada curso están en `comun.ts`. Si cambian, hay que regenerar las láminas. `npm test` avisa si falta una, si un ejercicio no corresponde a la etapa o si un texto lleva un signo que el PDF no sabe escribir.

## Cambiar el banco de exámenes

Las preguntas escritas están cifradas en `public/docente/banco.json`, porque el repositorio es público. Para cambiarlas se sacan a una carpeta de fuera del repositorio, se editan como texto y se vuelven a cerrar. La contraseña se pasa en una variable y no se guarda en ningún archivo:

```bash
CLAVE='…' node herramientas/examenes/banco.ts abre ../banco      # crea un .txt por curso
node herramientas/examenes/banco.ts revisa ../banco              # comprueba opciones, temas y longitud
CLAVE='…' node herramientas/examenes/banco.ts cierra ../banco    # vuelve a cifrar banco.json
```

Cada pregunta lleva su número, la respuesta correcta con `=` y las incorrectas con `-`. En 3.º y 4.º de Primaria son tres opciones; en el resto, cuatro. El número no debe reutilizarse para otra pregunta: los exámenes guardados la buscan por él.

Para **cambiar la contraseña**, sacar el banco con la vieja y cerrarlo con la nueva:

```bash
CLAVE='nueva' CLAVE_ANTERIOR='vieja' node herramientas/examenes/banco.ts cierra ../banco
```

Los exámenes ya guardados en los dispositivos siguen abriéndose. El banco cifrado con la contraseña vieja queda en el historial del repositorio.

Las preguntas con imagen se crean solas a partir de las láminas y de los ejercicios de cada curso (`src/dominio/examenes/figuras.ts`).

La hoja de respuestas está descrita en milímetros en `src/dominio/examenes/hoja.ts`. El PDF y el lector usan esas medidas: si cambian, las hojas ya impresas dejan de leerse.

## Cambiar el nombre

El nombre provisional está en `src/marca.ts`, `index.html` y `public/app.webmanifest`.

## Regenerar recursos

Solo hace falta si cambian los originales.

| Recurso | Orden |
| --- | --- |
| Iconos | `node herramientas/taller/iconos.mjs` |
| Láminas de los apuntes | `node herramientas/taller/laminas.mjs`, con el servidor del taller en marcha |
| Tipografías del PDF | `pip install fonttools brotli && python herramientas/fuentes/exportar.py` |
| Figura en 3D | `python exportar.py <mpfb2> <BodyParts3D/model> <makehuman-data/proxies> <salida.bin>`, dentro de `herramientas/figura` |
