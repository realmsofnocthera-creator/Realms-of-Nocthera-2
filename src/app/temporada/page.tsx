'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TEMPORADA_ATUAL } from '@/rules/temporada';
import { TemporadaScreen } from '@/components/temporada/TemporadaScreen';
import { usePersonagemLogado } from '@/lib/usePersonagemLogado';
import { NOCTHERA_THEME } from '@/theme/theme';

export default function TemporadaPage() {
  const { character, loading } = usePersonagemLogado();
  const roteador = useRouter();
  // a Temporada ainda não começou: o botão do Hub está travado, e o endereço direto volta ao Hub
  const antes = !!TEMPORADA_ATUAL.inicio && new Date() < new Date(TEMPORADA_ATUAL.inicio);
  useEffect(() => {
    if (antes) roteador.replace('/hub');
  }, [antes, roteador]);
  if (antes) return null;
  if (loading || !character) {
    const { colors } = NOCTHERA_THEME;
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <span className="text-sm font-cinzel tracking-wider" style={{ color: colors.text.primary }}>Carregando...</span>
      </main>
    );
  }
  return <TemporadaScreen />;
}
