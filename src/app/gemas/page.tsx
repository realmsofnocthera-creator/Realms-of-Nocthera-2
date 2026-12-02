'use client';

import React from 'react';
import { GemasScreen } from '@/components/gemas/GemasScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

export default function GemasPage() {
  const { character, setCharacter, loading, tokenFresco } = usePersonagemLogado();
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Polindo as gemas...</span>
      </main>
    );
  }
  return <GemasScreen character={character} onCharacterChange={setCharacter} tokenFresco={tokenFresco} />;
}
