'use client';

import React, { useMemo, useState } from 'react';
import { ICONE_DA_RUNA, iconeDoEfeito, molduraDaRuna } from '@/assets/runasUi';
import { Abas, BotaoDoKit, PainelDaForja, TEXTO_PIXEL } from '@/components/forja/KitDaForja';
import { PopupDoKit } from '@/components/forja/PopupDoKit';
import { runasDaTela, type RunaNaTela } from '@/lib/runasTela';
import { ESPACOS_DA_RUNA, NOME_DO_ESPACO, type EspacoDaRuna, type RaridadeDaRuna } from '@/rules/runas';
import { TEXTOS_DAS_RUNAS as T } from '@/rules/textosDasRunas';
import type { CharacterDocument } from '@/server/characterService';

interface RunasPanelProps {
  character: CharacterDocument;
  idToken: string | null;
  onCharacterChange: (c: CharacterDocument) => void;
  className?: string;
  /** Só para a prévia: a aba e a runa que já abrem na tela. */
  abaInicial?: EspacoDaRuna;
  runaInicial?: string;
}

const pixel: React.CSSProperties = { imageRendering: 'pixelated' };

async function chamarRunas(rota: string, corpo: unknown, token: string | null): Promise<{ character: CharacterDocument }> {
  if (!token) throw new Error(T.sessaoExpirada);
  const res = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(corpo) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || T.falha);
  return data as { character: CharacterDocument };
}

/** A pedra de runa com a moldura da raridade por cima e, no canto, o ícone do efeito (a arte da pedra é a mesma para todas). */
function PedraDaRuna({ espaco, raridade, efeitoId, tamanho, apagada }: { espaco: EspacoDaRuna; raridade?: RaridadeDaRuna; efeitoId?: string; tamanho: number; apagada?: boolean }) {
  return (
    <span className="relative block shrink-0" style={{ width: `${tamanho}cqw`, height: `${tamanho}cqw`, opacity: apagada ? 0.35 : 1 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICONE_DA_RUNA[espaco]} alt="" aria-hidden="true" draggable={false} className="absolute inset-[6%] w-[88%] h-[88%]" style={pixel} />
      {raridade ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={molduraDaRuna(raridade)} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full" style={pixel} />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 rounded-[1cqw]" style={{ boxShadow: '0 0 0 0.35cqw #2F3A55' }} />
      )}
      {efeitoId && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={iconeDoEfeito(efeitoId)} alt="" aria-hidden="true" draggable={false} className="absolute -right-[8%] -bottom-[8%] w-[42%] h-[42%]" style={pixel} />
      )}
    </span>
  );
}

export function RunasPanel({ character, idToken, onCharacterChange, className = '', abaInicial = 'basico', runaInicial }: RunasPanelProps) {
  const tela = useMemo(() => runasDaTela(character), [character]);
  const [aba, setAba] = useState<EspacoDaRuna>(abaInicial);
  const [aberta, setAberta] = useState<string | null>(runaInicial ?? null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  if (!tela.aberto) {
    return (
      <div className={className}>
        <PainelDaForja as="div">
          <p role="status" className={`${TEXTO_PIXEL} text-[2.8cqw] leading-snug text-[#9CC4E0] text-center py-[4cqw]`}>{T.nivelBaixo}</p>
        </PainelDaForja>
      </div>
    );
  }

  const daAba = tela.runas.filter((r) => r.runa.espaco === aba);
  const selecionada = tela.runas.find((r) => r.chave === aberta) ?? null;

  const agir = async (rota: string, corpo: unknown, mensagem: string) => {
    setOcupado(true);
    setErro(null);
    try {
      const r = await chamarRunas(rota, corpo, idToken);
      onCharacterChange(r.character);
      setAviso(mensagem);
      setAberta(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : T.falha);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className={`flex flex-col gap-[2cqw] ${className}`}>
      <PainelDaForja as="section" aria-label={T.equipadas}>
        <h2 className={`${TEXTO_PIXEL} text-[2.6cqw] font-bold text-[#6FE3EE] mb-[1.4cqw]`}>{T.equipadas}</h2>
        <ul className="grid grid-cols-3 gap-[1.6cqw]">
          {tela.slots.map((s) => (
            <li key={s.espaco}>
              <button
                type="button"
                onClick={() => (s.equipada ? setAberta(s.equipada.chave) : setAba(s.espaco))}
                aria-label={`${s.nomeDoEspaco}: ${s.equipada ? s.equipada.runa.nome : T.vazio}`}
                className="w-full flex flex-col items-center gap-[0.8cqw] cursor-pointer text-center"
              >
                <PedraDaRuna espaco={s.espaco} raridade={s.equipada?.raridade} efeitoId={s.equipada?.runa.efeitoId} tamanho={17} apagada={!s.equipada} />
                <span className={`${TEXTO_PIXEL} text-[1.8cqw] leading-tight text-[#8FB3D1]`}>{s.nomeDoEspaco}</span>
                <span className={`${TEXTO_PIXEL} text-[2cqw] leading-tight font-bold`} style={{ color: s.equipada?.cor ?? '#5E6A82' }}>{s.equipada ? s.equipada.runa.nome : T.vazio}</span>
                {s.equipada && <span className={`${TEXTO_PIXEL} text-[1.7cqw] leading-tight text-[#C7D8E8]`}>{s.equipada.nomeDaRaridade}</span>}
              </button>
            </li>
          ))}
        </ul>
      </PainelDaForja>

      <Abas<EspacoDaRuna>
        rotulo={T.suasRunas}
        ativa={aba}
        aoMudar={setAba}
        abas={ESPACOS_DA_RUNA.map((e) => ({ id: e, nome: e === 'basico' ? 'Ataque' : e === 'especial' ? 'Especial' : 'Ultimate', rotuloAcessivel: NOME_DO_ESPACO[e], contagem: tela.runas.filter((r) => r.runa.espaco === e).length }))}
      />

      <PainelDaForja as="section" aria-label={`${T.suasRunas}: ${NOME_DO_ESPACO[aba]}`}>
        <p className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#9CC4E0] mb-[1.2cqw]`}>{tela.slots.find((s) => s.espaco === aba)?.habilidade}</p>
        {daAba.length === 0 ? (
          <p className={`${TEXTO_PIXEL} text-[2.3cqw] leading-snug text-[#8FB3D1] text-center py-[3cqw]`}>{T.semRunas}</p>
        ) : (
          <ul className="flex flex-col gap-[1.2cqw]">
            {daAba.map((r) => (
              <li key={r.chave}>
                <button type="button" onClick={() => setAberta(r.chave)} className="w-full flex items-center gap-[2cqw] text-left cursor-pointer p-[0.8cqw] rounded-[1cqw] hover:bg-[#12203A]" aria-label={`${r.runa.nome}, ${r.nomeDaRaridade}${r.equipada ? `, ${T.equipada}` : ''}`}>
                  <PedraDaRuna espaco={r.runa.espaco} raridade={r.raridade} efeitoId={r.runa.efeitoId} tamanho={11} apagada={!r.equipavel} />
                  <span className="min-w-0 flex-1">
                    <span className={`${TEXTO_PIXEL} block text-[2.4cqw] leading-tight font-bold truncate`} style={{ color: r.cor }}>{r.runa.nome}<span className="text-[1.8cqw] text-[#8FB3D1] font-normal"> · {r.nomeDaRaridade} · {r.donoNome}{r.copias > 1 ? ` · ×${r.copias}` : ''}</span></span>
                    <span className={`${TEXTO_PIXEL} block text-[1.9cqw] leading-snug text-[#C7D8E8]`}>{r.texto.efeito}</span>
                  </span>
                  {r.equipada && <span className={`${TEXTO_PIXEL} shrink-0 text-[1.8cqw] font-bold text-[#6FE3EE]`}>{T.equipada}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </PainelDaForja>

      <p role="status" className={`${TEXTO_PIXEL} text-[2cqw] leading-snug ${erro && !selecionada ? 'text-[#FF9A8A]' : 'text-[#9BE3A0]'}`}>{!selecionada && (erro ?? aviso)}</p>
      <p className={`${TEXTO_PIXEL} text-[1.8cqw] leading-snug text-[#6FA0C0]`}>{T.dica} {T.semGancho}</p>

      {selecionada && (
        <PopupDoKit titulo={selecionada.runa.nome} aoFechar={() => { setAberta(null); setErro(null); }}>
          <DetalheDaRuna r={selecionada} ocupado={ocupado} erro={erro} aoEquipar={() => void agir('/api/runas/equipar', { runaId: selecionada.runa.id, raridade: selecionada.raridade }, T.equipou(selecionada.runa.nome))} aoTirar={() => void agir('/api/runas/desequipar', { espaco: selecionada.runa.espaco }, T.tirou(selecionada.runa.nome))} aoFechar={() => { setAberta(null); setErro(null); }} />
        </PopupDoKit>
      )}
    </div>
  );
}

function DetalheDaRuna({ r, ocupado, erro, aoEquipar, aoTirar, aoFechar }: { r: RunaNaTela; ocupado: boolean; erro: string | null; aoEquipar: () => void; aoTirar: () => void; aoFechar: () => void }) {
  return (
    <div className="flex flex-col gap-[1.6cqw]">
      <div className="flex items-center gap-[2.4cqw]">
        <PedraDaRuna espaco={r.runa.espaco} raridade={r.raridade} efeitoId={r.runa.efeitoId} tamanho={16} />
        <div className="min-w-0">
          <h3 className="font-cinzel font-extrabold text-[3.2cqw] leading-tight" style={{ color: r.cor }}>{r.runa.nome}</h3>
          <p className={`${TEXTO_PIXEL} text-[2cqw] text-[#9CC4E0] leading-snug`}>{r.nomeDaRaridade} · {NOME_DO_ESPACO[r.runa.espaco]}: {r.runa.habilidade}{r.copias > 1 ? ` · você tem ${r.copias} cópias` : ''}</p>
          <p className={`${TEXTO_PIXEL} text-[1.9cqw] text-[#8FB3D1] leading-snug`}>{r.donoNome}</p>
        </div>
      </div>
      <p className={`${TEXTO_PIXEL} text-[2.5cqw] leading-snug text-[#F5F3E0]`}>{r.texto.efeito}</p>
      {r.texto.custo && <p className={`${TEXTO_PIXEL} text-[2.1cqw] leading-snug text-[#FF9A8A]`}>{T.custo}: {r.texto.custo}</p>}
      <div>
        <p className={`${TEXTO_PIXEL} text-[2cqw] font-bold text-[#6FE3EE] mb-[0.6cqw]`}>{T.raridades}</p>
        <ul className="flex flex-col gap-[0.4cqw]">
          {r.tabela.map((t) => (
            <li key={t.raridade} className={`${TEXTO_PIXEL} text-[1.8cqw] leading-snug flex gap-[1.4cqw] px-[1cqw] rounded-[0.6cqw] ${t.atual ? 'bg-[#12203A]' : ''}`} style={{ color: t.atual ? '#FFFFFF' : '#8FB3D1' }}>
              <span className="w-[16cqw] shrink-0 font-bold" style={{ color: t.cor }}>{t.nome}{t.atual ? ' ◂' : ''}</span>
              <span className="min-w-0">{t.efeito}</span>
            </li>
          ))}
        </ul>
      </div>
      {!r.equipavel && <p className={`${TEXTO_PIXEL} text-[2cqw] leading-snug text-[#FFC76B]`}>{T.outroDono(r.donoNome)}</p>}
      {erro && <p role="alert" className={`${TEXTO_PIXEL} text-[2cqw] leading-snug text-[#FF9A8A]`}>{erro}</p>}
      <div className="flex gap-[2cqw] justify-center">
        <BotaoDoKit onClick={aoFechar} disabled={ocupado}>{T.fechar}</BotaoDoKit>
        {r.equipada ? <BotaoDoKit onClick={aoTirar} disabled={ocupado}>{T.tirar}</BotaoDoKit> : <BotaoDoKit onClick={aoEquipar} disabled={ocupado || !r.equipavel}>{T.equipar}</BotaoDoKit>}
      </div>
    </div>
  );
}
