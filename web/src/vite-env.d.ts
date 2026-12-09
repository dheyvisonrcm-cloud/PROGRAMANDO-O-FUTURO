/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço da API, sem barra no fim (ex.: https://programando-o-futuro-6zpg.onrender.com). */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
