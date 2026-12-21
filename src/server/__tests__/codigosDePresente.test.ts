import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as codigosPost } from '@/app/api/codigos/route';
import { CODIGOS_FIXOS, codigoFixo, normalizarCodigo } from '@/rules/codigosDePresente';
import { presenteDoDocumento, textoDoPresente } from '@/rules/correio';
import { possuidosDaConta } from '@/rules/cosmeticos';
import { createCharacter, getCharacterByUid } from '@/server/characterService';
import { criarCodigo, definirCodigoAtivo, ErroDeCodigo, limparTravaDeCodigos, listarCodigos, resgatarCodigo } from '@/server/codigosDePresente';
import { agirNoCorreio, estadoDoCorreio, limparCacheDoCorreio } from '@/server/correio';
import { ErroMestre, type SessaoMestre } from '@/server/mestre';
import { resetCharacterStore } from '@/test/repositorioMemoria';
import { tokenDeTeste } from '@/test/firebaseAdminMock';
import { limparCacheRevogacao } from '@/server/auth';

const PONTOS = { vigor: 5, sorte: 0, forca: 5, vitalidade: 0, arcano: 0, inteligencia: 0, agilidade: 0 };
const dono: SessaoMestre = { uid: 'dono1', email: 'dono1@test.com', papel: 'dono', origem: 'ambiente' };
const AGORA = new Date('2026-12-16T15:00:00Z');
const novo = (codigo: string, extra: Record<string, unknown> = {}) => ({ codigo, titulo: 'Bem-vindo', texto: 'Um presente para você.', campos: { diamantes: 50 }, usosMaximos: 10, ...extra });
const diamantes = async (uid: string) => (await getCharacterByUid(uid))!.diamantes ?? 0;

describe('Códigos de presente', () => {
  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    limparCacheRevogacao();
    limparCacheDoCorreio();
    limparTravaDeCodigos();
    for (const [uid, nome] of [['a1', 'Aldric'], ['a2', 'Borin']]) await createCharacter(uid, { nome, racaId: 'elfo', classeId: 'cavaleiro', pontos: PONTOS });
  });
  afterEach(() => limparTravaDeCodigos());

  it('normaliza o que o jogador digita', () => {
    expect(normalizarCodigo('  nocthera 2026 ')).toBe('NOCTHERA2026');
    expect(normalizarCodigo('Bênção-1')).toBe('BENCAO-1');
    expect(normalizarCodigo('abc')).toBe('');
    expect(normalizarCodigo('com!símbolo')).toBe('');
    expect(normalizarCodigo(42)).toBe('');
  });

  it('o código entrega o presente pelo Correio, e o jogador resgata lá', async () => {
    await criarCodigo(dono, novo('boas-vindas'), undefined, AGORA);
    const r = await resgatarCodigo('a1', ' Boas-Vindas ', AGORA);
    expect(r.mensagem).toMatch(/Correio/);
    expect(await diamantes('a1')).toBe(0);
    const correio = await estadoDoCorreio('a1', AGORA);
    expect(correio.naoResgatadas).toBe(1);
    await agirNoCorreio('a1', 'resgatarTudo', {}, AGORA);
    expect(await diamantes('a1')).toBe(50);
  });

  it('BetaTesters: o código já existe sem o Mestre cadastrar e dá 100 Diamantes, o título Beta Tester e a skin Carrasco Costurado', async () => {
    expect(codigoFixo('BETATESTERS', AGORA)).not.toBeNull();
    expect(codigoFixo('OUTRO', AGORA)).toBeNull();
    // o presente do código sobrevive à leitura do documento (nada é descartado)
    const f = CODIGOS_FIXOS.find((c) => c.codigo === 'BETATESTERS')!;
    expect(presenteDoDocumento(f.presente)).toEqual({ diamantes: 100, titulos: ['beta-tester'], cosmeticos: ['skin-beta-carrasco'] });
    expect(textoDoPresente(f.presente)).toEqual(['100 Diamantes', 'Título: Beta Tester', 'Cosmético: Carrasco Costurado']);

    await resgatarCodigo('a1', ' beta testers ', AGORA);
    const correio = await estadoDoCorreio('a1', AGORA);
    expect(correio.mensagens[0].titulo).toBe('Recompensa dos Beta Testers');
    await agirNoCorreio('a1', 'resgatarTudo', {}, AGORA);
    const eu = (await getCharacterByUid('a1'))!;
    expect(eu.diamantes).toBe(100);
    expect(eu.titulos).toContain('beta-tester');
    expect(possuidosDaConta(eu)).toContain('skin-beta-carrasco');

    // cada jogador uma vez só, e outro jogador também recebe
    await expect(resgatarCodigo('a1', 'BetaTesters', AGORA)).rejects.toThrow(/já usou/);
    await expect(resgatarCodigo('a2', 'BetaTesters', AGORA)).resolves.toBeTruthy();
    // depois do primeiro resgate o Mestre o vê (com os usos) e pode desligar
    const no = (await listarCodigos(dono, AGORA)).find((c) => c.codigo === 'BETATESTERS')!;
    expect(no.usos).toBe(2);
    await definirCodigoAtivo(dono, 'BETATESTERS', false, undefined, AGORA);
    await expect(resgatarCodigo('a1', 'BETATESTERS', AGORA)).rejects.toThrow(/inválido/);
  });

  it('cada jogador usa o código uma vez só', async () => {
    await criarCodigo(dono, novo('UMAVEZ'), undefined, AGORA);
    await resgatarCodigo('a1', 'umavez', AGORA);
    await expect(resgatarCodigo('a1', 'umavez', AGORA)).rejects.toThrow(/já usou/);
    expect((await estadoDoCorreio('a1', AGORA)).mensagens).toHaveLength(1);
    await expect(resgatarCodigo('a2', 'umavez', AGORA)).resolves.toBeTruthy();
  });

  it('respeita o limite de usos', async () => {
    await criarCodigo(dono, novo('RARO', { usosMaximos: 1 }), undefined, AGORA);
    await resgatarCodigo('a1', 'raro', AGORA);
    await expect(resgatarCodigo('a2', 'raro', AGORA)).rejects.toThrow(/limite de usos/);
  });

  it('em paralelo, o código de 1 uso sai uma vez só', async () => {
    await criarCodigo(dono, novo('CORRIDA', { usosMaximos: 1 }), undefined, AGORA);
    const r = await Promise.allSettled(['a1', 'a2'].map((u) => resgatarCodigo(u, 'corrida', AGORA)));
    expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
  });

  it('código vencido, desativado ou que não existe dão a mesma resposta', async () => {
    await criarCodigo(dono, novo('CURTO', { validadeEmDias: 1 }), undefined, AGORA);
    await criarCodigo(dono, novo('PARADO'), undefined, AGORA);
    await definirCodigoAtivo(dono, 'parado', false, undefined, AGORA);
    const depois = new Date(AGORA.getTime() + 2 * 86_400_000);
    const msgs = new Set<string>();
    for (const c of ['curto', 'parado', 'naoexiste']) {
      try {
        await resgatarCodigo('a1', c, depois);
      } catch (e) {
        msgs.add((e as Error).message);
      }
    }
    expect([...msgs]).toEqual(['Código inválido ou vencido.']);
    // dentro da validade ainda vale
    await expect(resgatarCodigo('a1', 'curto', AGORA)).resolves.toBeTruthy();
  });

  it('muitos erros seguidos travam a conta por um tempo', async () => {
    for (let i = 0; i < 5; i++) await expect(resgatarCodigo('a1', `errado${i}x`, AGORA)).rejects.toBeInstanceOf(ErroDeCodigo);
    await criarCodigo(dono, novo('BOMCODIGO'), undefined, AGORA);
    await expect(resgatarCodigo('a1', 'bomcodigo', AGORA)).rejects.toMatchObject({ status: 429 });
    // passada a janela, volta
    await expect(resgatarCodigo('a1', 'bomcodigo', new Date(AGORA.getTime() + 11 * 60_000))).resolves.toBeTruthy();
  });

  it('o Mestre valida o pedido e não repete código', async () => {
    await criarCodigo(dono, novo('UNICO'), undefined, AGORA);
    await expect(criarCodigo(dono, novo('unico'), undefined, AGORA)).rejects.toMatchObject({ status: 409 });
    await expect(criarCodigo(dono, novo('ab'), undefined, AGORA)).rejects.toBeInstanceOf(ErroMestre);
    await expect(criarCodigo(dono, novo('SEMNADA', { campos: {} }), undefined, AGORA)).rejects.toThrow(/ao menos um item/);
    await expect(criarCodigo(dono, novo('MUITOS', { usosMaximos: 999_999 }), undefined, AGORA)).rejects.toThrow(/usos/);
    await expect(criarCodigo(dono, novo('DIAS', { validadeEmDias: 0 }), undefined, AGORA)).rejects.toThrow(/validade/);
    await expect(criarCodigo({ ...dono, papel: 'moderador' } as SessaoMestre, novo('NEGADO'), undefined, AGORA)).rejects.toBeInstanceOf(ErroMestre);
  });

  it('o painel lista com os usos, sem os uids', async () => {
    await criarCodigo(dono, novo('LISTA'), undefined, AGORA);
    await resgatarCodigo('a1', 'lista', AGORA);
    const [c] = await listarCodigos(dono, AGORA);
    expect(c).toMatchObject({ codigo: 'LISTA', usos: 1, usosMaximos: 10, ativo: true, vencido: false });
    expect(JSON.stringify(c)).not.toContain('a1');
  });

  it('a rota exige login e devolve erro claro', async () => {
    await criarCodigo(dono, novo('ROTA'), undefined, AGORA);
    const req = (uid: string | null, corpo: unknown) =>
      new NextRequest('http://t/api/codigos', {
        method: 'POST',
        headers: { ...(uid ? { authorization: `Bearer ${tokenDeTeste(uid)}` } : {}), 'content-type': 'application/json', 'x-forwarded-for': '10.1.1.1' },
        body: JSON.stringify(corpo),
      });
    expect((await codigosPost(req(null, { codigo: 'ROTA' }))).status).toBe(401);
    expect((await codigosPost(req('a1', { codigo: 'ROTA' }))).status).toBe(200);
    const repetido = await codigosPost(req('a1', { codigo: 'ROTA' }));
    expect(repetido.status).toBe(400);
    expect((await repetido.json()).error).toMatch(/já usou/);
  });
});

describe('Código do conjunto Mítico do Oryndrak', () => {
  it('é de uso único e entrega 5 armaduras e a arma no Correio', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'test';
    resetCharacterStore();
    limparTravaDeCodigos();
    limparCacheDoCorreio();
    for (const [uid, nome] of [['o1', 'Aldric'], ['o2', 'Borin']]) await createCharacter(uid, { nome, racaId: 'elfo', classeId: 'cavaleiro', classe: undefined, pontos: PONTOS } as never);
    const fixo = CODIGOS_FIXOS.find((c) => c.codigo.startsWith('ORYNDRAK-'))!;
    expect(fixo.usosMaximos).toBe(1);
    expect(presenteDoDocumento(fixo.presente)?.armaduras).toHaveLength(5);
    expect(presenteDoDocumento(fixo.presente)?.armas).toHaveLength(1);
    await resgatarCodigo('o1', fixo.codigo, AGORA);
    await agirNoCorreio('o1', 'resgatarTudo', {}, AGORA);
    const c = (await getCharacterByUid('o1'))!;
    expect(c.armaduras).toHaveLength(5);
    expect(c.armas?.some((a) => a.baseId === 'ceu-despedacado' && a.pontos === 150)).toBe(true);
    await expect(resgatarCodigo('o2', fixo.codigo, AGORA)).rejects.toThrow(/limite de usos/);
  });
});
