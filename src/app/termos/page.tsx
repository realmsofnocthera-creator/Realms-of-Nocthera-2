import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/login/PaginaLegal';
import { TERMOS_DE_USO } from '@/content/termos';

export const metadata: Metadata = { title: 'Termos de Uso · Realms of Nocthera' };

export default async function TermosPage({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams;
  return <PaginaLegal titulo="Termos de Uso" secoes={TERMOS_DE_USO} voltarPara={de === 'configuracoes' ? '/configuracoes' : '/login'} />;
}
