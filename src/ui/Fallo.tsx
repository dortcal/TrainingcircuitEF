/** Red de seguridad: si una pantalla no se puede abrir, se explica y se ofrece salida en vez de dejarla en blanco. */
import { Component, type ReactNode } from 'react'
import { a } from '../nucleo/ruta'

export class Fallo extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null }
  static getDerivedStateFromError(error: unknown) { return { error } }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="pagina" role="alert">
        <h1>Esta pantalla no se ha podido abrir</h1>
        <p style={{ margin: '16px 0 24px' }}>{navigator.onLine
          ? 'Vuelve a cargarla. Tus circuitos siguen guardados en este dispositivo.'
          : 'No hay conexión y esta parte todavía no se había guardado en el dispositivo. Tus circuitos siguen aquí.'}</p>
        <button type="button" className="boton boton-principal" onClick={() => location.reload()}>Volver a cargar</button>{' '}
        <a className="boton boton-linea" href={a('circuitos')}>Mis circuitos</a>
      </div>
    )
  }
}
