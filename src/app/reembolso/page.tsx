import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/login/PaginaLegal';
import { POLITICA_DE_REEMBOLSO } from '@/content/reembolso';

export const metadata: Metadata = { title: 'Política de Reembolso · Realms of Nocthera' };

export default async function ReembolsoPage({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams;
  return <PaginaLegal titulo="Política de Reembolso" secoes={POLITICA_DE_REEMBOLSO} voltarPara={de === 'configuracoes' ? '/configuracoes' : '/login'} />;
}
