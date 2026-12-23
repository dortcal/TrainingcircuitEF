/** Circuitos de ejemplo: una galería para elegir y, al abrir uno, por qué está hecho así y qué probar a cambiar. */
import '../../estilos/ejemplos.css'
import type { PropsPagina } from '../../App'
import { tiempos } from '../../dominio/circuitos/calculo'
import { EJEMPLO, EJEMPLOS, GRUPOS, type Plantilla } from '../../dominio/circuitos/ejemplos'
import { ETAPA } from '../../dominio/etapas'
import { copia } from '../../estado/circuitos'
import { minutos, plural } from '../../nucleo/formato'
import { a, regresa, ve } from '../../nucleo/ruta'
import { BotonPdf } from '../BotonPdf'
import { avisa, clase } from '../controles'
import { FichaCircuito } from '../FichaCircuito'
import { Icono } from '../iconos'
import { Pie } from '../marco'
import { Maqueta } from '../Maqueta'

export default function Ejemplos({ ruta }: PropsPagina) {
  const p = EJEMPLO.get(ruta.partes[0] ?? '')
  return p ? <Ejemplo p={p} /> : <Galeria />
}

const resumen = ({ circuito: c }: Plantilla) => `${plural(c.estaciones.length, 'estación', 'estaciones')} en ${minutos(tiempos(c).total)}, para ${ETAPA[c.etapa].nombre}`

function Galeria() {
  return (
    <>
      <div className="pagina">
        <h1>Circuitos de ejemplo</h1>
        <p className="modelos-entrada">Ábranlos para descubrir cómo están pensados. Se pueden llevar a la pista tal cual o copiar para cambiarlos: el original siempre se queda como está.</p>
        {GRUPOS.map((g) => {
          const l = EJEMPLOS.filter((p) => p.grupo === g.id)
          return (
            <section key={g.id} className={clase('modelos', l.length === 1 && 'modelos-uno')} aria-labelledby={`grupo-${g.id}`}>
              <h2 id={`grupo-${g.id}`}>{g.titulo}</h2>
              {g.texto && <p>{g.texto}</p>}
              <ul>
                {l.map((p, i) => (
                  <li key={p.id}>
                    <a className="modelo" href={a('ejemplos', p.id)}>
                      <Maqueta c={p.circuito} perezosa={g.id !== 'inicio' && i > 2} />
                      <span><b>{p.nombre}</b><span>{p.tema}</span>{l.length === 1 && <span>{p.circuito.objetivo}</span>}<small>{resumen(p)}</small></span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <Pie />
    </>
  )
}

function Ejemplo({ p }: { p: Plantilla }) {
  const c = p.circuito
  const cambia = () => {
    const n = copia(c, { origen: p.id })
    ve(a('laboratorio', n.id))
    avisa('Ya tienen su copia. Lo que cambien se guarda solo.')
  }
  return (
    <>
      <FichaCircuito
        c={c} lema={`${p.tema}, para ${ETAPA[c.etapa].nombre}`}
        antes={<a className="presenta-volver" href={a('ejemplos')} onClick={regresa(a('ejemplos'))}><Icono nombre="izquierda" tamano={20} />Todos los ejemplos</a>}
        acciones={<>
          <button type="button" className="boton boton-principal" onClick={cambia}><Icono nombre="duplicar" />Copiar y cambiar</button>
          <a className="boton boton-linea" href={a('sesion', c.id)}><Icono nombre="silbato" />Empezar la sesión</a>
          <BotonPdf c={c} />
          <BotonPdf c={c} tipo="carteles" />
        </>}
      >
        <div className="modelo-ideas">
          <section>
            <h2>Por qué está hecho así</h2>
            <ul>{p.porque.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>Prueben a cambiarlo</h2>
            <ul className="modelo-retos">{p.retos.map((x) => <li key={x}><Icono nombre="idea" tamano={26} />{x}</li>)}</ul>
            <button type="button" className="boton boton-principal" onClick={cambia}><Icono nombre="duplicar" />Copiar y cambiar</button>
          </section>
        </div>
      </FichaCircuito>
      <Pie />
    </>
  )
}
