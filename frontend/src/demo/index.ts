/**
 * Demonstração no navegador: instala um "servidor" em memória que responde às
 * rotas /api/v1 com os mesmos dados fictícios e as mesmas regras do back-end.
 * Nada sai do aparelho; os dados ficam guardados localmente e recomeçam a cada dia.
 *
 * Para a primeira tela aparecer logo, só a interceptação do fetch fica aqui: as
 * rotas e regras (server.ts) chegam num arquivo à parte, e os dados fictícios são
 * montados num worker. As requisições feitas antes disso esperam o servidor ficar pronto.
 */
import { handle, isApiUrl } from './core/http';
import { discardState } from './core/state';

/** Pequena espera em cada resposta, para a interface mostrar os estados de carregamento. */
const LATENCY_MS = 120;

let installed = false;

export function installDemoServer(options: { latencyMs?: number } = {}): void {
  if (installed) return;
  installed = true;

  const ready = import('./server').then(({ startServer }) => startServer());

  const latency = options.latencyMs ?? LATENCY_MS;
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    // Base fixa: dentro de um iframe "srcdoc" o location não serve de base para URLs.
    const url = new URL(href, 'http://pulso.demo');
    if (url.host !== 'pulso.demo' || !isApiUrl(url)) return realFetch(input, init);
    let requestInit = init ?? {};
    if (input instanceof Request) {
      requestInit = {
        method: input.method,
        headers: input.headers,
        body: input.method === 'GET' ? undefined : await input.text(),
        ...init,
      };
    }
    if (latency > 0) await new Promise((resolve) => setTimeout(resolve, latency));
    await ready;
    return handle(url, requestInit);
  };
}

/** Recomeça a demonstração do zero (apaga os dados guardados no aparelho). */
export function resetDemo(): void {
  discardState();
  window.location.hash = '#/';
  window.location.reload();
}
