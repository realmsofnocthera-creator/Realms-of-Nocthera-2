'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, logoutUser } from '@/lib/firebase';
import { CharacterSheet } from '@/components/CharacterSheet';
import type { AcaoDaAlma } from '@/components/ficha';
import { TEXTOS_DA_FICHA } from '@/rules/textosDaFicha';
import { CharacterDocument } from '@/server/characterService';
import type { SlotHabilidade } from '@/rules/habilidadesEquipadas';
import type { SlotEquipamento } from '@/lib/equipamentoTela';
import { publicarPersonagem } from '@/lib/personagemAtual';

interface SessionUser {
  uid: string;
  email: string | null;
}


export default function PersonagemPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [character, setCharacter] = useState<CharacterDocument | null>(null);
  // o tutorial (que fica em todas as telas) sabe quem está jogando e em que nível, sem ler o personagem de novo
  useEffect(() => publicarPersonagem(character), [character]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelado = false;

    const buscarPersonagem = async (token: string): Promise<CharacterDocument | null> => {
      try {
        const res = await fetch('/api/character/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          return null;
        }
        const data = await res.json();
        return data.character || null;
      } catch {
        return null;
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (currentUser: User | null) => {
      try {
        await auth.authStateReady();
      } catch {
        // Prossegue
      }

      const activeUser = auth.currentUser ?? currentUser;

      if (activeUser) {
        try {
          const token = await activeUser.getIdToken();
          const char = await buscarPersonagem(token);
          if (cancelado) return;
          if (char) {
            setUser({ uid: activeUser.uid, email: activeUser.email });
            setCharacter(char);
            setLoading(false);
            return;
          }
        } catch {
          // Segue para o redirecionamento
        }
      }

      if (!cancelado) {
        router.replace('/login');
      }
    });

    return () => {
      cancelado = true;
      unsubscribe();
    };
  }, [router]);

  /** Troca a habilidade de um espaço entre a da classe e a da subclasse. Devolve a mensagem de erro, se houver. */
  const handleEquiparHabilidade = async (slot: SlotHabilidade, habilidadeId: string): Promise<string | null> => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return 'Sessão expirada. Entre de novo.';
      const res = await fetch('/api/character/habilidades/equipar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ slot, habilidadeId }),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Não foi possível trocar a habilidade.';
      if (data.character) setCharacter(data.character);
      return null;
    } catch {
      return 'Erro ao trocar a habilidade.';
    }
  };

  /** Chama a rota de equipamento e atualiza o personagem. Devolve a mensagem de erro, se houver. */
  const chamarEquipamento = async (rota: 'equipar' | 'desequipar', corpo: Record<string, unknown>): Promise<string | null> => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return 'Sessão expirada. Entre de novo.';
      const res = await fetch(`/api/equipamento/${rota}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(corpo),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Não foi possível alterar o equipamento.';
      if (data.character) setCharacter(data.character);
      return null;
    } catch {
      return 'Erro ao alterar o equipamento.';
    }
  };

  const handleEquiparItem = (slot: SlotEquipamento, itemId: string) =>
    chamarEquipamento('equipar', { tipo: slot === 'arma' ? 'arma' : 'armadura', id: itemId });

  const handleDesequiparItem = (slot: SlotEquipamento) =>
    chamarEquipamento('desequipar', slot === 'arma' ? { tipo: 'arma' } : { tipo: 'armadura', espaco: slot });

  /** Chama as rotas de emblemas e atualiza o personagem. Devolve a mensagem de erro, se houver. */
  const chamarEmblemas = async (rota: 'equipar' | 'fundir', corpo: Record<string, unknown>): Promise<string | null> => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return 'Sessão expirada. Entre de novo.';
      const res = await fetch(`/api/emblemas/${rota}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(corpo),
      });
      const data = await res.json();
      if (!res.ok) return data.error || 'Não foi possível alterar os emblemas.';
      if (data.character) setCharacter(data.character);
      return null;
    } catch {
      return 'Erro ao alterar os emblemas.';
    }
  };

  const handleEmblemaAcao = (id: string, acao: 'equipar' | 'desequipar') => chamarEmblemas('equipar', { id, acao });
  const handleFundirEmblemas = (tipo: string, estrelas: number) => chamarEmblemas('fundir', { tipo, estrelas });

  /** Chama a rota da Alma e atualiza o personagem. Devolve o erro (ou null) e a mensagem de sucesso. */
  const handleAlmaAcao: AcaoDaAlma = async (acao, extra = {}) => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return { erro: TEXTOS_DA_FICHA.alma.sessao };
      const res = await fetch('/api/almas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ acao, ...extra }),
      });
      const data = (await res.json().catch(() => ({}))) as { character?: CharacterDocument; mensagem?: string; error?: string };
      if (!res.ok || !data.character) return { erro: data.error ?? TEXTOS_DA_FICHA.alma.erro };
      setCharacter(data.character);
      return { erro: null, mensagem: data.mensagem };
    } catch {
      return { erro: TEXTOS_DA_FICHA.alma.erro };
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace('/login');
  };

  if (loading || !user || !character) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_#120F0C_0%,_#0D0D0D_75%)] text-[#E2D6B6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#ED8A0C] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-cinzel tracking-wider text-[#F5F3E0]">
            Carregando ficha do aventureiro...
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="h-[100dvh] max-h-[100dvh] w-full relative overflow-hidden">
      <CharacterSheet
        character={character}
        onLogout={handleLogout}
        onEquiparHabilidade={handleEquiparHabilidade}
        onEquiparItem={handleEquiparItem}
        onDesequiparItem={handleDesequiparItem}
        gemas={{ aoMudarPersonagem: setCharacter, tokenFresco: async () => (await auth.currentUser?.getIdToken()) ?? null }}
        onEmblemaAcao={handleEmblemaAcao}
        onFundirEmblemas={handleFundirEmblemas}
        onAlmaAcao={handleAlmaAcao}
        userEmail={user.email || 'Aventureiro'}
      />
    </main>
  );
}
