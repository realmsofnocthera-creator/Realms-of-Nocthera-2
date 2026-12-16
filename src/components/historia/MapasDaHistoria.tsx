'use client';

import React, { useState } from 'react';
import { Lock, Tent, Trees, Castle, Home, Landmark, Mountain, Droplets, FlaskConical, Footprints, Feather } from 'lucide-react';
import type { LocalidadeNaTela, VisaoDaHistoria } from '@/game/historia/visao';
import type { TipoDeLocalidade } from '@/rules/historia/tipos';
import { NOCTHERA_THEME } from '@/theme/theme';

/**
 * Mapas do modo História (arte PROVISÓRIA desenhada por código): o continente de Vhaldoria com as regiões e o mapa
 * de cada região com as localidades. Tocar numa região aberta entra nela; numa trancada, mostra o porquê.
 */

const { colors } = NOCTHERA_THEME;

// Vértices do continente (viewBox 160×110): as regiões dividem as arestas
const P = { A: [30, 8], B: [130, 6], C: [144, 32], D: [110, 44], E: [62, 46], F: [22, 30], G: [56, 72], H: [28, 80], I: [12, 54], J: [152, 62], K: [126, 74], L: [104, 64], M: [116, 100], N: [50, 102] } as const;
const poly = (...v: (keyof typeof P)[]) => v.map((k) => P[k].join(',')).join(' ');

const FORMAS: Record<string, { pontos: string[]; cor: string; rotulo: [number, number] }> = {
  valdren: { pontos: [poly('A', 'B', 'C', 'D', 'E', 'F')], cor: '#5a4a4a', rotulo: [82, 26] },
  nocthera: { pontos: [poly('F', 'E', 'G', 'H', 'I')], cor: '#4a3a6a', rotulo: [36, 56] },
  nythara: { pontos: [poly('D', 'C', 'J', 'K', 'L')], cor: '#2f4a42', rotulo: [130, 54] },
  sul: { pontos: [poly('E', 'D', 'L', 'K', 'M', 'N', 'H', 'G')], cor: '#4a5a32', rotulo: [86, 80] },
  ilhas: { pontos: ['146,84 154,82 156,90 148,92', '136,96 144,94 146,102 138,104', '150,98 156,98 156,104 150,104'], cor: '#3a3a4a', rotulo: [128, 90] },
};

function Aviso({ texto, onFechar }: { texto: string; onFechar: () => void }) {
  return (
    <button type="button" onClick={onFechar} className="caixa-pixel relative block w-full mt-3 px-4 py-3 text-left text-sm" style={{ color: colors.text.secondary }}>
      {texto}
    </button>
  );
}

export function MapaDoContinente({ visao, onRegiao }: { visao: VisaoDaHistoria; onRegiao: (id: string) => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  return (
    <div>
      <div className="relative w-full rounded-sm overflow-hidden" style={{ aspectRatio: '160 / 110', boxShadow: '0 0 0 2px #1A120B, inset 0 0 0 2px #B2A66C' }}>
        <svg viewBox="0 0 160 110" className="absolute inset-0 w-full h-full" shapeRendering="crispEdges" role="img" aria-label="Mapa de Vhaldoria">
          <rect width={160} height={110} fill="#0f1e2a" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={(i * 23) % 150} y={10 + i * 11} width={6} height={1} fill="#1a3040" />)}
          {visao.regioes.map((r) => {
            const f = FORMAS[r.id];
            if (!f) return null;
            return (
              <g key={r.id} role="button" tabIndex={0} aria-label={r.nome} style={{ cursor: 'pointer' }}
                onClick={() => (r.aberta ? onRegiao(r.id) : setAviso(`${r.nome}: ${r.trancada ?? 'trancada'}`))}
                onKeyDown={(e) => e.key === 'Enter' && (r.aberta ? onRegiao(r.id) : setAviso(`${r.nome}: ${r.trancada ?? 'trancada'}`))}>
                {f.pontos.map((p, i) => (
                  <polygon key={i} points={p} fill={r.aberta ? f.cor : '#2a2622'} stroke={r.objetivo ? '#ED8A0C' : '#1a120b'} strokeWidth={r.objetivo ? 1.2 : 0.8} opacity={r.aberta ? 1 : 0.75} />
                ))}
              </g>
            );
          })}
        </svg>
        {visao.regioes.map((r) => {
          const f = FORMAS[r.id];
          if (!f) return null;
          return (
            <button key={r.id} type="button" onClick={() => (r.aberta ? onRegiao(r.id) : setAviso(`${r.nome}: ${r.trancada ?? 'trancada'}`))}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 text-[10px] sm:text-xs font-cinzel font-bold whitespace-nowrap"
              style={{ left: `${(f.rotulo[0] / 160) * 100}%`, top: `${(f.rotulo[1] / 110) * 100}%`, color: r.aberta ? colors.text.primary : colors.text.muted, background: 'rgba(13,13,13,0.55)', textShadow: '0 1px 0 #000' }}>
              {!r.aberta && <Lock size={10} />}
              {r.nome}
              {r.objetivo && <span className="ml-0.5 animate-pulse" style={{ color: colors.accent.primary }}>!</span>}
            </button>
          );
        })}
      </div>
      {aviso && <Aviso texto={aviso} onFechar={() => setAviso(null)} />}
    </div>
  );
}

const ICONE: Record<TipoDeLocalidade, React.ComponentType<{ size?: number }>> = {
  estacao: FlaskConical, acampamento: Tent, floresta: Trees, vila: Home, cidade: Castle, ruina: Mountain, caverna: Mountain, pantano: Droplets, estrada: Footprints,
};

/** O Sul (viewBox 160×100): costa ao sul, terras altas no noroeste, a floresta a oeste, o rio, as planícies e os pântanos. */
function DesenhoDoSul() {
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" shapeRendering="crispEdges" aria-hidden>
      <rect width={160} height={100} fill="#6a6a3e" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={(i * 31) % 150 + 60} y={20 + (i * 17) % 50} width={8} height={1} fill="#7a7a4a" />)}
      <polygon points="0,0 60,0 50,10 30,22 0,26" fill="#5a5048" />
      {[[10, 6], [22, 10], [36, 4], [14, 16]].map(([x, y], i) => <polygon key={i} points={`${x},${y + 8} ${x + 6},${y} ${x + 12},${y + 8}`} fill="#7a6e62" />)}
      <polygon points="0,24 30,20 52,30 56,52 46,66 22,70 0,64" fill="#2f4a2a" />
      {Array.from({ length: 22 }, (_, i) => <rect key={`a${i}`} x={4 + (i * 13) % 46} y={26 + (i * 7) % 38} width={3} height={3} fill="#3c5a34" />)}
      <polygon points="100,28 150,30 152,58 120,62 98,52" fill="#3a5a52" />
      {Array.from({ length: 12 }, (_, i) => <rect key={`p${i}`} x={104 + (i * 11) % 44} y={32 + (i * 5) % 24} width={4} height={1} fill="#5a8a7a" />)}
      <polyline points="24,10 30,24 44,40 52,58 58,74 62,88 64,100" fill="none" stroke="#3a6a8a" strokeWidth={2.2} />
      <polygon points="0,88 30,86 50,92 80,88 110,92 140,86 160,90 160,100 0,100" fill="#1f3a52" />
      <polygon points="0,86 30,84 50,90 80,86 110,90 140,84 160,88 160,90 140,86 110,92 80,88 50,92 30,86 0,88" fill="#c9b98a" />
    </svg>
  );
}

export function MapaDaRegiao({ visao, regiao, onLocal }: { visao: VisaoDaHistoria; regiao: string; onLocal: (id: string) => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const locais = visao.localidades.filter((l) => l.regiao === regiao);
  const tocar = (l: LocalidadeNaTela) => (l.aberta ? onLocal(l.id) : setAviso(`${l.nome}: ${l.trancada ?? 'trancada'}`));
  return (
    <div>
      <div className="relative w-full rounded-sm overflow-hidden" style={{ aspectRatio: '16 / 10', boxShadow: '0 0 0 2px #1A120B, inset 0 0 0 2px #B2A66C' }}>
        {regiao === 'sul' ? <DesenhoDoSul /> : <div className="absolute inset-0" style={{ background: '#2a2622' }} />}
        {locais.map((l) => {
          const Icone = ICONE[l.tipo] ?? Landmark;
          return (
            <button key={l.id} type="button" onClick={() => tocar(l)} aria-label={l.nome} style={{ left: `${l.x}%`, top: `${l.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5">
              <span className={`relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 ${l.objetivo ? 'animate-pulse' : ''}`}
                style={{ background: l.aberta ? '#24170d' : '#1a1a1a', boxShadow: `0 0 0 2px #1A120B, inset 0 0 0 2px ${l.objetivo ? '#ED8A0C' : l.aberta ? '#B2A66C' : '#4a4a4a'}`, color: l.aberta ? colors.text.primary : colors.text.muted }}>
                {l.aberta ? <Icone size={16} /> : <Lock size={14} />}
                {/* só missão secundária ali: a pena; qualquer outra cena: o "!" */}
                {l.novidade && (l.pontos.every((p) => !p.cena || p.cena.missao) ? (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center" style={{ background: '#E2D6B6', color: '#1a120b', boxShadow: '0 0 0 1px #1A120B' }}><Feather size={10} /></span>
                ) : (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] font-bold flex items-center justify-center" style={{ background: '#ED8A0C', color: '#1a120b', boxShadow: '0 0 0 1px #1A120B' }}>!</span>
                ))}
              </span>
              <span className="px-1 max-w-[6.5rem] text-center leading-tight text-[9px] sm:text-[11px] font-cinzel font-bold" style={{ color: l.aberta ? colors.text.primary : colors.text.muted, background: 'rgba(13,13,13,0.7)' }}>{l.nome}</span>
            </button>
          );
        })}
      </div>
      {aviso && <Aviso texto={aviso} onFechar={() => setAviso(null)} />}
    </div>
  );
}
