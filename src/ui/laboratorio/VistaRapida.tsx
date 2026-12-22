/** Ver un ejercicio sin salir del laboratorio, antes de decidir si entra en el circuito. */
import '../../estilos/vista-rapida.css'
import { etapaDosis } from '../../dominio/circuitos/formatos'
import type { Circuito } from '../../dominio/circuitos/tipos'
import { type Ejercicio, materialDe, NIVELES } from '../../dominio/ejercicios'
import { textoDosis } from '../../dominio/ejercicios/ritmo'
import { ETAPA } from '../../dominio/etapas'
import { MAT } from '../../dominio/materiales'
import { lista } from '../../nucleo/formato'
import { a } from '../../nucleo/ruta'
import { Capacidad, Dialogo } from '../controles'
import { Escenario } from '../Escenario'
import { Icono } from '../iconos'

export function VistaRapida({ e, c, alCerrar, alUsar, verbo }: { e: Ejercicio | null; c: Circuito; alCerrar: () => void; alUsar?: (e: Ejercicio) => void; verbo?: string }) {
  const m = e ? materialDe(e).map((x) => MAT[x.id].nombre.toLowerCase()) : []
  return (
    <Dialogo
      abierto={!!e} alCerrar={alCerrar} titulo={e?.nombre ?? ''} className="dialogo-ancho vista-rapida"
      pie={e && <><a className="boton boton-suave" href={a('ejercicio', e.id)}>Ficha completa</a>{alUsar && <button type="button" className="boton boton-principal" onClick={() => alUsar(e)}><Icono nombre="crear" tamano={22} />{verbo}</button>}</>}
    >
      {e && (
        <>
          <Escenario key={e.id} e={e} />
          <div>
            <p><Capacidad id={e.capacidad} /></p>
            <p>{e.resumen}</p>
            <dl>
              <div><dt>Orientación para {ETAPA[c.etapa].corto}</dt><dd>{textoDosis(e, etapaDosis(c.etapa))}</dd></div>
              <div><dt>Dificultad</dt><dd>{NIVELES[e.nivel]}</dd></div>
              <div><dt>Material</dt><dd>{m.length ? lista(m) : 'Ninguno'}</dd></div>
            </dl>
            <h3>Para hacerlo bien</h3>
            <ul>{e.claves.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </>
      )}
    </Dialogo>
  )
}
