import { notFound } from 'next/navigation';
import { Previa } from '@/components/previa/Previa';

/**
 * Prévia das telas para tirar print (scripts/previa/capturar.cjs): renderiza a tela de verdade com um personagem de teste, sem login.
 * Só existe em desenvolvimento: em produção a rota devolve 404.
 */
export default async function PaginaDePrevia({ params, searchParams }: { params: Promise<{ cena: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { cena } = await params;
  return <Previa cena={cena} opcoes={await searchParams} />;
}
