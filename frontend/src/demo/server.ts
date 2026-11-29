/**
 * "Servidor" da demonstração: estado (dados fictícios), rotas de cada serviço,
 * entrega de eventos e gravação no aparelho. Carregado à parte por index.ts, para
 * não atrasar a primeira tela.
 */
import { flushEvents } from './core/events';
import { setAfterRequest, setTokenResolver } from './core/http';
import { flushPendingSave, loadSaved, scheduleSave, setState } from './core/state';
import { todayLocal } from './core/support';
import { registerClinical } from './modules/clinical';
import { registerEngagement } from './modules/engagement';
import { registerGateway } from './modules/gateway';
import { registerIdentity, resolveAccessToken } from './modules/identity';
import { registerInventory } from './modules/inventory';
import { registerNotification } from './modules/notification';
import { registerScheduling } from './modules/scheduling';
import { seedState } from './seed/run-seed';

/** Carrega o estado (guardado no aparelho ou montado agora) e registra as rotas. */
export async function startServer(): Promise<void> {
  const today = todayLocal();
  setState(loadSaved(today) ?? (await seedState(today)));

  registerIdentity();
  registerScheduling();
  registerClinical();
  registerInventory();
  registerEngagement();
  registerNotification();
  registerGateway();

  setTokenResolver(resolveAccessToken);
  setAfterRequest(() => {
    flushEvents();
    scheduleSave();
  });
  scheduleSave();
  window.addEventListener('pagehide', flushPendingSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingSave();
  });
}
