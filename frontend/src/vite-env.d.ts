interface ImportMetaEnv {
  readonly VITE_ICONIFY_URL?: string;
  readonly VITE_CONFIG?: string;
  readonly PROD: boolean;
  readonly DEV: boolean;
  readonly MODE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
