'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { type CampoDeAjuste, NOME_DO_CAMPO } from '@/rules/ajustes';
import { CODIGO_MAXIMO, CODIGO_MINIMO, USOS_MAXIMOS_DO_CODIGO } from '@/rules/codigosDePresente';
import { TEXTO_MAXIMO, TITULO_MAXIMO } from '@/rules/correio';
import { NOCTHERA_THEME } from '@/theme/theme';
import { Cartao, chamar, OURO, VERMELHO } from './comum';

type Token = () => Promise<string>;

/** O que um código pode dar (os mesmos nomes dos ajustes; materiais e títulos vão pela mensagem do Correio). */
const CAMPOS: readonly CampoDeAjuste[] = ['ouro', 'diamantes', 'essenciaDeSoberano', 'seloDesgastado', 'seloEncantado', 'seloEternidade', 'seloOrigem', 'fragmentosDeMemoria', 'pedrasDaRecordacao', 'avancosDeExpedicao'];

interface CodigoListado {
  codigo: string;
  titulo: string;
  usos: number;
  usosMaximos: number;
  expiraEm?: string;
  ativo: boolean;
  vencido: boolean;
}

/** Criar, ver e desligar os códigos de presente (só o Dono). O jogador resgata em Configurações. */
export function CodigosDoMestre({ tokenFresco }: { tokenFresco: Token }) {
  const { colors } = NOCTHERA_THEME;
  const [lista, setLista] = useState<CodigoListado[]>([]);
  const [codigo, setCodigo] = useState('');
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [usos, setUsos] = useState('100');
  const [dias, setDias] = useState('');
  const [valores, setValores] = useState<Partial<Record<CampoDeAjuste, string>>>({});
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const campo = 'rounded-sm border px-2 py-1 text-[12px] w-full';
  const estiloCampo = { backgroundColor: colors.background.primary, borderColor: `${OURO}66`, color: colors.text.primary };

  const carregar = useCallback(async () => {
    const r = await chamar(tokenFresco, '/api/mestre/codigos');
    if (r.ok) setLista((r.dados.codigos as CodigoListado[]) ?? []);
  }, [tokenFresco]);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setOcupado(true);
    setAviso(null);
    const campos = Object.fromEntries(Object.entries(valores).filter(([, v]) => v && v.trim()).map(([k, v]) => [k, Number(v)]));
    const r = await chamar(tokenFresco, '/api/mestre/codigos', {
      method: 'POST',
      body: JSON.stringify({ codigo, titulo, texto, campos, usosMaximos: Number(usos), ...(dias.trim() ? { validadeEmDias: Number(dias) } : {}) }),
    });
    setOcupado(false);
    if (!r.ok) {
      setAviso({ texto: String(r.dados.error ?? 'Não foi possível criar.'), erro: true });
      return;
    }
    setAviso({ texto: 'Código criado. Está no log.', erro: false });
    setCodigo('');
    setTitulo('');
    setTexto('');
    setValores({});
    await carregar();
  }

  async function alternar(c: CodigoListado) {
    setOcupado(true);
    const r = await chamar(tokenFresco, '/api/mestre/codigos', { method: 'PATCH', body: JSON.stringify({ codigo: c.codigo, ativo: !c.ativo }) });
    setOcupado(false);
    if (!r.ok) setAviso({ texto: String(r.dados.error ?? 'Não foi possível alterar.'), erro: true });
    await carregar();
  }

  return (
    <Cartao titulo="Códigos de presente">
      <form className="flex flex-col gap-2" onSubmit={criar}>
        <p className="text-[11px]" style={{ color: colors.text.secondary }}>
          O jogador digita em Configurações e o presente chega pelo Correio. Cada jogador usa uma vez; o código acaba no limite de usos.
        </p>
        <input className={campo} style={estiloCampo} value={codigo} maxLength={CODIGO_MAXIMO} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder={`Código (${CODIGO_MINIMO} a ${CODIGO_MAXIMO}: letras, números, hífen)`} aria-label="Código" autoComplete="off" />
        <input className={campo} style={estiloCampo} value={titulo} maxLength={TITULO_MAXIMO} onChange={(e) => setTitulo(e.target.value)} placeholder="Título da mensagem do Correio" aria-label="Título do código" />
        <textarea className={campo} style={estiloCampo} value={texto} maxLength={TEXTO_MAXIMO} rows={2} onChange={(e) => setTexto(e.target.value)} placeholder="Texto da mensagem" aria-label="Texto do código" />
        <div className="grid grid-cols-2 gap-1.5">
          {CAMPOS.map((c) => (
            <label key={c} className="text-[11px] flex flex-col gap-0.5">
              {NOME_DO_CAMPO[c]}
              <input className={campo} style={estiloCampo} inputMode="numeric" value={valores[c] ?? ''} onChange={(e) => setValores((v) => ({ ...v, [c]: e.target.value.replace(/[^0-9]/g, '') }))} />
            </label>
          ))}
          <label className="text-[11px] flex flex-col gap-0.5">
            Usos (1 a {USOS_MAXIMOS_DO_CODIGO})
            <input className={campo} style={estiloCampo} inputMode="numeric" value={usos} onChange={(e) => setUsos(e.target.value.replace(/[^0-9]/g, ''))} />
          </label>
          <label className="text-[11px] flex flex-col gap-0.5">
            Validade em dias (vazio = não vence)
            <input className={campo} style={estiloCampo} inputMode="numeric" value={dias} onChange={(e) => setDias(e.target.value.replace(/[^0-9]/g, ''))} />
          </label>
        </div>
        {aviso && <p role={aviso.erro ? 'alert' : 'status'} className="text-[12px]" style={{ color: aviso.erro ? VERMELHO : '#7BC47F' }}>{aviso.texto}</p>}
        <div>
          <button type="submit" disabled={ocupado || codigo.trim().length < CODIGO_MINIMO || titulo.trim().length < 3 || texto.trim().length < 3} className="rounded-sm border px-3 py-1 text-[12px] font-bold disabled:opacity-50" style={{ borderColor: OURO, backgroundColor: '#3A2F18', color: '#F5E3B3' }}>
            Criar código
          </button>
        </div>
      </form>
      {lista.length > 0 && (
        <ul className="flex flex-col gap-1 mt-1" aria-label="Códigos criados">
          {lista.map((c) => (
            <li key={c.codigo} className="flex items-center justify-between gap-2 text-[12px] border-t pt-1" style={{ borderColor: `${OURO}33` }}>
              <span>
                <strong className="font-mono">{c.codigo}</strong> · {c.usos}/{c.usosMaximos} usos
                {c.expiraEm && <> · {c.vencido ? 'venceu' : 'vence'} em {new Date(c.expiraEm).toLocaleDateString('pt-BR')}</>}
                {!c.ativo && <span style={{ color: VERMELHO }}> · desligado</span>}
              </span>
              <button type="button" disabled={ocupado} onClick={() => void alternar(c)} className="rounded-sm border px-2 py-0.5 text-[11px] font-bold disabled:opacity-50" style={{ borderColor: `${OURO}99`, color: '#F5E3B3' }}>
                {c.ativo ? 'Desligar' : 'Ligar'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Cartao>
  );
}
