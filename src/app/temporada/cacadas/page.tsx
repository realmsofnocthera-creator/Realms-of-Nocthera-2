'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DragoesScreen } from '@/components/dragoes/DragoesScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { ehDragao } from '@/rules/cacadaDosDragoes';
import { NOCTHERA_THEME } from '@/theme/theme';

function Conteudo() {
  const { character, setCharacter, loading, tokenFresco } = usePersonagemLogado();
  const params = useSearchParams();
  const dragao = params.get('dragao');
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando as Caçadas dos Dragões...</span>
      </main>
    );
  }
  return <DragoesScreen character={character} onCharacterChange={setCharacter} tokenFresco={tokenFresco} dragaoInicial={ehDragao(dragao) ? dragao : 'kaldrun'} />;
}

export default function CacadasDosDragoesPage() {
  return (
    <Suspense fallback={null}>
      <Conteudo />
    </Suspense>
  );
}
