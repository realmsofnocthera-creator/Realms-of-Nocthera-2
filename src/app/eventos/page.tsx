'use client';

import React from 'react';
import { EventosScreen } from '@/components/eventos/EventosScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

export default function EventosPage() {
  const { character, setCharacter, loading, tokenFresco } = usePersonagemLogado();
  if (loading || !character) return <Carregando />;
  return <EventosScreen character={character} onCharacterChange={setCharacter} tokenFresco={tokenFresco} />;
}

function Carregando() {
  const { colors } = NOCTHERA_THEME;
  return (
    <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
      <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando os Eventos...</span>
    </main>
  );
}
