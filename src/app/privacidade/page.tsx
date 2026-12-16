import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/login/PaginaLegal';
import { POLITICA_DE_PRIVACIDADE } from '@/content/privacidade';

export const metadata: Metadata = { title: 'Política de Privacidade · Realms of Nocthera' };

export default async function PrivacidadePage({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams;
  return <PaginaLegal titulo="Política de Privacidade" secoes={POLITICA_DE_PRIVACIDADE} voltarPara={de === 'configuracoes' ? '/configuracoes' : '/login'} />;
}
