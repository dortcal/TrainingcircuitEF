/** Datos generales: quiénes, para qué, con qué formato y con qué tiempos. */
import type { CSSProperties } from 'react'
import { CAPACIDADES } from '../../dominio/capacidades'
import { trabajoDe } from '../../dominio/circuitos/calculo'
import { FORMATO, FORMATOS } from '../../dominio/circuitos/formatos'
import { cambiaFormato, igualaTiempos, LIMITES } from '../../dominio/circuitos/operaciones'
import type { Circuito, FormatoId, Organizacion } from '../../dominio/circuitos/tipos'
import { ETAPAS, type EtapaId } from '../../dominio/etapas'
import { deshace, edita } from '../../estado/circuitos'
import { avisa, Contador, Opcion, Segmento } from '../controles'
import { EligeMaterial } from '../Explorador'

const s = (v: number) => `${v} s`
const min = (v: number) => `${v} min`

export function PanelAjustes({ c }: { c: Circuito }) {
  const pone = (cambio: Partial<Circuito>, grupo?: string) => edita(c.id, (x) => ({ ...x, ...cambio }), grupo)
  const f = FORMATO[c.formato]
  const primera = c.estaciones[0]
  const numero = (etiqueta: string, campo: 'rondas' | 'descansoRonda' | 'calentamiento' | 'calma' | 'participantes' | 'disponible', texto?: (v: number) => string, paso = 1) => (
    <div className="campo"><span>{etiqueta}</span><Contador etiqueta={etiqueta} valor={c[campo]} min={LIMITES[campo][0]} max={LIMITES[campo][1]} paso={paso} texto={texto} alCambiar={(v) => pone({ [campo]: v }, campo)} /></div>
  )
  const texto = (etiqueta: string, campo: 'equipo' | 'objetivo' | 'instrucciones' | 'observaciones', ejemplo: string, largo: number) => (
    <label className="campo">
      <span>{etiqueta}</span>
      {campo === 'equipo'
        ? <input className="entrada" value={c[campo]} maxLength={largo} placeholder={ejemplo} onChange={(e) => pone({ [campo]: e.target.value }, campo)} />
        : <textarea className="entrada" value={c[campo]} maxLength={largo} placeholder={ejemplo} onChange={(e) => pone({ [campo]: e.target.value }, campo)} />}
    </label>
  )
  const formato = (id: FormatoId) => {
    edita(c.id, (x) => cambiaFormato(x, id))
    if (c.estaciones.length) avisa(`Formato ${FORMATO[id].nombre.toLowerCase()}: se han recalculado los tiempos.`, { texto: 'Deshacer', haz: () => deshace(c.id) })
  }
  return (
    <div className="panel-ajustes">
      <section>
        <h2>El equipo y su objetivo</h2>
        {texto('Equipo', 'equipo', 'Nombre del grupo, sin apellidos', 60)}
        <div className="campo">
          <span>Capacidades</span>
          <div className="opciones">
            {CAPACIDADES.map((x) => (
              <Opcion key={x.id} marcada={c.capacidades.includes(x.id)} style={{ '--c': x.tinta } as CSSProperties} alCambiar={(v) => pone({ capacidades: v ? [...c.capacidades, x.id] : c.capacidades.filter((y) => y !== x.id) })}>
                <i className="linea-capacidad" />{x.nombre}
              </Opcion>
            ))}
          </div>
        </div>
        {texto('Objetivo con sus palabras', 'objetivo', 'Queremos mejorar… porque…', 300)}
      </section>

      <section>
        <h2>Formato</h2>
        <label className="campo">
          <span className="solo-lector">Formato</span>
          <select className="entrada" value={c.formato} onChange={(e) => formato(e.target.value as FormatoId)}>{FORMATOS.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>
        </label>
        <p className="menor suave">{f.como}</p>
        <Segmento
          etiqueta="Cómo se reparte la clase" valor={c.organizacion} opciones={[{ id: 'rotacion', nombre: 'Grupos que rotan' }, { id: 'simultaneo', nombre: 'Todos a la vez' }]}
          alCambiar={(organizacion: Organizacion) => pone({ organizacion })}
        />
      </section>

      <section>
        <h2>Tiempos</h2>
        <div className="panel-pareja">
          {f.medida === 'tiempo' && primera && (
            <>
              <div className="campo"><span>Trabajo</span><Contador etiqueta="Trabajo en todas las estaciones" valor={trabajoDe(primera)} min={LIMITES.trabajo[0]} max={LIMITES.trabajo[1]} paso={5} texto={s} alCambiar={(v) => edita(c.id, (x) => igualaTiempos(x, v, x.estaciones[0].descanso), 'trabajo')} /></div>
              <div className="campo"><span>Descanso</span><Contador etiqueta="Descanso en todas las estaciones" valor={primera.descanso} min={0} max={LIMITES.descanso[1]} paso={5} texto={s} alCambiar={(v) => edita(c.id, (x) => igualaTiempos(x, trabajoDe(x.estaciones[0]), v), 'descanso')} /></div>
            </>
          )}
          {numero('Rondas', 'rondas')}
          {c.rondas > 1 && numero('Entre rondas', 'descansoRonda', s, 10)}
          {numero('Calentamiento', 'calentamiento', min)}
          {numero('Vuelta a la calma', 'calma', min)}
        </div>
      </section>

      <section>
        <h2>La clase</h2>
        <label className="campo">
          <span>Etapa</span>
          <select className="entrada" value={c.etapa} onChange={(e) => pone({ etapa: e.target.value as EtapaId })}>{ETAPAS.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>
        </label>
        <div className="panel-pareja">
          {numero('Participantes', 'participantes')}
          {numero('Tiempo total', 'disponible', min, 5)}
        </div>
        <div className="campo">
          <span>Material del centro</span>
          <EligeMaterial valor={c.material} alCambiar={(material) => pone({ material })} />
          {c.material !== null && <button type="button" className="enlace" onClick={() => pone({ material: null })}>No indicarlo</button>}
        </div>
      </section>

      <section>
        <h2>Para la presentación</h2>
        {texto('Instrucciones para la clase', 'instrucciones', 'Cómo empieza, hacia dónde se rota, qué señal van a usar…', 500)}
        {texto('Observaciones', 'observaciones', 'Lo que quieran recordar para la próxima vez', 500)}
      </section>
    </div>
  )
}
