/** Todo lo de una estación: ver el movimiento, ajustar tiempo o repeticiones, personas e instrucciones. */
import { useState } from 'react'
import { CAP } from '../../dominio/capacidades'
import { ejercicioDe } from '../../dominio/circuitos/calculo'
import { etapaDosis, FORMATO } from '../../dominio/circuitos/formatos'
import { cambia, duplica, LIMITES, mueve, quita } from '../../dominio/circuitos/operaciones'
import { retoDe } from '../../dominio/circuitos/textos'
import type { Circuito, Estacion } from '../../dominio/circuitos/tipos'
import type { Ejercicio } from '../../dominio/ejercicios'
import { textoDosis } from '../../dominio/ejercicios/ritmo'
import { ETAPA } from '../../dominio/etapas'
import { deshace, edita } from '../../estado/circuitos'
import { avisa, BotonIcono, Capacidad, Contador, Segmento } from '../controles'
import { Icono } from '../iconos'
import { Visor } from '../Visor'

export function PanelEstacion({ c, s, alCambiarEjercicio, alVer, alAbrir, alCerrar }: { c: Circuito; s: Estacion; alCambiarEjercicio: () => void; alVer: (e: Ejercicio) => void; alAbrir: (id: string) => void; alCerrar: () => void }) {
  const e = ejercicioDe(s)
  const f = FORMATO[c.formato]
  const i = c.estaciones.findIndex((x) => x.id === s.id)
  const varias = c.estaciones.length > 1
  const [musculos, setMusculos] = useState(false)
  // Los formatos con cronómetro común cambian el tiempo de todo el circuito a la vez.
  const [comun, setComun] = useState(f.medida === 'tiempo')
  const pone = (cambio: Partial<Estacion>, grupo: string) =>
    edita(c.id, (x) => (comun && (cambio.trabajo !== undefined || cambio.descanso !== undefined)
      ? x.estaciones.reduce((y, z) => cambia(y, z.id, cambio), x)
      : cambia(x, s.id, cambio)), `${grupo}-${s.id}`)
  const reto = retoDe(c, s)
  const borra = () => {
    edita(c.id, (x) => quita(x, s.id))
    avisa(`${e.nombre} ha salido del circuito.`, { texto: 'Deshacer', haz: () => deshace(c.id) })
    alCerrar()
  }

  return (
    <div className="panel-estacion">
      <div className="panel-figura">
        <button type="button" onClick={() => alVer(e)} aria-label={`Ver ${e.nombre} en grande`}>
          <Visor clip={e.id} ajustes={{ modo: 'pista', margen: 1.12, musculos, linea: CAP[e.capacidad].pintura, papeles: { principales: e.principales, secundarios: e.secundarios, estira: e.estira } }} />
        </button>
        <Segmento etiqueta="Qué se ve" valor={musculos ? 'm' : 't'} opciones={[{ id: 't', nombre: 'Técnica' }, { id: 'm', nombre: 'Músculos' }]} alCambiar={(v) => setMusculos(v === 'm')} className="sobre-azul" />
      </div>
      <div className="panel-titulo">
        <h2>{e.nombre}</h2>
        <Capacidad id={e.capacidad} />
      </div>
      <div className="panel-acciones">
        <BotonIcono icono="izquierda" texto="Mover antes" disabled={i === 0} onClick={() => edita(c.id, (x) => mueve(x, i, i - 1))} />
        <BotonIcono icono="derecha" texto="Mover después" disabled={i === c.estaciones.length - 1} onClick={() => edita(c.id, (x) => mueve(x, i, i + 1))} />
        <BotonIcono icono="duplicar" texto="Duplicar estación" disabled={c.estaciones.length >= LIMITES.estaciones[1]} onClick={() => edita(c.id, (x) => duplica(x, s.id))} />
        <BotonIcono icono="borrar" texto="Quitar estación" onClick={borra} />
        <button type="button" className="boton boton-suave boton-pequeno" onClick={alCambiarEjercicio}>Cambiar ejercicio</button>
      </div>

      <section>
        {f.medida === 'libre' && <Segmento etiqueta="Cómo se mide" valor={s.medida} opciones={[{ id: 'tiempo', nombre: 'Por tiempo' }, { id: 'repeticiones', nombre: 'Por repeticiones' }]} alCambiar={(medida) => pone({ medida }, 'medida')} />}
        <div className="panel-pareja">
          {s.medida === 'tiempo'
            ? <div className="campo"><span>Trabajo</span><Contador etiqueta="Segundos de trabajo" valor={s.trabajo} min={LIMITES.trabajo[0]} max={LIMITES.trabajo[1]} paso={5} alCambiar={(trabajo) => pone({ trabajo }, 'trabajo')} texto={(v) => `${v} s`} /></div>
            : <div className="campo"><span>{f.reto ? 'Por persona' : e.dosis.porLado ? 'Por lado' : 'Repeticiones'}</span><Contador etiqueta="Repeticiones" valor={s.repeticiones} min={1} max={LIMITES.repeticiones[1]} alCambiar={(repeticiones) => pone({ repeticiones }, 'repeticiones')} /></div>}
          <div className="campo"><span>Descanso</span><Contador etiqueta="Segundos de descanso" valor={s.descanso} min={0} max={LIMITES.descanso[1]} paso={5} alCambiar={(descanso) => pone({ descanso }, 'descanso')} texto={(v) => `${v} s`} /></div>
        </div>
        <p className="menor suave">Orientación para {ETAPA[c.etapa].nombre}: {textoDosis(e, etapaDosis(c.etapa))}.</p>
        {reto && <p className="panel-reto"><b className="cifra">{reto}</b> repeticiones es el reto del equipo. Cada persona aporta las que pueda.</p>}
        {varias && <label className="marca-si"><input type="checkbox" checked={comun} onChange={(x) => setComun(x.target.checked)} /><span>Cambiar el tiempo en todas las estaciones</span></label>}
      </section>

      <section>
        <div className="campo"><span>{e.personas === 2 ? 'Personas (por parejas)' : 'Personas a la vez'}</span><Contador etiqueta="Personas en la estación" valor={s.personas} min={e.personas} max={LIMITES.personas[1]} paso={e.personas} alCambiar={(personas) => pone({ personas }, 'personas')} /></div>
        {varias && c.estaciones.some((x) => x.personas !== s.personas) && (
          <button type="button" className="enlace" onClick={() => edita(c.id, (x) => ({ ...x, estaciones: x.estaciones.map((y) => ({ ...y, personas: ejercicioDe(y).personas === 2 && s.personas % 2 ? s.personas + 1 : s.personas })) }))}>Poner {s.personas} en todas</button>
        )}
      </section>

      <label className="campo">
        <span>Instrucciones del equipo</span>
        <textarea className="entrada" value={s.notas} maxLength={300} placeholder="Por ejemplo: quien termine antes cuenta en voz alta" onChange={(x) => { const notas = x.target.value; edita(c.id, (y) => cambia(y, s.id, { notas }), `notas-${s.id}`) }} />
      </label>

      <section className="panel-como">
        <h3>Cómo se hace</h3>
        <ol>{e.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
        <p><Icono nombre="seguridad" tamano={22} />{e.seguridad}</p>
        <p><b>Más fácil:</b> {e.facil}</p>
        <p><b>Más difícil:</b> {e.dificil}</p>
      </section>
      {varias && (
        <nav className="panel-vecinas" aria-label="Otras estaciones">
          {i > 0 ? <button type="button" className="enlace" onClick={() => alAbrir(c.estaciones[i - 1].id)}>Estación {i}</button> : <span />}
          {i < c.estaciones.length - 1 && <button type="button" className="enlace" onClick={() => alAbrir(c.estaciones[i + 1].id)}>Estación {i + 2}</button>}
        </nav>
      )}
    </div>
  )
}
