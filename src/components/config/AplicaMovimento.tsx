'use client';

import { useEffect } from 'react';
import { aplicarMovimentoNoDocumento } from '@/lib/movimento';

/** Liga, ao abrir o jogo, a escolha "Reduzir movimento" que o jogador fez neste aparelho. */
export function AplicaMovimento() {
  useEffect(() => aplicarMovimentoNoDocumento(), []);
  return null;
}
