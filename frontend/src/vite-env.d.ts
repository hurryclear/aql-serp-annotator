/// <reference types="vite/client" />

// the VITE_ variables this app reads, so TypeScript knows their names and types
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}
