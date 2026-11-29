import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type UserConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const fromHere = (relativePath: string) => fileURLToPath(new URL(relativePath, import.meta.url));

/** Destino do proxy de desenvolvimento: o gateway (porta 3000 por padrão). */
const apiProxy = {
  '/api': {
    target: process.env.API_PROXY_TARGET ?? 'http://localhost:3000',
    changeOrigin: true,
  },
};

/** Fontes nunca viram data: URI (o CSP do nginx só aceita fontes de 'self'). */
const keepFontsAsFiles = (filePath: string) => (/\.woff2?$/.test(filePath) ? false : undefined);

export interface DemoBuildOptions {
  /**
   * true: tudo num único demo.html (abre com dois cliques, sem servidor).
   * false: arquivos separados em dist-pages/ (versão publicada no GitHub Pages),
   * para o navegador baixar só o que a tela aberta usa.
   */
  singleFile: boolean;
}

/**
 * Configuração do Vite. No modo `demo` a demonstração roda só no navegador
 * (servidor simulado em src/demo): `vite build --mode demo` gera o arquivo único
 * em dist-demo/demo.html, e vite.pages.config.ts gera a versão dividida.
 */
export function createConfig(mode: string, { singleFile }: DemoBuildOptions): UserConfig {
  const demo = mode === 'demo';
  return {
    plugins: [react(), tailwindcss(), ...(demo && singleFile ? [viteSingleFile()] : [])],
    // Caminhos relativos à página: a demonstração é publicada numa subpasta do GitHub Pages.
    base: demo && !singleFile ? './' : '/',
    resolve: {
      alias: [
        // Os contratos são importados direto do código-fonte TypeScript (sem build prévio).
        {
          find: /^@pulso\/contracts$/,
          replacement: fromHere('../backend/libs/contracts/src/index.ts'),
        },
        { find: /^@\//, replacement: `${fromHere('./src')}/` },
        // Só a demonstração usa: regras e dados fictícios do back-end, sem Node.
        { find: /^@backend\//, replacement: `${fromHere('../backend')}/` },
        ...(demo
          ? [{ find: /^node:crypto$/, replacement: fromHere('./src/demo/seed/node-crypto.ts') }]
          : []),
      ],
    },
    // O worker que monta os dados fictícios da demonstração é um módulo ES.
    worker: { format: 'es' },
    build: demo
      ? {
          outDir: singleFile ? 'dist-demo' : 'dist-pages',
          rollupOptions: { input: fromHere('./demo.html') },
          ...(singleFile ? {} : { assetsInlineLimit: keepFontsAsFiles }),
        }
      : { assetsInlineLimit: keepFontsAsFiles },
    server: {
      port: 5173,
      strictPort: true,
      proxy: apiProxy,
    },
    preview: {
      port: 4173,
      proxy: demo ? undefined : apiProxy,
    },
  };
}

export default defineConfig(({ mode }) => createConfig(mode, { singleFile: true }));
