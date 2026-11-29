/**
 * Monta o estado inicial da demonstração sem travar a página: num worker quando
 * possível. Se o navegador não deixar (demo.html aberto com dois cliques, worker
 * bloqueado ou ausente), monta na própria página.
 */
import type { DemoState } from '../core/state';

async function onMainThread(today: string): Promise<DemoState> {
  const { createInitialState } = await import('../initial-state');
  return createInitialState(today);
}

function startWorker(): Worker | null {
  try {
    return new Worker(new URL('./seed.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
}

export function seedState(today: string): Promise<DemoState> {
  const worker = startWorker();
  if (!worker) return onMainThread(today);
  return new Promise<DemoState>((resolve) => {
    const finish = (state: DemoState | Promise<DemoState>) => {
      worker.terminate();
      resolve(state);
    };
    worker.onmessage = (event: MessageEvent<DemoState>) => finish(event.data);
    worker.onerror = (event) => {
      event.preventDefault();
      finish(onMainThread(today));
    };
    worker.onmessageerror = () => finish(onMainThread(today));
    worker.postMessage(today);
  });
}
