/**
 * Worker que monta os dados fictícios da demonstração fora da thread principal
 * (no celular isso leva mais de um segundo e travaria a página). Recebe o dia
 * (AAAA-MM-DD) e devolve o estado inicial pronto.
 */
import { createInitialState } from '../initial-state';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<string>) => void) | null;
  postMessage(message: unknown): void;
};

scope.onmessage = (event) => {
  scope.postMessage(createInitialState(event.data));
};
