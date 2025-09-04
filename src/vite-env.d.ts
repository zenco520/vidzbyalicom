/// <reference types="vite/client" />

// İstersen env değişkenini tipleyelim:
interface ImportMetaEnv {
  readonly VITE_BLOG_API_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
