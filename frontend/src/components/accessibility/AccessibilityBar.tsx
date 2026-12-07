import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Accessibility, Check, Contrast, Hand, Pause, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_PREFS,
  FONT_SCALES,
  applyPrefs,
  loadPrefs,
  loadVLibras,
  savePrefs,
  setVLibrasVisible,
  type AccessibilityPrefs,
} from '@/lib/accessibility';
import { cn } from '@/lib/cn';

/**
 * Barra de acessibilidade: botão flutuante que abre um painel com tamanho do texto, alto
 * contraste, menos movimento e o tradutor de Libras (VLibras).
 *
 * Posição: no celular e tablet fica à esquerda, acima do menu inferior e do aviso da
 * demonstração; em telas grandes (com barra lateral) vai para o canto inferior direito.
 */
export function AccessibilityBar() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadPrefs);
  const [open, setOpen] = useState(false);
  const [librasLoading, setLibrasLoading] = useState(false);
  const [librasError, setLibrasError] = useState(false);
  const [status, setStatus] = useState('');
  const panelId = useId();
  const fontLabelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Só anuncia o resultado do Libras quando a pessoa acabou de ligá-lo (não ao restaurar
  // a preferência salva numa visita anterior).
  const announceLibras = useRef(false);
  // Muda a cada "tentar de novo" para o efeito do Libras rodar outra vez.
  const [librasAttempt, setLibrasAttempt] = useState(0);

  // Aplica e guarda a cada mudança. (A primeira aplicação acontece antes da pintura, no
  // main.tsx, para não haver "flash" do tema padrão.)
  useEffect(() => {
    applyPrefs(prefs);
    savePrefs(prefs);
  }, [prefs]);

  // Libras: baixa o VLibras só quando ligado; desligar apenas esconde o widget.
  useEffect(() => {
    if (!prefs.libras) {
      setVLibrasVisible(false);
      setLibrasLoading(false);
      return;
    }
    let cancelled = false;
    // Lido uma vez no início: se a pessoa acabou de ligar (ou pediu para tentar de novo),
    // o resultado é anunciado; ao restaurar a preferência salva, não.
    const announce = announceLibras.current;
    announceLibras.current = false;
    setLibrasLoading(true);
    setLibrasError(false);
    loadVLibras()
      .then(() => {
        if (cancelled) return;
        setVLibrasVisible(true);
        setLibrasLoading(false);
        if (announce) {
          setStatus('Tradutor de Libras pronto. O botão azul VLibras apareceu na lateral da tela.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setLibrasLoading(false);
        setLibrasError(true);
        if (announce) {
          // A pessoa tentou ligar e falhou: volta a "desligado" e avisa.
          setPrefs((current) => ({ ...current, libras: false }));
          setStatus('Não foi possível carregar o tradutor de Libras. Verifique a conexão.');
        }
        // Ao restaurar a preferência salva a falha é passageira (offline, serviço fora do
        // ar): a escolha continua salva e o painel oferece "tentar de novo".
      });
    return () => {
      cancelled = true;
      setLibrasLoading(false);
    };
  }, [prefs.libras, librasAttempt]);

  // Painel aberto: clique fora fecha (o foco fica onde a pessoa clicou); Esc fecha e devolve
  // o foco ao botão, mas só se o foco está no botão, no painel ou em lugar nenhum (assim não
  // atrapalha outro diálogo aberto por cima).
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const active = document.activeElement;
      const here =
        !active ||
        active === document.body ||
        panelRef.current?.contains(active) ||
        triggerRef.current?.contains(active);
      if (!here) return;
      setOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function update(patch: Partial<AccessibilityPrefs>) {
    setPrefs((current) => ({ ...current, ...patch }));
  }

  function stepFont(direction: 1 | -1) {
    const index = FONT_SCALES.indexOf(prefs.fontScale);
    const nextIndex = Math.min(FONT_SCALES.length - 1, Math.max(0, index + direction));
    const next = FONT_SCALES[nextIndex]!;
    if (next === prefs.fontScale) {
      setStatus(
        direction === 1
          ? 'O texto já está no tamanho máximo.'
          : 'O texto já está no tamanho padrão.',
      );
      return;
    }
    update({ fontScale: next });
    setStatus(`Tamanho do texto: ${next}%.`);
  }

  function toggleContrast() {
    const next = !prefs.highContrast;
    update({ highContrast: next });
    setStatus(next ? 'Alto contraste ligado.' : 'Alto contraste desligado.');
  }

  function toggleMotion() {
    const next = !prefs.reduceMotion;
    update({ reduceMotion: next });
    setStatus(next ? 'Animações reduzidas.' : 'Animações normais.');
  }

  function toggleLibras() {
    // Preferência salva que não carregou (offline): tocar de novo tenta carregar, não desliga.
    if (prefs.libras && librasError) {
      announceLibras.current = true;
      setLibrasAttempt((value) => value + 1);
      setStatus('Carregando o tradutor de Libras…');
      return;
    }
    const next = !prefs.libras;
    announceLibras.current = next;
    update({ libras: next });
    setStatus(next ? 'Carregando o tradutor de Libras…' : 'Tradutor de Libras desligado.');
  }

  function reset() {
    setPrefs({ ...DEFAULT_PREFS });
    setLibrasError(false);
    setStatus('Preferências de acessibilidade restauradas ao padrão.');
  }

  const atMin = prefs.fontScale === FONT_SCALES[0];
  const atMax = prefs.fontScale === FONT_SCALES[FONT_SCALES.length - 1];

  return (
    <div
      className="fixed bottom-[calc(7.5rem+env(safe-area-inset-bottom))] left-3 z-40 lg:right-4 lg:bottom-4 lg:left-auto"
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Acessibilidade"
        // Borda branca + anel petróleo: o botão continua visível sobre fundo claro e escuro.
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-petroleo-700 text-white shadow-raised ring-2 ring-petroleo-700 hover:bg-petroleo-800"
      >
        <Accessibility aria-hidden className="h-6 w-6" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Opções de acessibilidade"
          className="absolute bottom-14 left-0 max-h-[calc(100dvh-13rem)] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-card border border-line-strong bg-surface p-4 text-ink shadow-raised lg:right-0 lg:left-auto lg:max-h-[calc(100dvh-6rem)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Acessibilidade</h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Fechar opções de acessibilidade"
              className="flex h-11 w-11 items-center justify-center rounded-control hover:bg-surface-muted"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div role="group" aria-labelledby={fontLabelId}>
              <p id={fontLabelId} className="text-sm font-semibold">
                Tamanho do texto
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepFont(-1)}
                  aria-disabled={atMin}
                  aria-label="Diminuir texto"
                  className={cn(optionButton, atMin && disabledStyle)}
                >
                  A−
                </button>
                <span className="min-w-14 text-center text-sm font-semibold">
                  {prefs.fontScale}%
                </span>
                <button
                  type="button"
                  onClick={() => stepFont(1)}
                  aria-disabled={atMax}
                  aria-label="Aumentar texto"
                  className={cn(optionButton, atMax && disabledStyle)}
                >
                  A+
                </button>
              </div>
            </div>

            <Toggle
              icon={<Contrast aria-hidden className="h-5 w-5" />}
              label="Alto contraste"
              pressed={prefs.highContrast}
              onToggle={toggleContrast}
            />

            <Toggle
              icon={<Pause aria-hidden className="h-5 w-5" />}
              label="Reduzir animações"
              pressed={prefs.reduceMotion}
              onToggle={toggleMotion}
            />

            <div>
              <Toggle
                icon={<Hand aria-hidden className="h-5 w-5" />}
                label="Tradutor de Libras (VLibras)"
                pressed={prefs.libras && !librasError}
                busy={librasLoading}
                onToggle={toggleLibras}
              />
              <p className="mt-1 text-xs text-ink-muted">
                Ao ligar, o tradutor do governo federal (vlibras.gov.br) é carregado. O texto que
                você selecionar na página é enviado a esse serviço para ser traduzido, então
                evite selecionar dados pessoais ou de saúde. Se já estava ligado em uma visita
                anterior, ele volta a ser carregado ao abrir o site.
              </p>
              {librasError && (
                <p
                  role="alert"
                  className="mt-2 rounded-control border border-critical-strong bg-critical-soft p-2 text-xs font-semibold text-critical-strong"
                >
                  Não foi possível carregar o tradutor de Libras. Verifique a conexão e tente
                  de novo.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={reset}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line-strong px-3 py-2 text-sm font-semibold hover:bg-surface-muted"
            >
              <RotateCcw aria-hidden className="h-4 w-4" />
              Restaurar padrão
            </button>
          </div>
        </div>
      )}

      {/* Anuncia para leitores de tela só o resultado das ações da própria pessoa. */}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}

const optionButton =
  'flex min-h-11 min-w-11 items-center justify-center rounded-control border border-line-strong px-3 py-2 text-sm font-semibold hover:bg-surface-muted';

/** `aria-disabled` mantém o foco no botão (ao contrário de `disabled`). */
const disabledStyle = 'cursor-not-allowed border-dashed opacity-60 hover:bg-transparent';

function Toggle({
  icon,
  label,
  pressed,
  busy = false,
  onToggle,
}: {
  icon: ReactNode;
  label: string;
  pressed: boolean;
  busy?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'flex min-h-11 w-full items-center gap-3 rounded-control border px-3 py-2 text-left text-sm font-semibold',
        pressed
          ? 'border-petroleo-700 bg-petroleo-700 text-white hover:bg-petroleo-800'
          : 'border-line-strong bg-surface text-ink hover:bg-surface-muted',
      )}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {/* O estado aparece em texto e em ícone, nunca só pela cor. */}
      <span className="flex items-center gap-1 text-xs">
        {pressed && !busy && <Check aria-hidden className="h-4 w-4" />}
        {busy ? 'Carregando…' : pressed ? 'Ligado' : 'Desligado'}
      </span>
    </button>
  );
}
