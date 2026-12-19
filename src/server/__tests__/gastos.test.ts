import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { confirmarPagamento, criarPedido, estornarPedido } from '@/server/compras';
import { repositorio } from '@/server/persistencia';
import { limparCacheDeSistemas } from '@/server/sistemasLeitura';
import { configuracaoPadrao } from '@/rules/sistemas';
import { MENSAGENS_DE_EVENTOS } from '@/server/eventos';
import { comprarNaLojaDeGastos, estadoDosGastos, resgatarFaixaDeGastos } from '@/server/gastos';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const AGORA = new Date('2026-12-20T15:00:00Z');

describe('Evento de Gastos (servidor)', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    process.env.PAGAMENTOS_MODO = 'teste';
    resetCharacterStore();
    const c = configuracaoPadrao();
    c.sistemas.lojaVip = { ativo: true, mensagem: '' };
    await repositorio.gravarConfiguracaoDeSistemas(c);
    limparCacheDeSistemas();
  });
  afterEach(() => {
    delete process.env.PAGAMENTOS_MODO;
  });

  async function setup(uid: string, extra: Record<string, unknown> = {}) {
    await createCharacter(uid, { nome: 'Gs_' + uid, racaId: 'elfo', classeId: 'cavaleiro', pontos: { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 } });
    await updateCharacter(uid, { diamantes: 0, ouro: 0, ...extra });
  }

  it('sem compras: nada de pontos, faixas bloqueadas e a loja cheia de limite', async () => {
    await setup('g0');
    const r = await estadoDosGastos('g0', AGORA);
    expect(r.gastos).toMatchObject({ mes: '2026-12', ganhos: 0, saldo: 0 });
    expect(r.gastos.faixas.every((f) => f.estado === 'bloqueada')).toBe(true);
    expect(r.gastos.terminaEm).toBe('2027-01-01T03:00:00.000Z');
    await expect(resgatarFaixaDeGastos('g0', { reais: 30 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.faixaBloqueada);
    await expect(comprarNaLojaDeGastos('g0', { item: 'po' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.pontosInsuficientes);
  });

  it('a compra paga dá 1 ponto por real; faixa e loja entregam; o estorno desconta os pontos', async () => {
    await setup('g1');
    const pedidoId = (await criarPedido('g1', 'diamantes-5', AGORA)).id; // R$ 59,99 → 59 pontos
    await confirmarPagamento('g1', pedidoId, 'mp_1', AGORA);
    const e = await estadoDosGastos('g1', AGORA);
    expect(e.gastos.ganhos).toBe(59);
    expect(e.gastos.faixas.filter((f) => f.estado === 'pronta').map((f) => f.reais)).toEqual([30]);
    const antes = (await getCharacterByUid('g1'))!.diamantes;
    const f = await resgatarFaixaDeGastos('g1', { reais: 30 }, AGORA);
    expect(f.character.diamantes).toBe((antes ?? 0) + 60);
    expect(f.character.ouro).toBe(20000);
    await expect(resgatarFaixaDeGastos('g1', { reais: 30 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.jaResgatada);
    const l = await comprarNaLojaDeGastos('g1', { item: 'po', quantidade: 2 }, AGORA);
    expect(l.character.inventario?.['po-prismatico']).toBe(20);
    expect(l.gastos.saldo).toBe(59 - 20);
    await expect(comprarNaLojaDeGastos('g1', { item: 'po', quantidade: 11 }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.quantidade);
    await expect(comprarNaLojaDeGastos('g1', { item: 'nada' }, AGORA)).rejects.toThrow(MENSAGENS_DE_EVENTOS.itemDeGastos);
    await estornarPedido('g1', pedidoId, AGORA);
    const depois = await estadoDosGastos('g1', AGORA);
    expect(depois.gastos.ganhos).toBe(0);
    expect(depois.gastos.saldo).toBe(0);
  });

  it('no mês seguinte o evento recomeça do zero', async () => {
    await setup('g2');
    const pedidoId = (await criarPedido('g2', 'diamantes-2', AGORA)).id;
    await confirmarPagamento('g2', pedidoId, 'mp_2', AGORA);
    expect((await estadoDosGastos('g2', AGORA)).gastos.ganhos).toBe(9);
    const janeiro = new Date('2027-01-05T15:00:00Z');
    expect((await estadoDosGastos('g2', janeiro)).gastos).toMatchObject({ mes: '2027-01', ganhos: 0, saldo: 0 });
  });
});
