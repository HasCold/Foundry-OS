/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Base URL of the FoundryOS API, e.g. "https://api.foundryos.app". Leave it
   * unset in development: Vite proxies /v1 to the local backend.
   */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
