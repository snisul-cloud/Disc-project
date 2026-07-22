/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_OPENAI_API_KEY: string;
  readonly VITE_DEFAULT_GROUP_CODE: string;
  readonly VITE_DEFAULT_ADMIN_CODE: string;
  readonly VITE_TARGET_COUNT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
