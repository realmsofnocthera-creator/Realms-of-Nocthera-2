'use client';

import React from 'react';
import { ConfiguracoesScreen } from '@/components/config/ConfiguracoesScreen';
import { auth } from '@/lib/firebase';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

export default function ConfiguracoesPage() {
  const { character, loading, tokenFresco } = usePersonagemLogado();
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando...</span>
      </main>
    );
  }
  const usuario = auth.currentUser;
  const provedores = usuario?.providerData.map((p) => p.providerId) ?? [];
  const entrada = provedores.includes('password') ? 'senha' : provedores.includes('google.com') ? 'google' : 'outro';
  return <ConfiguracoesScreen nomeDoPersonagem={character.nome} email={usuario?.email ?? null} entrada={entrada} tokenFresco={tokenFresco} />;
}
