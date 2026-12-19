'use client';

import React, { useMemo } from 'react';
import { AmigosScreen } from '@/components/amigos/AmigosScreen';
import { amigosApiDoServidor } from '@/components/amigos/amigosApi';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

export default function AmigosPage() {
  const { character, loading, tokenFresco } = usePersonagemLogado();
  const api = useMemo(() => amigosApiDoServidor(tokenFresco), [tokenFresco]);
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando...</span>
      </main>
    );
  }
  return <AmigosScreen api={api} />;
}
