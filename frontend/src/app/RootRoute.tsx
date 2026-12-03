import { Outlet, ScrollRestoration } from 'react-router-dom';
import { LibrasButton } from '@/features/accessibility/LibrasButton';
import { RouteAnnouncer } from './RouteAnnouncer';

/**
 * Rota raiz: restauração de rolagem (inclui âncoras como #como-funciona), anúncio de página e
 * o botão de Libras (VLibras), presente em todas as telas.
 */
export function RootRoute() {
  return (
    <>
      <ScrollRestoration />
      <RouteAnnouncer />
      <Outlet />
      <LibrasButton />
    </>
  );
}
