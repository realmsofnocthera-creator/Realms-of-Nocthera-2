// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { arvoreDaTela } from '@/lib/arvoreTela';
import { caminhosDaClasse } from '@/rules/arvoreDosCaminhos';
import { glifoDoEfeito } from '@/assets/arvoreUi';

const base = { classeId: 'cavaleiro', nivel: 40, arvore: { nos: [] as string[], escolhas: {} }, inventario: {} as Record<string, number> };

describe('Árvore na tela', () => {
  it('antes do nível 31 e em classe sem Árvore não há Caminhos', () => {
    expect(arvoreDaTela({ ...base, nivel: 30 })).toMatchObject({ disponivel: false, motivo: 'nivelBaixo', caminhos: [] });
    expect(arvoreDaTela({ ...base, classeId: 'inexistente' })).toMatchObject({ disponivel: false, motivo: 'classeSemArvore' });
  });

  it('as 6 classes têm 3 Caminhos de 27 nós; a linha 1 abre sem pontos gastos', () => {
    for (const classeId of ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai']) {
      const t = arvoreDaTela({ ...base, classeId });
      expect(t.disponivel).toBe(true);
      expect(t.caminhos).toHaveLength(3);
      for (const c of t.caminhos) {
        expect(c.nos).toHaveLength(27);
        expect(c.linhas[0].faltam).toBe(0);
        expect(c.linhas[8].faltam).toBe(24);
      }
    }
  });

  it('o estado do nó segue linha, pontos e itens', () => {
    const c0 = caminhosDaClasse('cavaleiro')[0];
    const linha1 = c0.nos.find((n) => n.linha === 1)!;
    const linha2 = c0.nos.find((n) => n.linha === 2)!;
    const sem = arvoreDaTela(base).caminhos[0];
    expect(sem.nos.find((n) => n.no.id === linha1.id)!.estado).toBe('semItens');
    expect(sem.nos.find((n) => n.no.id === linha2.id)!.estado).toBe('linhaFechada');
    expect(sem.nos.find((n) => n.no.id === linha2.id)!.faltamParaALinha).toBe(3);
    const rico = arvoreDaTela({ ...base, inventario: { [linha1.moeda === 'fragmento' ? 'fragmento-de-raizes' : 'x']: 99 } }).caminhos[0];
    expect(rico.nos.find((n) => n.no.id === linha1.id)!.estado).toBe('disponivel');
    const aberto = arvoreDaTela({ ...base, arvore: { nos: [linha1.id], escolhas: {} } }).caminhos[0];
    expect(aberto.nos.find((n) => n.no.id === linha1.id)!.estado).toBe('aberto');
    expect(aberto.gastos).toBe(1);
  });

  it('sem pontos sobrando o nó fica semPontos', () => {
    const c0 = caminhosDaClasse('cavaleiro')[0];
    const gastos = c0.nos.slice(0, 20).map((n) => n.id);
    const t = arvoreDaTela({ ...base, nivel: 31, arvore: { nos: gastos.slice(0, 2), escolhas: {} }, inventario: { 'fragmento-de-raizes': 999 } });
    expect(t.pontosLivres).toBe(0);
    expect(t.caminhos[0].nos.find((n) => n.no.linha === 1 && !gastos.slice(0, 2).includes(n.no.id))!.estado).toBe('semPontos');
  });

  it('todo nó tem texto e glifo; a Escolha aberta mostra a opção escolhida', () => {
    for (const classeId of ['barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai'])
      for (const c of arvoreDaTela({ ...base, classeId }).caminhos)
        for (const n of c.nos) {
          expect(n.textos.length).toBe(n.no.efeitos.length);
          n.textos.forEach((t) => expect(t.length).toBeGreaterThan(3));
          expect(n.glifos.length).toBe(n.no.efeitos.length);
        }
    const escolha = caminhosDaClasse('cavaleiro').flatMap((c) => c.nos).find((n) => n.tipo === 'escolha')!;
    const t = arvoreDaTela({ ...base, arvore: { nos: [escolha.id], escolhas: { [escolha.id]: 1 } } });
    const n = t.caminhos.flatMap((c) => c.nos).find((x) => x.no.id === escolha.id)!;
    expect(n.opcaoEscolhida).toBe(1);
    expect(n.glifo).toBe(glifoDoEfeito(escolha.efeitos[1]));
  });
});
