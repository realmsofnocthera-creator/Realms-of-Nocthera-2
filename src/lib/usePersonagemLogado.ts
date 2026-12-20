'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { buscarMeuPersonagem } from '@/lib/buscarMeuPersonagem';
import { carregarCatalogoPublicado } from '@/lib/catalogoCliente';
import type { CharacterDocument } from '@/server/characterService';
import { publicarPersonagem } from '@/lib/personagemAtual';

/**
 * Carrega o personagem do usuário logado (e o token) para as telas; sem login ou sem personagem, vai para /login.
 * O token é renovado a cada chamada de `tokenFresco`.
 */
export function usePersonagemLogado() {
  const router = useRouter();
  const [character, setCharacter] = useState<CharacterDocument | null>(null);
  // o tutorial (que fica em todas as telas) sabe quem está jogando e em que nível, sem ler o personagem de novo
  useEffect(() => publicarPersonagem(character), [character]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelado = false;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser: User | null) => {
      try {
        await auth.authStateReady();
      } catch {
        // segue
      }
      const usuario = auth.currentUser ?? currentUser;
      if (usuario) {
        try {
          const token = await usuario.getIdToken();
          const res = await buscarMeuPersonagem(token);
          if (!res) throw new Error('sem resposta');
          const data = res.ok ? await res.json() : null;
          // jogo em manutenção (3.5.5.2): em vez de mandar para o login, mostra a tela de manutenção
          if (!res.ok && res.status === 503) {
            const corpo = await res.json().catch(() => null);
            if (corpo?.manutencao && !cancelado) {
              router.replace('/manutencao');
              return;
            }
          }
          // conta suspensa ou banida (3.5.4.3): a tela que mostra o motivo e deixa pedir apelação (6.5-7)
          if (!res.ok && res.status === 403) {
            const corpo = await res.json().catch(() => null);
            if (corpo?.contaSancionada && !cancelado) {
              router.replace('/conta-sancionada');
              return;
            }
          }
          if (cancelado) return;
          if (data?.character) {
            setCharacter(data.character);
            setLoading(false);
            // itens editados no painel: depois de aplicados, uma cópia nova do personagem redesenha as telas
            void carregarCatalogoPublicado(token).then((mudou) => {
              if (mudou && !cancelado) setCharacter((c) => (c ? { ...c } : c));
            });
            return;
          }
        } catch {
          // segue para o login
        }
      }
      if (!cancelado) router.replace('/login');
    });
    return () => {
      cancelado = true;
      unsubscribe();
    };
  }, [router]);

  const tokenFresco = async (): Promise<string | null> => {
    try {
      return (await auth.currentUser?.getIdToken()) ?? null;
    } catch {
      return null;
    }
  };

  return { character, setCharacter, loading, tokenFresco };
}
