/**
 * VLibras: tradutor oficial do governo federal que mostra um avatar traduzindo para Libras o
 * texto da página. É um serviço externo (vlibras.gov.br), por isso só é carregado quando a
 * pessoa ativa, e a escolha fica guardada só neste aparelho.
 */
const PLUGIN_URL = 'https://vlibras.gov.br/app/vlibras-plugin.js';
const STORAGE_KEY = 'sangueconecta-vlibras';
const READY_TIMEOUT_MS = 10_000;

declare global {
  interface Window {
    /** Exposto pelo plugin do VLibras: `open()` abre o avatar. */
    VLibrasWidget?: { open?: () => void };
  }
}

let loading: Promise<void> | undefined;

/** Carrega o plugin (uma vez só). O próprio plugin cria o botão do VLibras na lateral. */
function loadPlugin(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PLUGIN_URL;
    script.async = true;
    const fail = () => {
      script.remove();
      loading = undefined;
      reject(new Error('Não foi possível carregar o VLibras.'));
    };
    script.onerror = fail;
    script.onload = () => {
      // O plugin termina de montar o botão logo depois de carregar.
      const startedAt = Date.now();
      const check = () => {
        if (typeof window.VLibrasWidget?.open === 'function') resolve();
        else if (Date.now() - startedAt > READY_TIMEOUT_MS) fail();
        else setTimeout(check, 50);
      };
      check();
    };
    document.body.append(script);
  });
  return loading;
}

/** Ativa o VLibras e abre o avatar. */
export async function openVLibras(): Promise<void> {
  await loadPlugin();
  window.VLibrasWidget?.open?.();
  remember(true);
}

/** Volta a carregar o VLibras numa visita seguinte, sem abrir o avatar (fica o botão dele). */
export async function restoreVLibras(): Promise<void> {
  await loadPlugin();
}

export function vlibrasRemembered(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'ativo';
  } catch {
    return false;
  }
}

function remember(active: boolean): void {
  try {
    if (active) window.localStorage.setItem(STORAGE_KEY, 'ativo');
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem armazenamento (navegação privada): a escolha vale só para esta visita.
  }
}
