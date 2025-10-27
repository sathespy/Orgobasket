/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  // add more variables if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
