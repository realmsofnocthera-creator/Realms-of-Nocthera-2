'use client';

import React from 'react';
import { HistoriaScreen } from '@/components/historia/HistoriaScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';
import { resolveAvatarDefinition } from '@/assets/avatars';

export default function HistoriaPage() {
  const { character, loading, tokenFresco } = usePersonagemLogado();
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Abrindo a história...</span>
      </main>
    );
  }
  return <HistoriaScreen tokenFresco={tokenFresco} avatar={resolveAvatarDefinition(character.avatarId, character.classeId).id} />;
}
