import { describe, it, expect, vi, afterEach } from 'vitest';
import { NextResponse } from 'next/server';
import { respostaDoLabirinto } from '@/server/rotaDoLabirinto';

afterEach(() => vi.restoreAllMocks());

describe('rota do Labirinto: erros', () => {
  it('erro inesperado vira 500 e fica no log do servidor (BUG-OBS-01)', async () => {
    // antes o 500 saía sem log: o "undefined" do Firestore (BUG-LAB-02) travava o Labirinto e ninguém via no Cloud Logging
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    const r = await respostaDoLabirinto('agir no Labirinto', async () => {
      throw new Error('Cannot use "undefined" as a Firestore value');
    });
    expect(r.status).toBe(500);
    expect(erro).toHaveBeenCalledTimes(1);
    const linha = JSON.parse(String(erro.mock.calls[0][0]));
    expect(linha).toMatchObject({ severity: 'ERROR', evento: 'labirinto.erro_interno', rotulo: 'agir no Labirinto' });
    expect(linha.mensagem).toContain('undefined');
  });

  it('erro de regra (400) e sucesso não vão para o log de erro', async () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await respostaDoLabirinto('x', async () => { throw new Error('Ouro insuficiente.'); })).status).toBe(400);
    expect((await respostaDoLabirinto('x', async () => NextResponse.json({ ok: true }))).status).toBe(200);
    expect(erro).not.toHaveBeenCalled();
  });
});
