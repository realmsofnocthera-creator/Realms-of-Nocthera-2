import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { GET as amigosGet, POST as amigosPost } from '@/app/api/amigos/route';
import { amigosDoDocumento, LIMITE_DE_AMIGOS, PEDIDOS_ENVIADOS_MAXIMOS, VALIDADE_DO_PEDIDO_MS } from '@/rules/amigos';
import { createCharacter, getCharacterByUid, updateCharacter } from '@/server/characterService';
import { agirNosAmigos, ErroDeAmigos, estadoDosAmigos, resumoDosAmigos } from '@/server/amigos';
import { repositorio } from '@/server/persistencia';
import { excluirMinhaConta } from '@/server/contaPropria';
import { limparCacheRevogacao } from '@/server/auth';
import { tokenDeTeste } from '@/test/firebaseAdminMock';
import { resetCharacterStore } from '@/test/repositorioMemoria';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const AGORA = new Date('2026-12-19T15:00:00Z');
const criar = (uid: string, nome: string) => createCharacter(uid, { nome, racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
const pedir = (uid: string, nome: string, agora = AGORA) => agirNosAmigos(uid, 'pedir', { nome }, agora);

describe('Amigos', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    limparCacheRevogacao();
    await criar('a1', 'Aldric');
    await criar('a2', 'Borin');
    await criar('a3', 'Cyra');
  });

  it('o pedido espera a resposta, e aceitar faz a amizade dos dois lados', async () => {
    await pedir('a1', 'Borin');
    expect((await estadoDosAmigos('a1', AGORA)).enviados.map((p) => p.nome)).toEqual(['Borin']);
    expect((await estadoDosAmigos('a2', AGORA)).recebidos.map((p) => p.nome)).toEqual(['Aldric']);
    expect(await resumoDosAmigos('a2', AGORA)).toEqual({ amigos: 0, pedidosRecebidos: 1 });
    await agirNosAmigos('a2', 'aceitar', { nome: 'aldric' }, AGORA);
    expect((await estadoDosAmigos('a1', AGORA)).amigos.map((p) => p.nome)).toEqual(['Borin']);
    expect((await estadoDosAmigos('a2', AGORA)).amigos.map((p) => p.nome)).toEqual(['Aldric']);
    expect((await estadoDosAmigos('a2', AGORA)).recebidos).toEqual([]);
  });

  it('pedidos cruzados viram amizade na hora', async () => {
    await pedir('a1', 'Borin');
    await pedir('a2', 'Aldric');
    expect(await resumoDosAmigos('a1', AGORA)).toEqual({ amigos: 1, pedidosRecebidos: 0 });
    expect((await estadoDosAmigos('a1', AGORA)).enviados).toEqual([]);
  });

  it('recusar, cancelar e remover limpam os dois lados', async () => {
    await pedir('a1', 'Borin');
    await agirNosAmigos('a2', 'recusar', { nome: 'Aldric' }, AGORA);
    expect((await estadoDosAmigos('a1', AGORA)).enviados).toEqual([]);
    await pedir('a1', 'Borin');
    await agirNosAmigos('a1', 'cancelar', { nome: 'Borin' }, AGORA);
    expect((await estadoDosAmigos('a2', AGORA)).recebidos).toEqual([]);
    await pedir('a1', 'Borin');
    await agirNosAmigos('a2', 'aceitar', { nome: 'Aldric' }, AGORA);
    await agirNosAmigos('a1', 'remover', { nome: 'Borin' }, AGORA);
    expect((await estadoDosAmigos('a2', AGORA)).amigos).toEqual([]);
    await expect(agirNosAmigos('a1', 'remover', { nome: 'Borin' }, AGORA)).rejects.toThrow(/não está na sua lista/);
  });

  it('recusa os casos inválidos', async () => {
    await expect(pedir('a1', 'Aldric')).rejects.toThrow(/si mesmo/);
    await expect(pedir('a1', 'Fantasma')).rejects.toThrow(/Nenhum personagem/);
    await expect(agirNosAmigos('a1', 'voar', { nome: 'Borin' })).rejects.toBeInstanceOf(ErroDeAmigos);
    await pedir('a1', 'Borin');
    await expect(pedir('a1', 'Borin')).rejects.toThrow(/já mandou/);
    await expect(agirNosAmigos('a1', 'aceitar', { nome: 'Cyra' }, AGORA)).rejects.toThrow(/não vale mais/);
  });

  it('quem não quer pedidos não recebe, mas os pedidos cruzados e os amigos continuam', async () => {
    await agirNosAmigos('a2', 'receberPedidos', { ativo: false }, AGORA);
    await expect(pedir('a1', 'Borin')).rejects.toThrow(/não está recebendo/);
    expect((await estadoDosAmigos('a2', AGORA)).receboPedidos).toBe(false);
    await agirNosAmigos('a2', 'receberPedidos', { ativo: true }, AGORA);
    await pedir('a1', 'Borin');
  });

  it('o limite de 50 vale dos dois lados', async () => {
    const cheios = Array.from({ length: LIMITE_DE_AMIGOS }, (_, i) => ({ uid: `x${i}`, desde: AGORA.toISOString() }));
    await repositorio.executarTransacao('t', async (ctx) => {
      ctx.gravarAmigos('a1', { ...(await ctx.lerAmigos('a1')), amigos: cheios });
    });
    await expect(pedir('a1', 'Borin')).rejects.toThrow(/lista está cheia/);
    await expect(pedir('a2', 'Aldric')).rejects.toThrow(/lista de Aldric está cheia/);
    // o pedido que já estava esperando também não passa se a lista encheu depois
    await repositorio.executarTransacao('t2', async (ctx) => {
      ctx.gravarAmigos('a1', { amigos: [], semPedidos: false, enviados: [], recebidos: [] });
    });
    await pedir('a2', 'Aldric');
    await repositorio.executarTransacao('t3', async (ctx) => {
      ctx.gravarAmigos('a1', { ...(await ctx.lerAmigos('a1')), amigos: cheios });
    });
    await expect(agirNosAmigos('a1', 'aceitar', { nome: 'Borin' }, AGORA)).rejects.toThrow(/cheia/);
  });

  it('limita os pedidos enviados', async () => {
    const enviados = Array.from({ length: PEDIDOS_ENVIADOS_MAXIMOS }, (_, i) => ({ uid: `x${i}`, em: AGORA.toISOString() }));
    await repositorio.executarTransacao('t', async (ctx) => {
      ctx.gravarAmigos('a1', { ...(await ctx.lerAmigos('a1')), enviados });
    });
    await expect(pedir('a1', 'Borin')).rejects.toThrow(/pedidos demais/);
  });

  it('o pedido sem resposta vence em 30 dias', async () => {
    await pedir('a1', 'Borin');
    const depois = new Date(AGORA.getTime() + VALIDADE_DO_PEDIDO_MS + 1000);
    expect((await estadoDosAmigos('a2', depois)).recebidos).toEqual([]);
    await expect(agirNosAmigos('a2', 'aceitar', { nome: 'Aldric' }, depois)).rejects.toThrow(/não vale mais/);
  });

  it('quem excluiu a conta some da lista, e a lista da conta excluída vai embora', async () => {
    await pedir('a1', 'Borin');
    await agirNosAmigos('a2', 'aceitar', { nome: 'Aldric' }, AGORA);
    await excluirMinhaConta('a2', 'Borin');
    expect((await estadoDosAmigos('a1', AGORA)).amigos).toEqual([]);
    expect((await repositorio.lerAmigos('a1')).amigos).toEqual([]);
    expect((await repositorio.lerAmigos('a2')).amigos).toEqual([]);
  });

  it('diz quem dá para chamar para a guilda e para o Teste de Equipe', async () => {
    await pedir('a1', 'Borin');
    await agirNosAmigos('a2', 'aceitar', { nome: 'Aldric' }, AGORA);
    let e = await estadoDosAmigos('a1', AGORA);
    expect(e.eu).toEqual({ temGuilda: false, temParty: false });
    expect(e.amigos[0].podeChamarParaGuilda).toBe(false);
    expect(e.amigos[0].podeChamarParaParty).toBe(false);
    await updateCharacter('a1', { guildaId: 'g1', guildaNome: 'Lobos', partyId: 'p1' });
    await updateCharacter('a2', { nivel: 30 });
    e = await estadoDosAmigos('a1', AGORA);
    expect(e.amigos[0].podeChamarParaGuilda).toBe(true);
    expect(e.amigos[0].podeChamarParaParty).toBe(true);
    await updateCharacter('a2', { guildaId: 'g1', guildaNome: 'Lobos', partyId: 'p1' });
    e = await estadoDosAmigos('a1', AGORA);
    expect(e.amigos[0]).toMatchObject({ naMinhaGuilda: true, naMinhaParty: true, podeChamarParaGuilda: false, podeChamarParaParty: false, guilda: 'Lobos' });
    expect(JSON.stringify(e)).not.toContain('"uid"');
  });

  it('o documento quebrado vira lista vazia e não repete pessoas', () => {
    expect(amigosDoDocumento(null)).toEqual({ amigos: [], recebidos: [], enviados: [], semPedidos: false });
    const d = amigosDoDocumento({ amigos: [{ uid: 'u', desde: 'x' }, { uid: 'u' }, 7], recebidos: [{ uid: 'u', em: AGORA.toISOString() }], semPedidos: true });
    expect(d.amigos).toHaveLength(1);
    expect(d.recebidos).toEqual([]);
    expect(d.semPedidos).toBe(true);
  });

  it('a rota exige login e devolve o estado', async () => {
    const semLogin = await amigosGet(new NextRequest('http://localhost/api/amigos'));
    expect(semLogin.status).toBe(401);
    const token = await tokenDeTeste('a1');
    const req = (corpo: unknown) =>
      new NextRequest('http://localhost/api/amigos', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    const r = await amigosPost(req({ acao: 'pedir', nome: 'Borin' }));
    expect(r.status).toBe(200);
    expect((await r.json()).estado.enviados[0].nome).toBe('Borin');
    expect((await amigosPost(req({ acao: 'pedir', nome: 'Ninguém' }))).status).toBe(404);
    expect((await getCharacterByUid('a1'))!.nome).toBe('Aldric');
  });
});
