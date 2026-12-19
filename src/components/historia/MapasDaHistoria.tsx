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
    <button type="button" onClick={onFechar} className="papel relative block w-full mt-3 px-4 py-3 text-left text-sm font-serif">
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

// Tintas do mapa em papel (skill papercraft): sépia em vez de preto, aguadas de cor em vez de chapado.
const TINTA = '#3d2617';
const AGUA = '#7d97a0';
const MATA = '#7b8a52';
const PEDRA = '#9c8565';

/**
 * O Sul em papel, na vertical (T3 da revisão de 19/12/2026): um mapa à mão numa folha de pergaminho, viewBox 100×140
 * (as localidades ficam em % do mesmo quadro). Montanhas ao norte, a floresta de Velária a oeste, o rio que desce da
 * serra pela Bacia de Elaris e pela Ponte de Avelorn até o mar, os charcos a leste e a costa ao sul.
 */
function DesenhoDoSul() {
  // árvores numa grade com deslocamento fixo (determinístico), só dentro da mata
  const arvores: [number, number][] = [];
  for (let gy = 0; gy < 15; gy++) {
    for (let gx = 0; gx < 10; gx++) {
      const h = (gx * 73 + gy * 151) % 97;
      const x = 2 + gx * 4.6 + ((h % 7) - 3) * 0.5 + (gy % 2) * 2.2;
      const y = 32 + gy * 4.6 + ((h % 5) - 2) * 0.6;
      const borda = y < 80 ? 44 : 44 - (y - 80) * 1.4;
      if (x > borda || h % 9 === 0) continue;
      arvores.push([x, y]);
    }
  }
  const montes: [number, number, number][] = [[5, 12, 6], [15, 9, 8], [26, 14, 5], [36, 7, 5], [56, 9, 5], [70, 7, 7], [80, 12, 8], [92, 8, 7], [97, 20, 4]];
  const estrada = { fill: 'none', stroke: TINTA, strokeWidth: 0.45, strokeDasharray: '1.4 1.2', opacity: 0.7, strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 100 140" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <pattern id="hachura-mar" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <line x1="0" y1="0" x2="0" y2="3" stroke={AGUA} strokeWidth="0.5" opacity="0.6" />
        </pattern>
      </defs>
      {/* o mar ao sul, com a linha da costa em tinta */}
      <path d="M0 130 C 14 126, 22 133, 36 129 S 58 132, 70 128 S 90 126, 100 129 L100 140 L0 140 Z" fill="url(#hachura-mar)" />
      <path d="M0 130 C 14 126, 22 133, 36 129 S 58 132, 70 128 S 90 126, 100 129" fill="none" stroke={TINTA} strokeWidth="0.6" strokeLinecap="round" />
      <path d="M0 133 C 14 129, 22 136, 36 132 S 58 135, 70 131 S 90 129, 100 132" fill="none" stroke={TINTA} strokeWidth="0.25" opacity="0.5" />
      {/* os charcos de Namar, a leste: aguada e tufos */}
      <path d="M70 46 C 78 40, 94 42, 99 50 C 100 62, 94 72, 82 72 C 72 72, 66 60, 70 46 Z" fill={AGUA} opacity="0.22" />
      {[[73, 49], [79, 47], [88, 47], [94, 52], [72, 58], [90, 60], [96, 64], [76, 66], [84, 68], [92, 68]].map(([x, y], i) => (
        <path key={`t${i}`} d={`M${x - 1.2} ${y} l0.6 -1.6 M${x} ${y} l0 -2 M${x + 1.2} ${y} l-0.6 -1.6 M${x - 2} ${y + 0.4} h4`} stroke={TINTA} strokeWidth="0.3" opacity="0.55" />
      ))}
      {/* a floresta de Velária, a oeste: aguada verde e árvores em tinta */}
      <path d="M0 30 C 14 27, 32 28, 46 32 C 48 52, 46 72, 44 82 C 38 94, 22 100, 0 102 Z" fill={MATA} opacity="0.28" />
      {arvores.map(([x, y], i) => (
        <g key={`a${i}`} opacity="0.7">
          <circle cx={x} cy={y} r="1.5" fill={MATA} stroke={TINTA} strokeWidth="0.3" />
          <line x1={x} y1={y + 1.5} x2={x} y2={y + 2.5} stroke={TINTA} strokeWidth="0.3" />
        </g>
      ))}
      {/* as montanhas do norte */}
      <path d="M0 0 H100 V24 C 84 28, 66 22, 50 26 C 34 30, 14 24, 0 28 Z" fill={PEDRA} opacity="0.18" />
      {montes.map(([x, y, r], i) => (
        <g key={`m${i}`}>
          <path d={`M${x - r} ${y + r * 0.8} L${x} ${y - r * 0.6} L${x + r} ${y + r * 0.8}`} fill="#e9dcbc" stroke={TINTA} strokeWidth="0.45" strokeLinejoin="round" />
          <path d={`M${x} ${y - r * 0.6} L${x + r * 0.35} ${y + r * 0.8}`} stroke={TINTA} strokeWidth="0.25" opacity="0.6" />
        </g>
      ))}
      {/* o rio Elaris: da serra, pela bacia e pela Ponte de Avelorn, até o mar, passando por Eldervar */}
      <path id="rio" d="M50 4 C 50 16, 46 34, 50 46 C 54 52, 60 56, 63 62 C 65 72, 66 80, 64 90 C 62 100, 66 108, 66 116 C 66 122, 68 126, 70 128" fill="none" stroke={AGUA} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M50 4 C 50 16, 46 34, 50 46 C 54 52, 60 56, 63 62 C 65 72, 66 80, 64 90 C 62 100, 66 108, 66 116 C 66 122, 68 126, 70 128" fill="none" stroke={TINTA} strokeWidth="0.25" opacity="0.6" strokeLinecap="round" />
      <ellipse cx="50" cy="46" rx="4.5" ry="2.4" fill={AGUA} opacity="0.55" stroke={TINTA} strokeWidth="0.25" />
      {/* as estradas, tracejadas, ligando os lugares */}
      <path d="M32 38 C 34 50, 38 62, 40 73" {...estrada} />
      <path d="M40 73 C 42 88, 44 100, 44 112 C 54 110, 64 108, 72 106" {...estrada} />
      <path d="M40 73 C 48 80, 54 86, 58 92" {...estrada} />
      <path d="M58 92 C 60 80, 62 70, 63 62 C 70 58, 76 54, 80 53" {...estrada} />
      <path d="M63 62 C 58 56, 52 50, 50 46 C 48 38, 46 30, 46 25 C 52 22, 58 19, 62 17" {...estrada} />
      <path d="M44 112 C 36 108, 28 105, 24 104 C 18 110, 14 116, 10 120" {...estrada} />
      <path d="M72 106 C 80 112, 86 120, 88 126" {...estrada} />
      {/* a rosa dos ventos */}
      <g transform="translate(90 110)" opacity="0.8">
        <circle r="4.2" fill="none" stroke={TINTA} strokeWidth="0.3" />
        <path d="M0 -6 L1.1 0 L0 6 L-1.1 0 Z" fill={TINTA} />
        <path d="M-6 0 L0 1.1 L6 0 L0 -1.1 Z" fill="#8b2a1f" opacity="0.8" />
        <text y="-7" textAnchor="middle" fontSize="3" fill={TINTA} fontFamily="serif">N</text>
      </g>
    </svg>
  );
}

export function MapaDaRegiao({ visao, regiao, onLocal }: { visao: VisaoDaHistoria; regiao: string; onLocal: (id: string) => void }) {
  const [aviso, setAviso] = useState<string | null>(null);
  const locais = visao.localidades.filter((l) => l.regiao === regiao);
  const tocar = (l: LocalidadeNaTela) => {
    if (!l.aberta) return setAviso(`${l.nome}: ${l.trancada ?? 'trancada'}`);
    onLocal(l.id);
  };
  return (
    <div className="isolate mx-auto w-full" style={{ maxWidth: 'min(100%, calc((100svh - 190px) * 0.714), 520px)' }}>
      {/* a folha do mapa: pergaminho com fibra, cortado à mão, um pouco torto */}
      <div className="papel relative w-full overflow-hidden" style={{ aspectRatio: '100 / 140', transform: 'rotate(-0.3deg)' }}>
        {regiao === 'sul' ? <DesenhoDoSul /> : null}
        {locais.map((l) => {
          const Icone = ICONE[l.tipo] ?? Landmark;
          const soMissao = l.novidade && l.pontos.every((p) => !p.cena || p.cena.missao);
          const estado = !l.aberta ? 'trancada' : l.vazia ? 'nada de novo' : l.objetivo ? 'objetivo' : soMissao ? 'missão' : 'com cena';
          return (
            <button key={l.id} type="button" onClick={() => tocar(l)} aria-label={`${l.nome} (${estado})`} title={l.vazia ? `${l.nome}: nada de novo aqui por enquanto` : l.nome}
              style={{ left: `${Math.min(Math.max(l.x, 12), 88)}%`, top: `${l.y}%`, opacity: l.aberta && l.vazia ? 0.62 : 1 }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5">
              <span className={`papel-disco relative w-9 h-9 sm:w-10 sm:h-10 ${l.objetivo ? 'animate-pulse' : ''}`}
                style={l.aberta ? (l.objetivo ? { boxShadow: '0 0 0 2px #8b2a1f, 1px 2px 0 #b99d70, 2px 3px 2px rgb(20 12 6 / .55)' } : undefined) : { filter: 'grayscale(1)', opacity: 0.75 }}>
                {l.aberta ? <Icone size={16} /> : <Lock size={14} />}
                {/* só missão secundária ali: a pena; qualquer outra cena: o "!" */}
                {l.novidade && (soMissao ? (
                  <span className="papel-etiqueta absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center" style={{ ['--cor-etiqueta' as string]: '#6b5a3a', transform: 'none' }}><Feather size={10} /></span>
                ) : (
                  <span className="papel-etiqueta absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] leading-4 text-center" style={{ transform: 'none' }}>!</span>
                ))}
              </span>
              <span style={{ whiteSpace: 'normal' }} className="papel-rotulo px-1 max-w-[7rem] text-center leading-tight text-[9px] sm:text-[11px]">{l.nome}</span>
              {l.nova && <span className="papel-etiqueta -mt-0.5 px-1.5 text-[8px] sm:text-[9px] uppercase tracking-widest">Novo</span>}
            </button>
          );
        })}
      </div>
      {aviso && <Aviso texto={aviso} onFechar={() => setAviso(null)} />}
      <p className="mt-3 text-center text-[11px] font-serif italic" style={{ color: colors.text.muted }}>
        Lugares novos aparecem no mapa quando a história chega até eles.
      </p>
    </div>
  );
}
