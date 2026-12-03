import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin, type UserConfig } from 'vite';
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

/**
 * Pré-carrega as fontes da primeira tela (Inter e Plus Jakarta Sans, só o alfabeto latino):
 * sem isso o navegador só descobre que precisa delas depois de rodar o JavaScript, e o título
 * da página espera a fonte para aparecer.
 */
function preloadFonts(): Plugin {
  const FONTS = [
    /\/inter-latin-wght-normal-[\w-]+\.woff2$/,
    /\/plus-jakarta-sans-latin-wght-normal-[\w-]+\.woff2$/,
  ];
  let base = '/';
  return {
    name: 'sangueconecta:preload-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter((file) => FONTS.some((font) => font.test(`/${file}`)))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `${base}${file}`,
              crossorigin: '',
            },
            injectTo: 'head' as const,
          }));
      },
    },
  };
}

/**
 * Lista todos os arquivos de assets/ em precache.json. O service worker (public/sw.js) guarda
 * todos eles no aparelho depois da primeira visita, e a demonstração publicada continua
 * funcionando inteira sem internet, mesmo carregando cada tela sob demanda.
 */
function precacheList(): Plugin {
  return {
    name: 'sangueconecta:precache-list',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((file) => file.startsWith('assets/') && !file.endsWith('.map'))
        .sort();
      this.emitFile({
        type: 'asset',
        fileName: 'precache.json',
        source: `${JSON.stringify(files)}\n`,
      });
    },
  };
}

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
    plugins: [
      react(),
      tailwindcss(),
      // Arquivo único: tudo embutido. Nos outros builds, as fontes são pré-carregadas e a
      // demonstração do Pages lista os arquivos para o modo offline.
      ...(demo && singleFile ? [viteSingleFile()] : [preloadFonts()]),
      ...(demo && !singleFile ? [precacheList()] : []),
    ],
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
