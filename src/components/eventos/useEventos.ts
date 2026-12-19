'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CharacterDocument } from '@/server/characterService';
import type { RespostaDosEventos } from '@/server/eventos';

/** Fala com o servidor dos Eventos: lê o estado ao abrir e devolve `chamar` para as ações (que atualizam o estado e o personagem). */
export function useEventos<T extends { character: CharacterDocument; mensagens: string[] } = RespostaDosEventos>(tokenFresco: () => Promise<string | null>, onCharacterChange: (c: CharacterDocument) => void, estadoInicial?: T, caminhoInicial = '/api/eventos') {
  const [dados, setDados] = useState<T | null>(estadoInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const chamar = useCallback(
    async (caminho: string, metodo: 'GET' | 'POST', corpo?: unknown): Promise<T | null> => {
      setOcupado(true);
      setErro(null);
      try {
        const token = await tokenFresco();
        if (!token) throw new Error('Sua sessão expirou. Entre de novo.');
        const res = await fetch(caminho, {
          method: metodo,
          headers: { Authorization: `Bearer ${token}`, ...(corpo ? { 'Content-Type': 'application/json' } : {}) },
          ...(corpo ? { body: JSON.stringify(corpo) } : {}),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Não foi possível concluir. Tente de novo.');
        const r = json as T;
        setDados(r);
        onCharacterChange(r.character);
        setAviso(r.mensagens?.length ? r.mensagens.join(' ') : null);
        return r;
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Não foi possível concluir. Tente de novo.');
        return null;
      } finally {
        setOcupado(false);
      }
    },
    [tokenFresco, onCharacterChange]
  );

  useEffect(() => {
    if (estadoInicial) return;
    void chamar(caminhoInicial, 'GET');
    // só ao abrir a tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { dados, ocupado, erro, aviso, chamar };
}
