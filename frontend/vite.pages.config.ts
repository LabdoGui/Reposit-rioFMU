import { defineConfig } from 'vite';
import { createConfig } from './vite.config';

/**
 * Demonstração publicada no GitHub Pages: o mesmo app do `--mode demo`, mas em
 * arquivos separados (dist-pages/). A primeira tela baixa só o essencial; PDF,
 * planilhas, gráficos e as outras áreas chegam quando são abertos, e as fontes
 * vêm só com os caracteres usados (latin).
 *
 *   vite build --mode demo --config vite.pages.config.ts
 */
export default defineConfig(({ mode }) => createConfig(mode, { singleFile: false }));
