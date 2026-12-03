import { useEffect, useState } from 'react';
import { Hand } from 'lucide-react';
import { Alert, Button, Dialog } from '@/components/ui';
import { openVLibras, restoreVLibras, vlibrasRemembered } from './vlibras';

type Status = 'idle' | 'asking' | 'loading' | 'active' | 'error';

/**
 * Botão de Libras na lateral direita de todas as páginas. Antes de carregar o VLibras
 * (serviço externo do governo federal), explica o que ele é e pede confirmação. Depois de
 * ativado, este botão sai e fica o botão do próprio VLibras, no mesmo lugar.
 */
export function LibrasButton() {
  const [status, setStatus] = useState<Status>(() => (vlibrasRemembered() ? 'active' : 'idle'));

  // Quem já ativou numa visita anterior: o VLibras volta sozinho, sem perguntar de novo.
  useEffect(() => {
    if (status !== 'active') return;
    restoreVLibras().catch(() => setStatus('idle'));
    // Só na montagem: depois disso o status muda pelos botões.
  }, []);

  async function activate() {
    setStatus('loading');
    try {
      await openVLibras();
      setStatus('active');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'active') return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setStatus('asking')}
        className="fixed top-[calc(50dvh-1.375rem)] right-2.5 z-40 grid size-11 place-items-center rounded-control bg-petroleo-700 text-white shadow-lg hover:bg-petroleo-800"
        title="Libras"
      >
        <Hand aria-hidden="true" className="size-5" />
        <span className="sr-only">Traduzir para Libras (VLibras)</span>
      </button>
      <Dialog
        open={status !== 'idle'}
        onClose={() => setStatus('idle')}
        title="Tradução para Libras"
        description="O VLibras, tradutor do governo federal, mostra um avatar que traduz para Libras o texto que você selecionar na página."
        actions={
          <>
            <Button variant="ghost" onClick={() => setStatus('idle')}>
              Agora não
            </Button>
            <Button loading={status === 'loading'} onClick={() => void activate()}>
              Ativar VLibras
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          O VLibras é carregado de vlibras.gov.br só se você ativar, e o texto que você selecionar é
          enviado a esse serviço para ser traduzido. A escolha fica guardada só neste aparelho.
        </p>
        {status === 'error' && (
          <Alert tone="critical" className="mt-4" title="Não foi possível abrir o VLibras">
            Verifique a conexão com a internet e tente de novo.
          </Alert>
        )}
      </Dialog>
    </>
  );
}
