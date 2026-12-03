import { createBrowserRouter, createHashRouter } from 'react-router-dom';
import { ROLE_HOME } from '@pulso/contracts';
import { hasSessionHint } from '@/features/auth/session-store';
import { routes } from './routes';

// A demonstração (vite --mode demo) roda num arquivo único, sem servidor que
// devolva o index.html em cada caminho: as rotas vão no #.
const hashRouting = import.meta.env.MODE === 'demo';

const PROTECTED_AREAS = [...new Set(Object.values(ROLE_HOME))];

/**
 * Link direto para uma área logada (/admin, /equipe, /app) sem sessão neste
 * navegador: troca o endereço pelo login antes de o router começar, com o mesmo
 * destino que o RequireRole usaria. Assim a página da área (e as bibliotecas
 * dela, como os gráficos) não é baixada só para depois redirecionar.
 */
function sendAnonymousDeepLinkToLogin(): void {
  if (hasSessionHint()) return;
  // Base fixa: aberta como arquivo ou num iframe "srcdoc", a página não tem origem utilizável.
  const current = hashRouting
    ? new URL(window.location.hash.slice(1) || '/', 'http://pulso.local')
    : window.location;
  const { pathname, search } = current;
  const isProtected = PROTECTED_AREAS.some(
    (home) => pathname === home || pathname.startsWith(`${home}/`),
  );
  if (!isProtected) return;
  const login = `/entrar?redirect=${encodeURIComponent(`${pathname}${search}`)}`;
  try {
    window.history.replaceState(window.history.state, '', hashRouting ? `#${login}` : login);
  } catch {
    // Sem como trocar o endereço aqui: o RequireRole redireciona depois, como antes.
  }
}

sendAnonymousDeepLinkToLogin();

export const router = hashRouting ? createHashRouter(routes) : createBrowserRouter(routes);
