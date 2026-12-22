/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Dirección pública de la aplicación, para los enlaces que se comparten. Solo hace falta indicarla al compilar si se
   * aloja donde su propia dirección no se puede enviar, como un paquete de eXeLearning. Con `no`, se comparte por archivo.
   */
  readonly VITE_DIRECCION?: string
}
