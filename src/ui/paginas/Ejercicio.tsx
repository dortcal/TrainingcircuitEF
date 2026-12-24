import '../../estilos/ejercicio.css'
import { useMemo, useState } from 'react'
import { CAP, SUB } from '../../dominio/capacidades'
import { EJ, EJERCICIOS, type Ejercicio as Ficha, materialDe, NIVELES } from '../../dominio/ejercicios'
import { textoDosis } from '../../dominio/ejercicios/ritmo'
import { ETAPA } from '../../dominio/etapas'
import { MAT } from '../../dominio/materiales'
import { grupoDe, MUS, type MusculoRef, nombreMusculo } from '../../dominio/musculos'
import type { PropsPagina } from '../../App'
import { lista } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { AnadirACircuito } from '../AnadirACircuito'
import { Capacidad } from '../controles'
import { Escenario } from '../Escenario'
import { Figura } from '../Figura'
import { Icono, IconoMaterial } from '../iconos'
import { Pie } from '../marco'

const ESFUERZO = { 1: 'Suave', 2: 'Medio', 3: 'Alto' } as const

/** Misma familia de movimiento primero; después, misma capacidad y nivel cercano. */
function parecidos(e: Ficha, n = 4): Ficha[] {
  const puntos = (x: Ficha) => (x.patron === e.patron ? 6 : 0) + (x.capacidad === e.capacidad ? 3 : 0) + x.sub.filter((s) => e.sub.includes(s)).length - Math.abs(x.nivel - e.nivel)
  return EJERCICIOS.filter((x) => x !== e).map((x) => [puntos(x), x] as const).sort((p, q) => q[0] - p[0]).slice(0, n).map(([, x]) => x)
}

export default function Ejercicio({ ruta }: PropsPagina) {
  const e = EJ.get(ruta.partes[0] ?? '')
  if (!e) return (
    <div className="pagina">
      <h1>Ese ejercicio no está en la biblioteca</h1>
      <p style={{ margin: '16px 0 24px' }}>Puede que el enlace esté incompleto. En la biblioteca puedes buscarlo por su nombre.</p>
      <a className="boton boton-principal" href={a('biblioteca')}>Ir a la biblioteca</a>
    </div>
  )
  return <Hoja key={e.id} e={e} />
}

function Hoja({ e }: { e: Ficha }) {
  const [resalta, setResalta] = useState<MusculoRef | null>(null)
  const cerca = useMemo(() => parecidos(e), [e])
  const material = materialDe(e)
  const pared = e.material.some((m) => m.id === 'pared')

  const musculos = (titulo: string, clase: string, l: MusculoRef[]) => l.length > 0 && (
    <div className={`musculos-papel ${clase}`}>
      <h3>{titulo}</h3>
      <ul>
        {l.map((m) => (
          <li key={m}><a href={a('anatomia', grupoDe(m))} title={MUS[grupoDe(m)].funcion} onPointerEnter={() => setResalta(m)} onPointerLeave={() => setResalta(null)} onFocus={() => setResalta(m)} onBlur={() => setResalta(null)}>{nombreMusculo(m)}</a></li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="hoja">
      <Escenario e={e} resalta={resalta} className="hoja-escena" />
      <article className="hoja-texto">
        <header>
          <p className="hoja-capacidades"><a href={a('capacidades', e.capacidad)}><Capacidad id={e.capacidad} /></a>{e.tambien.map((c) => <a key={c} href={a('capacidades', c)}><Capacidad id={c} /></a>)}</p>
          <h1>{e.nombre}</h1>
          <p className="hoja-resumen">{e.resumen}</p>
          <div className="hoja-acciones"><AnadirACircuito e={e} /></div>
        </header>

        <dl className="datos">
          <div><dt>Dosis orientativa</dt>{!e.etapas[0].startsWith('eso') && <dd>{textoDosis(e, 'primaria')} <small>en Primaria</small></dd>}<dd>{textoDosis(e, 'eso')} <small>en ESO</small></dd>{e.dosis.nota && <dd><small>{e.dosis.nota}</small></dd>}</div>
          <div><dt>Material</dt>{material.length ? material.map((m) => <dd key={m.id} className="datos-material"><IconoMaterial id={m.id} />{m.n > 1 ? `${m.n} ${MAT[m.id].plural.toLowerCase()}` : MAT[m.id].nombre}{m.opcional ? <small>opcional</small> : null}</dd>) : <dd>Sin material</dd>}{pared && <dd className="datos-material"><IconoMaterial id="pared" />Pared libre</dd>}</div>
          <div><dt>Espacio por puesto</dt><dd>{String(e.espacio.largo).replace('.', ',')} × {String(e.espacio.ancho).replace('.', ',')} m</dd>{e.espacio.nota && <dd><small>{e.espacio.nota}</small></dd>}</div>
          <div><dt>Dificultad técnica</dt><dd>{NIVELES[e.nivel]}</dd></div>
          <div><dt>Esfuerzo</dt><dd>{ESFUERZO[e.esfuerzo]}</dd></div>
          <div><dt>Recomendado</dt><dd>{e.etapas.length === 4 ? 'Desde 2.º ciclo de Primaria' : `Desde ${ETAPA[e.etapas[0]].nombre}`}</dd></div>
        </dl>

        <section>
          <h2>Cómo se hace</h2>
          <p><b>Para empezar.</b> {e.inicio}</p>
          <ol className="pasos">{e.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
          <p><b>Al terminar.</b> {e.final}</p>
        </section>

        <section className="claves">
          <h2>Fíjate en esto</h2>
          <ul>{e.claves.map((c) => <li key={c}><Icono nombre="hecho" tamano={22} />{c}</li>)}</ul>
        </section>

        <section>
          <h2>Errores frecuentes</h2>
          <dl className="errores">{e.errores.map((x) => <div key={x.error}><dt>{x.error}</dt><dd>{x.mejora}</dd></div>)}</dl>
        </section>

        <section>
          <h2>Qué músculos participan</h2>
          <p className="suave">Ningún músculo trabaja solo. Señala uno para verlo en la figura, con la vista «Músculos» activada.</p>
          <div className="musculos">
            {musculos('Trabajan más', 'es-principal', e.principales)}
            {musculos('Ayudan y sujetan', 'es-secundario', e.secundarios)}
            {musculos('Se estiran', 'es-estira', e.estira)}
          </div>
          <p className="hoja-objetivo"><b>Para qué sirve.</b> {e.objetivo}</p>
          <p className="menor suave">Trabaja sobre todo {lista(e.sub.map((s) => SUB[s].nombre.toLowerCase()))} dentro de {CAP[e.capacidad].nombre.toLowerCase()}.</p>
        </section>

        <section className="variantes">
          <h2>Ajústalo a cada persona</h2>
          <div>
            <h3>Más sencillo</h3>
            <ul>{e.facil.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <h3>Más reto</h3>
            <ul>{e.dificil.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="variantes-adapta">
            <h3>Adaptaciones</h3>
            <ul>{e.adapta.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>

        <section className="seguridad">
          <Icono nombre="seguridad" tamano={34} />
          <div>
            <h2>Con seguridad</h2>
            <ul>{e.seguridad.map((x) => <li key={x}>{x}</li>)}{material.map((m) => <li key={m.id}>{MAT[m.id].nombre}: {MAT[m.id].seguridad.charAt(0).toLowerCase() + MAT[m.id].seguridad.slice(1)} Si no hay: {MAT[m.id].alternativa.charAt(0).toLowerCase() + MAT[m.id].alternativa.slice(1)}</li>)}</ul>
          </div>
        </section>

        <section>
          <h2>Ejercicios parecidos</h2>
          <ul className="parecidos">{cerca.map((x) => <li key={x.id}><a href={a('ejercicio', x.id)}><Figura e={x} clave={`cerca-${x.id}`} boton={false} /><b>{x.nombre}</b></a></li>)}</ul>
        </section>
      </article>
      <Pie />
    </div>
  )
}
