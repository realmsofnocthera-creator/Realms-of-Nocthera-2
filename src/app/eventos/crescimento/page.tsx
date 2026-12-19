'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CrescimentoScreen } from '@/components/eventos/CrescimentoScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

function Conteudo() {
  const { character, setCharacter, loading, tokenFresco } = usePersonagemLogado();
  const params = useSearchParams();
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando...</span>
      </main>
    );
  }
  return <CrescimentoScreen evento={params.get('e') === '14' ? 'crescimento14' : 'crescimento7'} character={character} onCharacterChange={setCharacter} tokenFresco={tokenFresco} />;
}

export default function CrescimentoPage() {
  return (
    <Suspense fallback={null}>
      <Conteudo />
    </Suspense>
  );
}
