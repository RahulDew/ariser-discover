/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SERPER_KEY: string;
  readonly VITE_DEMO_VIDEO_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
