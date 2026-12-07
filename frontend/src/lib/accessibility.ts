/**
 * Preferências de acessibilidade (barra de acessibilidade + VLibras).
 *
 * As escolhas ficam só no navegador (localStorage) e são aplicadas como atributos no
 * <html>; o CSS em styles/index.css faz o resto. Se o armazenamento estiver bloqueado
 * (aba anônima, por exemplo), tudo continua funcionando, só não é lembrado.
 */

export const FONT_SCALES = [100, 115, 130, 150] as const;
export type FontScale = (typeof FONT_SCALES)[number];

export interface AccessibilityPrefs {
  /** Tamanho do texto, em % do padrão do navegador. */
  fontScale: FontScale;
  /** Alto contraste (preto sobre branco, links sublinhados). */
  highContrast: boolean;
  /** Pausa animações e transições, além do que o sistema já pede. */
  reduceMotion: boolean;
  /** Tradutor de Libras (VLibras) ligado. */
  libras: boolean;
}

export const DEFAULT_PREFS: AccessibilityPrefs = {
  fontScale: 100,
  highContrast: false,
  reduceMotion: false,
  libras: false,
};

const STORAGE_KEY = 'sangueconecta:acessibilidade';

export function loadPrefs(): AccessibilityPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const data = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    return {
      fontScale: FONT_SCALES.includes(data.fontScale as FontScale)
        ? (data.fontScale as FontScale)
        : DEFAULT_PREFS.fontScale,
      highContrast: data.highContrast === true,
      reduceMotion: data.reduceMotion === true,
      libras: data.libras === true,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: AccessibilityPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Armazenamento indisponível: a preferência vale só nesta visita.
  }
}

/** Reflete as preferências no <html> (o CSS lê estes atributos). */
export function applyPrefs(prefs: AccessibilityPrefs): void {
  const root = document.documentElement;
  root.style.fontSize = prefs.fontScale === 100 ? '' : `${prefs.fontScale}%`;
  if (prefs.highContrast) root.dataset.contrast = 'high';
  else delete root.dataset.contrast;
  if (prefs.reduceMotion) root.dataset.motion = 'reduced';
  else delete root.dataset.motion;
}

/* ---------------------------------------------------------------------------------- *
 * VLibras (tradutor de Português para Libras do governo federal, gratuito).
 * O script só é baixado depois que a pessoa liga a opção: nenhum dado do visitante vai
 * ao serviço antes disso.
 * ---------------------------------------------------------------------------------- */

const VLIBRAS_APP = 'https://vlibras.gov.br/app';
const VLIBRAS_SCRIPT = `${VLIBRAS_APP}/vlibras-plugin.js`;

declare global {
  interface Window {
    VLibras?: { Widget: new (appUrl: string) => unknown };
  }
}

/** Rede travada: depois deste tempo a tentativa falha e a pessoa pode tentar de novo. */
const VLIBRAS_TIMEOUT_MS = 15_000;

let vlibrasLoad: Promise<void> | null = null;
/** O widget só pode ser criado uma vez; uma nova tentativa não deve duplicá-lo. */
let vlibrasWidgetCreated = false;

/**
 * O VLibras espera esta estrutura no DOM antes de o widget ser criado: o botão azul de
 * acesso e a janela do intérprete virtual.
 */
function ensureVLibrasMarkup(): void {
  if (document.querySelector('[vw]')) return;
  const host = document.createElement('div');
  host.setAttribute('vw', '');
  host.className = 'enabled';
  const button = document.createElement('div');
  button.setAttribute('vw-access-button', '');
  button.className = 'active';
  const wrapper = document.createElement('div');
  wrapper.setAttribute('vw-plugin-wrapper', '');
  const top = document.createElement('div');
  top.className = 'vw-plugin-top-wrapper';
  wrapper.appendChild(top);
  host.append(button, wrapper);
  document.body.appendChild(host);
}

/** Carrega o VLibras uma única vez e cria o widget. Rejeita se a rede falhar. */
export function loadVLibras(): Promise<void> {
  if (vlibrasLoad) return vlibrasLoad;
  vlibrasLoad = new Promise<void>((resolve, reject) => {
    ensureVLibrasMarkup();
    const script = document.createElement('script');
    // Cada tentativa tem o seu próprio "encerrada": se o tempo esgotou, um onload que chegue
    // tarde (remover o <script> não cancela o download) não cria um widget sem o [vw].
    let settled = false;
    const timer = window.setTimeout(
      () => fail('Tempo esgotado ao carregar o VLibras'),
      VLIBRAS_TIMEOUT_MS,
    );
    function fail(message: string): void {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      reject(new Error(message));
    }
    script.src = VLIBRAS_SCRIPT;
    script.async = true;
    // Só a origem (sem caminho nem parâmetros) vai ao serviço ao baixar o script.
    script.referrerPolicy = 'strict-origin';
    script.onload = () => {
      if (settled) return;
      try {
        if (!window.VLibras) throw new Error('VLibras indisponível');
        if (!vlibrasWidgetCreated) {
          new window.VLibras.Widget(VLIBRAS_APP);
          vlibrasWidgetCreated = true;
        }
        settled = true;
        window.clearTimeout(timer);
        resolve();
      } catch (error) {
        fail(error instanceof Error ? error.message : 'Falha ao iniciar o VLibras');
      }
    };
    script.onerror = () => fail('Não foi possível carregar o VLibras');
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    // Permite tentar de novo (rede voltou) sem recarregar a página.
    vlibrasLoad = null;
    document.querySelector(`script[src="${VLIBRAS_SCRIPT}"]`)?.remove();
    // Se o widget já foi criado, o [vw] fica (a próxima tentativa reaproveita); senão limpa.
    if (!vlibrasWidgetCreated) document.querySelector('[vw]')?.remove();
    throw error;
  });
  return vlibrasLoad;
}

/** Mostra ou esconde o botão azul do VLibras (o widget fica na página depois de criado). */
export function setVLibrasVisible(visible: boolean): void {
  const host = document.querySelector<HTMLElement>('[vw]');
  if (host) host.style.display = visible ? '' : 'none';
}
