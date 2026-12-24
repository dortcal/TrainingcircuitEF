/** Para docentes: cómo llevarlo al aula, relación con el currículo, qué significan los datos, privacidad y licencias. */
import '../../estilos/acerca.css'
import { type ReactNode, useEffect, useState } from 'react'
import type { PropsPagina } from '../../App'
import { ETAPAS, type EtapaId } from '../../dominio/etapas'
import { NORMA, NORMAS, REFERENCIAS } from '../../dominio/evaluacion/curriculo'
import type { ReferenciaCurricular } from '../../dominio/evaluacion/tipos'
import { AUTORIA, LICENCIA, NOMBRE, VERSION } from '../../marca'
import { useAlmacen } from '../../nucleo/almacen'
import { fecha } from '../../nucleo/formato'
import { movimientoReducido } from '../../nucleo/medios'
import { a } from '../../nucleo/ruta'
import { completaCopia, copia } from '../../nucleo/sinconexion'
import { Segmento } from '../controles'
import { Insignia, Pie } from '../marco'

const APARTADOS = [
  { id: 'aula', titulo: 'Cómo llevarlo al aula' },
  { id: 'curriculo', titulo: 'Relación con el currículo' },
  { id: 'datos', titulo: 'Qué significan los datos' },
  { id: 'seguridad', titulo: 'Seguridad en clase' },
  { id: 'conexion', titulo: 'Sin conexión' },
  { id: 'privacidad', titulo: 'Privacidad' },
  { id: 'creditos', titulo: 'Créditos y licencias' },
] as const
type ApartadoId = (typeof APARTADOS)[number]['id']

const Fuera = ({ href, children }: { href: string; children: ReactNode }) => <a className="enlace" href={href} target="_blank" rel="noreferrer">{children}</a>

export default function Acerca({ ruta }: PropsPagina) {
  const destino = ruta.partes[0]
  useEffect(() => {
    if (destino) document.getElementById(`acerca-${destino}`)?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth' })
  }, [destino])
  return (
    <>
      <div className="pagina acerca">
        <header>
          <h1>Para docentes</h1>
          <p>{NOMBRE} es un laboratorio escolar para 2.º y 3.er ciclo de Primaria y para ESO. El alumnado descubre qué son las capacidades físicas, estudia la técnica de cada ejercicio y diseña, justifica y dirige sus propios circuitos.</p>
        </header>
        <nav aria-label="Apartados de esta página">
          <ul>{APARTADOS.map((x) => <li key={x.id}><a href={a('acerca', x.id)} aria-current={destino === x.id ? 'location' : undefined}>{x.titulo}</a></li>)}</ul>
        </nav>
        <div className="acerca-texto">
          <Aula />
          <Curriculo />
          <Datos />
          <Seguridad />
          <SinConexion />
          <Privacidad />
          <Creditos />
        </div>
      </div>
      <Pie />
    </>
  )
}

const Apartado = ({ id, children }: { id: ApartadoId; children: ReactNode }) => (
  <section id={`acerca-${id}`} aria-labelledby={`titulo-${id}`}>
    <h2 id={`titulo-${id}`}>{APARTADOS.find((x) => x.id === id)!.titulo}</h2>
    {children}
  </section>
)

const PASOS: { titulo: string; texto: string; enlace: string; donde: string }[] = [
  { titulo: 'Explorar', texto: 'Cada equipo elige una capacidad, la entiende y prueba tres ejercicios con la animación delante.', enlace: a('capacidades'), donde: 'Capacidades físicas' },
  { titulo: 'Mirar un ejemplo', texto: 'Abren un circuito ya hecho y discuten si están de acuerdo con las razones que lo explican.', enlace: a('ejemplos'), donde: 'Circuitos de ejemplo' },
  { titulo: 'Diseñar', texto: 'Escriben un objetivo, eligen estaciones, ajustan tiempos y cuentan el material que hay de verdad.', enlace: a('laboratorio', 'nuevo'), donde: 'Crear circuito' },
  { titulo: 'Revisar y defender', texto: 'La revisión no pone nota: señala lo que conviene pensar. El equipo cambia el circuito o escribe por qué lo mantiene.', enlace: a('circuitos'), donde: 'Mis circuitos' },
  { titulo: 'Dirigir la sesión', texto: 'Un equipo explica las estaciones y maneja el marcador; el resto de la clase practica y observa.', enlace: a('circuitos'), donde: 'Mis circuitos' },
  { titulo: 'Volver sobre ello', texto: 'Responden a las preguntas finales, anotan qué cambiarían y preparan la siguiente versión.', enlace: a('circuitos'), donde: 'Mis circuitos' },
]
const PAPELES = [
  ['Reloj', 'pone en marcha el marcador y anuncia los cambios.'],
  ['Técnica', 'recuerda una clave en cada estación.'],
  ['Material', 'monta, revisa y organiza la recogida.'],
  ['Cuidado', 'está pendiente de quien necesite una adaptación o una pausa.'],
]

const Aula = () => (
  <Apartado id="aula">
    <p>Una secuencia posible, en tres o cuatro sesiones. Cada paso también funciona por separado.</p>
    <ol className="acerca-pasos">
      {PASOS.map((p, i) => <li key={p.titulo}><i className="cifra">{i + 1}</i><div><h3>{p.titulo}</h3><p>{p.texto} <a className="enlace" href={p.enlace}>{p.donde}</a></p></div></li>)}
    </ol>
    <h3>Papeles para quien dirige</h3>
    <p>Repartirlos evita que una sola persona lo haga todo. Conviene rotarlos en cada sesión.</p>
    <ul className="acerca-lista">{PAPELES.map(([n, t]) => <li key={n}><b>{n}:</b> {t}</li>)}</ul>
    <h3>Para estudiar y preparar pruebas</h3>
    <p>Los <a className="enlace" href={a('apuntes')}>apuntes por cursos</a> explican la teoría de los circuitos, desde 3.º de Primaria hasta 4.º de ESO. Se leen en pantalla o se descargan en PDF, y cada tema termina con preguntas de repaso con respuesta. El reparto por cursos es una propuesta didáctica propia, contrastada con el currículo de Canarias. La norma no dice qué músculos, tipos de circuito o tiempos de descanso corresponden a cada curso, y en Primaria se organiza por ciclos: conviene ajustar ese detalle a la programación del centro.</p>
    <p>La <a className="enlace" href={a('docente')}>zona docente</a> prepara exámenes tipo test con esos contenidos y los corrige con la cámara. Se abre con contraseña.</p>
    <h3>Para evaluar</h3>
    <p>Lo que usa el alumnado no califica ni guarda datos personales. Sí deja evidencias: el circuito, las razones que el equipo escribe en la revisión y sus observaciones finales, que se pueden guardar en PDF. El lugar para la autoevaluación, la coevaluación y la evaluación docente está preparado, a falta de rúbricas validadas por el profesorado.</p>
  </Apartado>
)

const Citas = ({ referencias }: { referencias: ReferenciaCurricular[] }) => (
  <ul className="acerca-citas">
    {referencias.map((r) => (
      <li key={r.id}>
        <h3>{r.tipo === 'criterio' ? `Criterio de evaluación ${r.codigo}` : `Saberes básicos, bloque ${r.codigo}`}{r.curso && ` (${r.curso})`}</h3>
        <blockquote cite={NORMA.get(r.norma)!.url}>{r.textoLiteral}</blockquote>
        <p><b>En la aplicación:</b> {r.evidencia}</p>
      </li>
    ))}
  </ul>
)

function Curriculo() {
  const [etapa, setEtapa] = useState<EtapaId>('ciclo3')
  const referencias = REFERENCIAS.filter((r) => r.etapa === etapa)
  const normas = NORMAS.filter((n) => n.etapas.includes(etapa))
  const canarias = referencias.filter((r) => NORMA.get(r.norma)!.ambito === 'canarias')
  const estatales = referencias.filter((r) => NORMA.get(r.norma)!.ambito === 'estatal')
  return (
    <Apartado id="curriculo">
      <Segmento etiqueta="Etapa" valor={etapa} opciones={ETAPAS.map((x) => ({ id: x.id, nombre: x.corto }))} alCambiar={setEtapa} className="acerca-etapas" />
      <p>Texto literal del currículo de Educación Física de Canarias, consultado en el Boletín Oficial de Canarias el {fecha(NORMA.get(canarias[0].norma)!.consultado)}. Lo que se explica debajo de cada cita es interpretación pedagógica, no forma parte de la norma.</p>
      <Citas referencias={canarias} />
      {estatales.length > 0 && (
        <details className="acerca-estatal">
          <summary>Enseñanzas mínimas estatales</summary>
          <p>Texto literal consultado en el Boletín Oficial del Estado el {fecha(NORMA.get(estatales[0].norma)!.consultado)}.</p>
          <Citas referencias={estatales} />
        </details>
      )}
      <h3>Normas</h3>
      <ul className="acerca-normas">
        {normas.map((n) => (
          <li key={n.id}>
            <Fuera href={n.url}>{n.titulo}</Fuera>
            <span>{n.publicacion}. {n.leida
              ? `Texto de Educación Física leído el ${fecha(n.consultado)}.`
              : 'Pendiente de verificar: sus criterios de Educación Física aún no se citan aquí.'}
              {n.portal && <> <Fuera href={n.portal}>Currículo por áreas en el portal de la Consejería</Fuera></>}</span>
          </li>
        ))}
      </ul>
    </Apartado>
  )
}

const Datos = () => (
  <Apartado id="datos">
    <h3>Tiempos y repeticiones</h3>
    <p>Son puntos de partida para una clase, no un plan para una persona. Cada ficha tiene versiones más sencillas y más difíciles para que cada cual ajuste el esfuerzo.</p>
    <h3>Mapa muscular</h3>
    <p>Es una estimación didáctica: suma el tiempo de cada estación según el papel que tiene el músculo en el ejercicio. No es una medición. En el modelo se distinguen los músculos que más trabajan, los que ayudan y los que se estiran, porque ningún músculo trabaja solo.</p>
    <h3>Revisión del circuito</h3>
    <p>Aplica reglas sencillas sobre variedad, recuperación, material y espacio, y siempre explica el motivo. El equipo puede mantener su decisión si la justifica.</p>
    <h3>De dónde salen las orientaciones</h3>
    <ul className="acerca-lista">
      <li>La Organización Mundial de la Salud recomienda, entre los 5 y los 17 años, una media de 60 minutos diarios de actividad moderada o vigorosa, sobre todo aeróbica, y actividades vigorosas y de fortalecimiento de músculos y huesos al menos tres días por semana. <Fuera href="https://doi.org/10.1136/bjsports-2020-102955">Bull y otros, 2020</Fuera>.</li>
      <li>La posición de la National Strength and Conditioning Association sobre fuerza en edad escolar pide supervisión cualificada, calentamiento dinámico de 5 a 10 minutos y aprender la técnica con cargas ligeras antes de progresar. <Fuera href="https://dxpprod.nsca.com/globalassets/about/position-statements/position_stand_youth_resistance_training---2009.pdf">Faigenbaum y otros, 2009</Fuera>.</li>
    </ul>
  </Apartado>
)

const Seguridad = () => (
  <Apartado id="seguridad">
    <ul className="acerca-lista">
      <li>La técnica va antes que la velocidad y que el número de repeticiones. No se buscan marcas ni cargas máximas.</li>
      <li>La pliometría pide pocos saltos y buenos, al principio de la sesión y con descanso amplio. Primero se aprende a caer; enlazar una caída desde el banco (35 cm como máximo) con otro salto se reserva para la ESO.</li>
      <li>Si aparece dolor, mareo o falta de aire que no se pasa al parar, se deja el ejercicio y se avisa.</li>
      <li>Antes de empezar se revisan suelo, material y distancia entre estaciones: el plano avisa si dos se pisan.</li>
      <li>Quien tenga una indicación médica o una necesidad específica sigue la suya. Cada ficha propone adaptaciones, pero la decisión es del profesorado.</li>
      <li>Espalderas, bancos y vallas se usan con supervisión y con colchonetas donde la ficha lo indica.</li>
    </ul>
  </Apartado>
)

function SinConexion() {
  const { fase, hechos, total } = useAlmacen(copia)
  return (
    <Apartado id="conexion">
      <p>Basta con abrir la aplicación una vez con conexión: se guarda en el dispositivo y después funciona en la cancha sin wifi, también el PDF. No hay que instalar nada.</p>
      <p role="status"><b>En este dispositivo:</b> {{
        no: 'este navegador no permite guardarla, así que hace falta conexión.',
        guardando: total ? `guardando, ${hechos} de ${total} archivos.` : 'guardando.',
        parcial: `ya se abre sin conexión, pero faltan ${total ? total - hechos : 'algunas'} miniaturas o plantillas del PDF.`,
        lista: 'lista para usarse sin conexión.',
      }[fase]}</p>
      {fase === 'parcial' && <p><button type="button" className="boton boton-linea" onClick={() => void completaCopia()}>Guardar lo que falta</button></p>}
    </Apartado>
  )
}

const Privacidad = () => (
  <Apartado id="privacidad">
    <ul className="acerca-lista">
      <li>No hay cuentas, anuncios ni herramientas de seguimiento.</li>
      <li>Los circuitos se guardan solo en el navegador del dispositivo. Si se borran los datos del navegador, se pierden: conviene guardar una copia en un archivo desde <a className="enlace" href={a('circuitos')}>Mis circuitos</a>.</li>
      <li>Al compartir, el circuito viaja dentro del enlace o del código QR. No se sube a ningún servidor.</li>
      <li>En la zona docente, las imágenes de la cámara se leen en el propio dispositivo y se descartan: no se guardan ni se envían. De cada hoja quedan el número de lista y las respuestas, cifrados y sin nombres.</li>
      <li>Para el nombre del equipo basta un nombre inventado. Es mejor no escribir apellidos ni otros datos personales.</li>
    </ul>
  </Apartado>
)

const Creditos = () => (
  <Apartado id="creditos">
    <h3>Autoría y licencia</h3>
    <Insignia />
    <p>Diseñado por {AUTORIA}. © David 2026. Uso gratuito en centros educativos.</p>
    <p>{NOMBRE} se comparte con licencia <Fuera href={LICENCIA.url}>Creative Commons {LICENCIA.corta}</Fuera> ({LICENCIA.condiciones}): hay que citar la autoría, no se puede usar con fines comerciales y no se pueden difundir versiones modificadas. Los circuitos que cada equipo diseña son suyos.</p>
    <p>Los recursos de otras personas que aparecen a continuación conservan su propia licencia.</p>
    <h3>Personajes</h3>
    <p>Cuerpo, esqueleto y zapatillas a partir de <Fuera href="https://www.makehumancommunity.org/">MakeHuman</Fuera> (CC0), con ropa, pelo, proporciones y movimientos propios. Las 244 animaciones se han creado para esta aplicación.</p>
    <h3>Musculatura</h3>
    <p>BodyParts3D, © The Database Center for Life Science licensed under <Fuera href="https://creativecommons.org/licenses/by/4.0/">CC Attribution 4.0 International</Fuera>. <Fuera href="https://doi.org/10.1093/nar/gkn613">Mitsuhashi y otros, 2009</Fuera>, a través de Human Atlas y @dagno/anatomy-model.</p>
    <p>Cambios realizados: selección y agrupación de músculos, simplificación de las mallas, ajuste al cuerpo y a la postura de los personajes, y color. El dorsal ancho, el recto abdominal y el transverso son modelos didácticos propios.</p>
    <h3>Tipografía</h3>
    <p>Archivo, de The Archivo Project Authors, y Atkinson Hyperlegible Next, de The Atkinson Hyperlegible Next Project Authors, ambas con licencia SIL Open Font License 1.1.</p>
    <h3>Programas</h3>
    <p>React, three.js, dnd-kit, jsPDF, fflate y uqr, con sus <Fuera href="./licencias-programas.md">licencias completas</Fuera>.</p>
    <p className="suave">{NOMBRE}, versión {VERSION}.</p>
  </Apartado>
)
