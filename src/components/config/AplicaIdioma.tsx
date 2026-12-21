'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { idiomaAtual } from '@/idiomas/idioma';
import { criarTradutor, type Dicionario } from '@/idiomas/tradutor';
import { traduzirTela } from '@/idiomas/traduzirTela';
import { usarTradutor } from '@/idiomas/traduzir';

/** Só quem joga em inglês baixa os dicionários; os textos do Modo História, os mais pesados, só ao entrar nele. */
const carregarBase = async (): Promise<Dicionario> => {
  const [i, c] = await Promise.all([import('@/idiomas/en/interface.json'), import('@/idiomas/en/catalogos.json')]);
  return { ...c.default, ...i.default };
};
const carregarHistoria = async (): Promise<Dicionario> => (await import('@/idiomas/en/historia.json')).default;

/** Em desenvolvimento, `window.__semTraducao` junta o que apareceu na tela sem tradução (lido por `scripts/idiomas/auditar.cjs`). */
function anotarFalta(texto: string) {
  const w = window as unknown as { __semTraducao?: Set<string> };
  (w.__semTraducao ??= new Set()).add(texto);
}

/** Liga a tradução do jogo quando o idioma deste aparelho não é o português. */
export function AplicaIdioma() {
  const naHistoria = usePathname()?.includes('historia') ?? false;
  // depois de carregados, os textos da História continuam valendo nas outras telas
  const [comHistoria, setComHistoria] = useState(naHistoria);
  if (naHistoria && !comHistoria) setComHistoria(true);

  useEffect(() => {
    if (idiomaAtual() !== 'en') return;
    let parar: (() => void) | undefined;
    let cancelado = false;
    const confirmar = window.confirm;
    void (async () => {
      try {
        const [base, historia, { IMAGENS_EM_INGLES }] = await Promise.all([carregarBase(), comHistoria ? carregarHistoria() : {}, import('@/idiomas/en/imagens')]);
        if (cancelado) return;
        const tradutor = criarTradutor({ ...historia, ...base });
        usarTradutor(tradutor);
        parar = traduzirTela(document.body, tradutor, { imagens: IMAGENS_EM_INGLES, aoFaltar: process.env.NODE_ENV === 'production' ? undefined : anotarFalta });
        window.confirm = (m) => confirmar.call(window, m ? tradutor.traduzir(m) : m);
        document.documentElement.lang = 'en';
        document.documentElement.setAttribute('data-traduzido', ''); // a auditoria espera por isto
      } catch {
        // sem o dicionário (rede), o jogo continua em português
      } finally {
        if (!cancelado) document.documentElement.removeAttribute('data-traduzindo');
      }
    })();
    return () => {
      cancelado = true;
      parar?.();
      window.confirm = confirmar;
    };
  }, [comHistoria]);

  return null;
}
