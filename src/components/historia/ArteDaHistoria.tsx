'use client';
import { EXPRESSOES, type Expressao } from '@/rules/historia/tipos';

import React from 'react';

/**
 * Arte PROVISÓRIA do modo História, desenhada por código numa grade pequena (160×90) com bordas duras, para ler como
 * pixel art. Fica até chegar a arte final (ilustrações das localidades, das cenas, os retratos e os mapas):
 * a lista do que falta está em `docs/MODO_HISTORIA.md`.
 */

type Px = { x: number; y: number; w: number; h: number; c: string };
const R = ({ x, y, w, h, c }: Px) => <rect x={x} y={y} width={w} height={h} fill={c} />;

function Ceu({ de, para, chao, nivel = 60 }: { de: string; para: string; chao: string; nivel?: number }) {
  const faixas = 6;
  return (
    <>
      {Array.from({ length: faixas }, (_, i) => (
        <rect key={i} x={0} y={(i * nivel) / faixas} width={160} height={nivel / faixas + 1} fill={misturar(de, para, i / (faixas - 1))} />
      ))}
      <rect x={0} y={nivel} width={160} height={90 - nivel} fill={chao} />
    </>
  );
}

function misturar(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

function Arvore({ x, base, alt, cor, tronco = '#1a120b' }: { x: number; base: number; alt: number; cor: string; tronco?: string }) {
  const larg = Math.round(alt * 0.55);
  return (
    <>
      <rect x={x - 1} y={base - 4} width={2} height={4} fill={tronco} />
      <polygon points={`${x},${base - alt} ${x - larg / 2},${base - 4} ${x + larg / 2},${base - 4}`} fill={cor} />
    </>
  );
}

function Floresta({ base, cores, semente = 1 }: { base: number; cores: string[]; semente?: number }) {
  return (
    <>
      {cores.map((cor, camada) =>
        Array.from({ length: 12 }, (_, i) => {
          const x = ((i * 37 + camada * 19 + semente * 11) % 172) - 6;
          const alt = 18 + ((i * 13 + camada * 7) % 14) + camada * 6;
          return <Arvore key={`${camada}-${i}`} x={x} base={base + camada * 6} alt={alt} cor={cor} />;
        }),
      )}
    </>
  );
}

function Brilho({ x, y, r, cor, forca = 0.5 }: { x: number; y: number; r: number; cor: string; forca?: number }) {
  return (
    <>
      {[1, 0.66, 0.33].map((k, i) => (
        <rect key={i} x={x - r * k} y={y - r * k * 0.7} width={r * 2 * k} height={r * 1.4 * k} fill={cor} opacity={forca * (0.25 + i * 0.25)} />
      ))}
    </>
  );
}

function Fogueira({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Brilho x={x} y={y - 3} r={22} cor="#ED8A0C" forca={0.35} />
      <R x={x - 6} y={y} w={12} h={2} c="#3a2412" />
      <R x={x - 3} y={y - 5} w={6} h={5} c="#c2410c" />
      <R x={x - 2} y={y - 8} w={4} h={4} c="#ED8A0C" />
      <R x={x - 1} y={y - 10} w={2} h={3} c="#fcd34d" />
    </>
  );
}

function Parede({ cor, escura, nivel = 64 }: { cor: string; escura: string; nivel?: number }) {
  return (
    <>
      <R x={0} y={0} w={160} h={nivel} c={cor} />
      {Array.from({ length: 16 }, (_, i) => <R key={i} x={i * 10} y={0} w={1} h={nivel} c={escura} />)}
      <R x={0} y={nivel} w={160} h={90 - nivel} c={escura} />
      {Array.from({ length: 6 }, (_, i) => <R key={`t${i}`} x={0} y={nivel + 4 + i * 5} w={160} h={1} c={misturar(escura, '#000000', 0.3)} />)}
    </>
  );
}

const CENAS: Record<string, () => React.ReactElement> = {
  prologo: () => (
    <>
      <Ceu de="#05070d" para="#1a2433" chao="#0c120f" nivel={62} />
      <R x={118} y={10} w={10} h={10} c="#e8e2c8" />
      <R x={120} y={12} w={3} h={3} c="#c9c2a4" />
      <Brilho x={123} y={15} r={16} cor="#e8e2c8" forca={0.15} />
      <Floresta base={66} cores={['#0f1a1a', '#0a1210', '#060a08']} semente={3} />
    </>
  ),
  floresta: () => (
    <>
      <Ceu de="#1b2a2a" para="#3c4a3a" chao="#1d2a1a" nivel={58} />
      <Floresta base={62} cores={['#2a3d2c', '#1f2f22', '#142018']} semente={5} />
      <R x={0} y={70} w={160} h={20} c="#18231a" />
      <R x={70} y={70} w={40} h={20} c="#2a2418" />
    </>
  ),
  acampamento: () => (
    <>
      <Ceu de="#070b16" para="#1d2238" chao="#1a1a12" nivel={50} />
      {[12, 40, 77, 101, 140].map((x, i) => <R key={i} x={x} y={6 + (i % 3) * 5} w={1} h={1} c="#d5c7a4" />)}
      <Floresta base={52} cores={['#10181c', '#0b1114']} semente={2} />
      <polygon points="58,58 46,72 70,72" fill="#4a3a28" />
      <polygon points="58,58 58,72 70,72" fill="#3a2c1e" />
      <polygon points="104,56 94,70 114,70" fill="#3d3a2a" />
      <R x={28} y={42} w={22} h={8} c="#5a3d22" />
      <R x={28} y={40} w={22} h={2} c="#7a5a32" />
      <R x={30} y={50} w={4} h={4} c="#2a1a0c" />
      <R x={44} y={50} w={4} h={4} c="#2a1a0c" />
      {[118, 126, 134, 142].map((x) => <R key={x} x={x} y={42} w={2} h={10} c="#4a3420" />)}
      <R x={116} y={45} w={30} h={1} c="#4a3420" />
      <Fogueira x={80} y={58} />
    </>
  ),
  estacao: () => (
    <>
      <Ceu de="#2a2238" para="#6a4a3a" chao="#2a2418" nivel={56} />
      <Floresta base={34} cores={['#2a2a2a']} semente={7} />
      <R x={14} y={20} w={132} h={38} c="#4a3624" />
      <polygon points="8,22 80,6 152,22" fill="#2a1d12" />
      {Array.from({ length: 13 }, (_, i) => <R key={i} x={14 + i * 10} y={22} w={1} h={36} c="#3a2a1a" />)}
      <R x={28} y={34} w={12} h={24} c="#24170d" />
      <R x={38} y={45} w={1} h={2} c="#ED8A0C" />
      <R x={118} y={30} w={12} h={28} c="#24170d" />
      <R x={120} y={42} w={1} h={2} c="#ED8A0C" />
      <R x={96} y={24} w={14} h={10} c="#8a6a3b" />
      <R x={98} y={26} w={10} h={1} c="#e2d6b6" />
      <R x={98} y={29} w={7} h={1} c="#e2d6b6" />
      <R x={64} y={44} w={32} h={4} c="#6a4a2a" />
      <R x={66} y={48} w={2} h={6} c="#3a2612" />
      <R x={92} y={48} w={2} h={6} c="#3a2612" />
      <Brilho x={80} y={40} r={10} cor="#fcd34d" forca={0.25} />
      <R x={56} y={70} w={48} h={2} c="#3a2a1a" />
      {[56, 64, 72, 88, 96, 102].map((x) => <R key={x} x={x} y={64} w={2} h={14} c="#4a3420" />)}
      <R x={76} y={66} w={10} h={12} c="#5a4028" />
    </>
  ),
  'sala-godric': () => (
    <>
      <Parede cor="#3a2a1c" escura="#24180e" />
      <R x={88} y={18} w={30} h={22} c="#c9b98a" />
      <R x={92} y={22} w={8} h={2} c="#6b4a3a" />
      <R x={102} y={28} w={12} h={2} c="#6b4a3a" />
      <R x={94} y={33} w={14} h={1} c="#6b4a3a" />
      <R x={12} y={52} w={136} h={8} c="#5a3d22" />
      <R x={12} y={50} w={136} h={2} c="#7a5a32" />
      <R x={40} y={44} w={14} h={6} c="#e2d6b6" />
      <R x={42} y={46} w={10} h={1} c="#8a7a5a" />
      <R x={44} y={43} w={6} h={2} c="#8a2a2a" />
      <R x={120} y={46} w={6} h={5} c="#d5c7a4" />
      <R x={126} y={47} w={2} h={2} c="#d5c7a4" />
      <R x={20} y={36} w={4} h={14} c="#6a4a2a" />
      <Brilho x={22} y={34} r={18} cor="#fcd34d" forca={0.3} />
      <R x={20} y={32} w={4} h={4} c="#fcd34d" />
    </>
  ),
  'sala-da-cria': () => (
    <>
      <Parede cor="#22262a" escura="#14171a" nivel={60} />
      {Array.from({ length: 5 }, (_, i) => <R key={i} x={0} y={i * 12 + 6} w={160} h={1} c="#1a1d20" />)}
      <R x={124} y={14} w={16} h={16} c="#1a2a22" />
      <R x={131} y={14} w={1} h={16} c="#14171a" />
      <R x={124} y={21} w={16} h={1} c="#14171a" />
      <R x={52} y={50} w={56} h={8} c="#4a4a4a" />
      <R x={56} y={58} w={6} h={14} c="#3a3a3a" />
      <R x={98} y={58} w={6} h={14} c="#3a3a3a" />
      <polygon points="60,50 70,42 86,40 100,44 104,50" fill="#6a5a44" />
      <R x={68} y={44} w={2} h={6} c="#4a3a2a" />
      <R x={76} y={42} w={2} h={8} c="#4a3a2a" />
      <R x={88} y={50} w={8} h={1} c="#2a1a2a" />
      <R x={90} y={52} w={6} h={1} c="#2a1a2a" />
      <R x={28} y={58} w={14} h={2} c="#e2d6b6" />
      <R x={30} y={60} w={10} h={10} c="#3a2a1a" />
      <R x={112} y={44} w={2} h={6} c="#e2d6b6" />
      <R x={112} y={42} w={2} h={2} c="#fcd34d" />
      <Brilho x={113} y={44} r={20} cor="#fcd34d" forca={0.22} />
    </>
  ),
  vila: () => (
    <>
      <Ceu de="#3a4a5a" para="#8a7a5a" chao="#3a3a22" nivel={56} />
      {[20, 60, 104].map((x) => (
        <g key={x}>
          <R x={x} y={40} w={28} h={18} c="#6a5038" />
          <polygon points={`${x - 3},42 ${x + 14},30 ${x + 31},42`} fill="#4a2a1a" />
        </g>
      ))}
    </>
  ),
  cidade: () => (
    <>
      <Ceu de="#3a3a5a" para="#a08a5a" chao="#4a4232" nivel={58} />
      {[10, 36, 62, 98, 124].map((x, i) => <R key={x} x={x} y={28 + (i % 2) * 8} w={24} h={34} c="#6a6458" />)}
      <R x={70} y={14} w={20} h={46} c="#7a7468" />
      <polygon points="68,16 80,4 92,16" fill="#8a2a2a" />
    </>
  ),
  pantano: () => (
    <>
      <Ceu de="#1a2a2a" para="#3a4a3a" chao="#1a2a24" nivel={54} />
      <R x={0} y={62} w={160} h={28} c="#20342e" />
      {[24, 70, 118].map((x) => (
        <g key={x}>
          <R x={x} y={44} w={1} h={18} c="#3a2a1a" />
          <R x={x - 1} y={42} w={3} h={3} c="#fcd34d" />
          <Brilho x={x} y={43} r={8} cor="#fcd34d" forca={0.3} />
        </g>
      ))}
    </>
  ),
  estrada: () => (
    <>
      <Ceu de="#2a2440" para="#b0683a" chao="#4a4228" nivel={52} />
      <R x={112} y={30} w={8} h={8} c="#f0c070" />
      <Brilho x={116} y={34} r={18} cor="#f0a050" forca={0.25} />
      <Floresta base={54} cores={['#2a2a30']} semente={9} />
      <polygon points="66,52 94,52 140,90 20,90" fill="#6a5a3a" />
      <polygon points="76,52 84,52 96,90 64,90" fill="#7a6a48" />
      {[0, 1, 2].map((i) => <R key={i} x={124 + i * 2} y={60 - i * 6} w={2} h={12 + i * 4} c="#3a3226" />)}
      <R x={118} y={66} w={10} h={14} c="#8a8270" />
      <R x={120} y={68} w={6} h={1} c="#5a5446" />
      <R x={28} y={62} w={24} h={9} c="#5a3d22" />
      <R x={28} y={60} w={24} h={2} c="#7a5a32" />
      <R x={30} y={71} w={4} h={4} c="#2a1a0c" />
      <R x={46} y={71} w={4} h={4} c="#2a1a0c" />
      <Fogueira x={74} y={76} />
    </>
  ),
  salao: () => (
    <>
      <Parede cor="#4a3e36" escura="#2a221c" nivel={58} />
      {[18, 58, 98, 138].map((x) => <R key={x} x={x} y={0} w={6} h={58} c="#5a4e44" />)}
      {[36, 76, 116].map((x, i) => (
        <g key={x}>
          <R x={x} y={6} w={10} h={22} c={['#8a2a2a', '#a8893a', '#5a3b7a'][i]} />
          <polygon points={`${x},28 ${x + 5},24 ${x + 10},28`} fill="#4a3e36" />
        </g>
      ))}
      <ellipse cx={80} cy={66} rx={56} ry={10} fill="#6a6258" />
      <ellipse cx={80} cy={64} rx={56} ry={9} fill="#8a8274" />
      <R x={76} y={58} w={8} h={4} c="#c9b98a" />
      <Brilho x={80} y={20} r={30} cor="#fcd34d" forca={0.12} />
    </>
  ),
  'salao-noite': () => (
    <>
      <Parede cor="#2a2420" escura="#1a1512" nivel={60} />
      <R x={56} y={30} w={48} h={30} c="#3a2e24" />
      <R x={60} y={34} w={40} h={26} c="#120c08" />
      <Fogueira x={80} y={60} />
      <R x={30} y={48} w={14} h={20} c="#5a3d22" />
      <R x={30} y={44} w={14} h={6} c="#7a5a32" />
      <R x={124} y={10} w={14} h={22} c="#1a2236" />
      <R x={130} y={10} w={1} h={22} c="#1a1512" />
      <R x={132} y={14} w={2} h={2} c="#e8e2c8" />
    </>
  ),
  terraco: () => (
    <>
      <Ceu de="#3a2a4a" para="#d08a5a" chao="#5a5244" nivel={56} />
      {[4, 22, 40, 98, 118, 138].map((x, i) => <R key={x} x={x} y={32 + (i % 3) * 6} w={16} h={26} c="#7a6e60" />)}
      <R x={66} y={18} w={14} h={40} c="#8a7e70" />
      <polygon points="64,20 73,8 82,20" fill="#8a2a2a" />
      {[10, 46, 104, 124].map((x) => <R key={x} x={x + 6} y={36} w={2} h={3} c="#fcd34d" />)}
      <R x={0} y={62} w={160} h={4} c="#8a8274" />
      {Array.from({ length: 14 }, (_, i) => <R key={i} x={4 + i * 11} y={66} w={4} h={10} c="#8a8274" />)}
      <R x={0} y={76} w={160} h={14} c="#4a4236" />
    </>
  ),
  escritorio: () => (
    <>
      <Parede cor="#3e342a" escura="#241d16" nivel={60} />
      <R x={118} y={14} w={26} h={22} c="#5a4e40" />
      <R x={120} y={16} w={22} h={18} c="#7a8a9a" />
      <R x={130} y={16} w={2} h={18} c="#5a4e40" />
      <R x={14} y={10} w={34} h={46} c="#4a3624" />
      {[16, 27, 38, 49].map((y) => <R key={y} x={14} y={y} w={34} h={2} c="#2a1e12" />)}
      {[[16, 18, '#7a3a2a'], [21, 18, '#5a5a3a'], [25, 18, '#3a4a5a'], [18, 29, '#6a5a3a'], [24, 29, '#7a3a2a'], [30, 40, '#3a4a5a'], [36, 40, '#5a5a3a']].map(([x, y, c]) => (
        <R key={`${x}-${y}`} x={x as number} y={y as number} w={4} h={9} c={c as string} />
      ))}
      <R x={58} y={50} w={46} h={6} c="#6a4a2c" />
      <R x={60} y={56} w={4} h={14} c="#3a2614" />
      <R x={98} y={56} w={4} h={14} c="#3a2614" />
      <R x={66} y={46} w={14} h={4} c="#d8ccb0" />
      <R x={84} y={47} w={10} h={3} c="#c8bca0" />
      <R x={96} y={44} w={2} h={6} c="#2a1e14" />
      <R x={40} y={72} w={30} h={4} c="#5a4632" />
      <R x={46} y={70} w={12} h={3} c="#c8bca0" />
      <Brilho x={131} y={25} r={22} cor="#cfe0f0" forca={0.12} />
    </>
  ),
  cozinha: () => (
    <>
      <Parede cor="#4a3a2a" escura="#2a1f14" nivel={60} />
      <R x={110} y={12} w={36} h={34} c="#2a1e14" />
      <R x={114} y={30} w={28} h={16} c="#1a120a" />
      <Brilho x={128} y={40} r={18} cor="#f0a050" forca={0.18} />
      <R x={120} y={38} w={16} h={6} c="#c8682a" />
      <R x={16} y={14} w={40} h={3} c="#5a4632" />
      {[18, 28, 38, 48].map((x) => <R key={x} x={x} y={8} w={6} h={6} c="#8a7a6a" />)}
      <R x={30} y={52} w={74} h={6} c="#6a4a2c" />
      <R x={34} y={58} w={4} h={14} c="#3a2614" />
      <R x={96} y={58} w={4} h={14} c="#3a2614" />
      {[40, 62, 84].map((x) => <R key={x} x={x} y={49} w={12} h={3} c="#d8ccb0" />)}
      <R x={66} y={42} w={2} h={7} c="#e8e0c8" />
      <R x={66} y={40} w={2} h={2} c="#fcd34d" />
      <Brilho x={67} y={41} r={16} cor="#fcd34d" forca={0.16} />
      <R x={12} y={62} w={12} h={4} c="#5a4632" />
      <R x={12} y={66} w={3} h={10} c="#3a2614" />
    </>
  ),
  campo: () => (
    <>
      <Ceu de="#2a2f3a" para="#6a6a6a" chao="#3a4a2e" nivel={46} />
      <R x={0} y={40} w={160} h={6} c="#4a5a3a" />
      {[[14, 58, 22], [44, 64, 26], [80, 56, 20], [112, 66, 24], [136, 54, 18], [26, 74, 28], [92, 76, 26]].map(([x, y, w]) => (
        <g key={`${x}-${y}`}>
          <R x={x} y={y} w={w} h={4} c="#4e5e3a" />
          <R x={x + 2} y={y - 2} w={w - 4} h={2} c="#5e6e46" />
        </g>
      ))}
      <R x={60} y={34} w={2} h={12} c="#3a2a1a" />
      <R x={56} y={36} w={10} h={2} c="#3a2a1a" />
      <R x={128} y={30} w={3} h={16} c="#2a2a2a" />
      <Brilho x={80} y={10} r={40} cor="#c8c8c8" forca={0.08} />
    </>
  ),
  cascos: () => (
    <>
      <Ceu de="#2a2a36" para="#8a7a6a" chao="#4a3e2e" nivel={44} />
      <R x={0} y={40} w={160} h={4} c="#5a4e3a" />
      <polygon points="8,64 20,48 58,46 64,62" fill="#3a2a1c" />
      {[16, 24, 32, 40, 48].map((x) => <R key={x} x={x} y={44} w={2} h={10} c="#2a1e12" />)}
      <R x={34} y={20} w={2} h={28} c="#2a1e12" />
      <R x={28} y={26} w={14} h={2} c="#2a1e12" />
      <polygon points="88,70 96,52 140,50 150,68" fill="#4a3624" />
      <R x={112} y={30} w={2} h={22} c="#2a1e12" />
      <polygon points="114,30 126,38 114,44" fill="#6a5a4a" />
      <polygon points="66,58 74,50 84,52 82,60" fill="#3a2a1c" />
      <R x={0} y={72} w={160} h={18} c="#3a3022" />
      {[[10, 76], [50, 80], [96, 78], [134, 82]].map(([x, y]) => <R key={`${x}-${y}`} x={x} y={y} w={14} h={2} c="#4e4230" />)}
      <R x={70} y={66} w={8} h={2} c="#6a6a7a" />
    </>
  ),
  hospital: () => (
    <>
      <Parede cor="#7a7468" escura="#4a463e" nivel={58} />
      <R x={70} y={8} w={20} h={24} c="#5a5448" />
      <R x={72} y={10} w={16} h={20} c="#c8d0d8" />
      <Brilho x={80} y={20} r={26} cor="#e8eef4" forca={0.14} />
      {[8, 40, 98, 130].map((x) => (
        <g key={x}>
          <R x={x} y={50} w={24} h={8} c="#e0dccc" />
          <R x={x} y={48} w={6} h={4} c="#f0ece0" />
          <R x={x} y={58} w={2} h={8} c="#3a3228" />
          <R x={x + 22} y={58} w={2} h={8} c="#3a3228" />
        </g>
      ))}
      <R x={76} y={46} w={8} h={20} c="#c8c0a8" />
      <R x={77} y={40} w={6} h={6} c="#c9a886" />
      <R x={0} y={74} w={160} h={16} c="#5a544a" />
    </>
  ),
  cela: () => (
    <>
      <Parede cor="#3a3834" escura="#1e1c1a" nivel={62} />
      {[10, 26, 42, 58, 74, 90, 106, 122, 138].map((x, i) => <R key={x} x={x} y={14 + (i % 2) * 14} w={14} h={1} c="#2a2826" />)}
      <R x={110} y={12} w={14} h={10} c="#1a1a1e" />
      {[112, 116, 120].map((x) => <R key={x} x={x} y={12} w={1} h={10} c="#5a5a5a" />)}
      <Brilho x={117} y={16} r={14} cor="#8a9aaa" forca={0.12} />
      <R x={0} y={62} w={160} h={28} c="#4a4232" />
      {[[24, 68], [40, 70], [56, 68]].map(([x, y]) => <R key={`${x}-${y}`} x={x} y={y} w={8} h={3} c="#3a3226" />)}
      <R x={86} y={66} w={6} h={2} c="#e8e0c8" />
      <R x={88} y={62} w={2} h={4} c="#e8e0c8" />
      <Brilho x={89} y={64} r={10} cor="#fcd34d" forca={0.12} />
      {[20, 36, 52, 68].map((x) => <R key={x} x={x} y={0} w={3} h={90} c="#1a1816" />)}
    </>
  ),
  // lote S6: a gruta das lanternas (EX-02), a capela selada (EX-05) e o trigal de Arvend (EX-04, NA-07)
  gruta: () => (
    <>
      <R x={0} y={0} w={160} h={90} c="#0a0c10" />
      <polygon points="0,0 160,0 160,20 130,30 100,22 70,32 40,24 0,34" fill="#1a1e24" />
      <polygon points="0,90 0,60 30,54 60,60 100,56 130,62 160,58 160,90" fill="#14181c" />
      <R x={0} y={66} w={160} h={10} c="#1a2a30" />
      {[0, 1, 2, 3, 4, 5].map((i) => <R key={i} x={8 + i * 26} y={70} w={10} h={1} c="#3a5a6a" />)}
      {[[18, 40], [42, 36], [66, 44], [96, 38], [124, 42], [146, 36]].map(([x, y], i) => (
        <g key={`${x}-${y}`}>
          <R x={x} y={y - 8} w={1} h={8} c="#3a3a3a" />
          <R x={x - 2} y={y} w={5} h={6} c={i === 3 ? '#4a4a4a' : '#6a5a3a'} />
          {i !== 3 && <R x={x - 1} y={y + 1} w={3} h={4} c="#f0c060" />}
          {i !== 3 && <Brilho x={x} y={y + 3} r={10} cor="#f0c060" forca={0.2} />}
        </g>
      ))}
      {[24, 38, 52, 110, 138].map((x) => <R key={x} x={x} y={50} w={6} h={1} c="#4a4a52" />)}
    </>
  ),
  capela: () => (
    <>
      <Parede cor="#4a4440" escura="#2a2624" nivel={62} />
      <R x={56} y={8} w={48} h={40} c="#3a3430" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <R x={62 + i * 14} y={18} w={8} h={8} c={i === 1 ? '#3a3430' : '#a08a4a'} />
          {i !== 1 && <Brilho x={66 + i * 14} y={22} r={8} cor="#e0c070" forca={0.14} />}
          {i === 1 && [0, 2, 4, 6].map((d) => <R key={d} x={76 + d} y={18 + d} w={1} h={2} c="#5a5048" />)}
        </g>
      ))}
      <R x={60} y={32} w={40} h={1} c="#5a5048" />
      <R x={70} y={4} w={20} h={2} c="#6a6460" />
      <Brilho x={20} y={20} r={30} cor="#c8c0b0" forca={0.08} />
      <R x={0} y={62} w={160} h={28} c="#3a3430" />
      <R x={100} y={70} w={30} h={4} c="#d8d0c0" />
      <R x={96} y={68} w={6} h={6} c="#e0d8c8" />
      <R x={16} y={66} w={20} h={10} c="#4a4440" />
    </>
  ),
  trigal: () => (
    <>
      <Ceu de="#3a4a6a" para="#c8a060" chao="#8a6a2a" nivel={44} />
      <R x={0} y={40} w={160} h={6} c="#a07a30" />
      {Array.from({ length: 20 }, (_, i) => i).map((i) => (
        <R key={i} x={i * 8 + (i % 2) * 3} y={48 + (i % 3) * 8} w={1} h={6} c="#c89a40" />
      ))}
      {Array.from({ length: 16 }, (_, i) => i).map((i) => (
        <R key={`b${i}`} x={i * 10 + 4} y={72 + (i % 2) * 6} w={1} h={8} c="#d8aa48" />
      ))}
      <R x={30} y={32} w={4} h={12} c="#6a6460" />
      <R x={40} y={34} w={3} h={10} c="#5a5450" />
      <R x={136} y={14} w={2} h={26} c="#4a4a4a" />
      <R x={134} y={10} w={6} h={4} c="#4a4a4a" />
      <R x={136} y={2} w={2} h={8} c="#8a8a8a" />
      <Brilho x={110} y={30} r={40} cor="#f0c070" forca={0.12} />
    </>
  ),
  // lote S7: a colina do dragão caído (IN-11) e o porto de Dornavel (PE-15)
  colina: () => (
    <>
      <Ceu de="#2a2a3a" para="#7a6a5a" chao="#3a4a2a" nivel={42} />
      <polygon points="0,52 40,38 90,46 130,34 160,42 160,90 0,90" fill="#3e4e2e" />
      <polygon points="20,80 70,58 120,54 126,58 76,64 28,86" fill="#1e1a14" />
      <polygon points="96,60 126,48 150,56 144,66 110,68" fill="#5a2a22" />
      <polygon points="104,52 124,30 132,50" fill="#6a3a2a" />
      <R x={140} y={54} w={8} h={5} c="#4a2018" />
      <R x={143} y={55} w={2} h={2} c="#e0b050" />
      {[[40, 70], [58, 64], [74, 62], [88, 60]].map(([x, y]) => <R key={`${x}-${y}`} x={x} y={y} w={4} h={3} c="#7a3a2a" />)}
      {[0, 1, 2].map((i) => <R key={i} x={112 + i * 6} y={20 - i * 6} w={4} h={6} c="#6a6a6a" />)}
      <Brilho x={120} y={20} r={20} cor="#9a9a9a" forca={0.1} />
    </>
  ),
  porto: () => (
    <>
      <Ceu de="#05070d" para="#14203a" chao="#0e1626" nivel={50} />
      {[18, 44, 70, 104, 130, 150].map((x, i) => <R key={x} x={x} y={6 + (i % 3) * 5} w={1} h={1} c="#c8c0a4" />)}
      <R x={126} y={14} w={8} h={34} c="#3a3a44" />
      <R x={124} y={10} w={12} h={6} c="#2a2a32" />
      <R x={0} y={50} w={160} h={40} c="#0e1828" />
      {[0, 1, 2, 3, 4].map((i) => <R key={i} x={6 + i * 32} y={58 + (i % 2) * 8} w={18} h={1} c="#2a3e5a" />)}
      <R x={0} y={66} w={96} h={8} c="#3a2e22" />
      {[8, 30, 52, 74, 92].map((x) => <R key={x} x={x} y={74} w={3} h={14} c="#2a1e14" />)}
      <polygon points="104,70 146,70 140,78 110,78" fill="#2a1e14" />
      <R x={124} y={46} w={2} h={24} c="#2a1e14" />
      <polygon points="126,48 140,64 126,64" fill="#4a4a52" />
      <R x={60} y={60} w={3} h={6} c="#e8c878" />
      <Brilho x={61} y={62} r={14} cor="#f0c060" forca={0.2} />
    </>
  ),
  // lote S8 (PE-12 e NA-10): o celeiro de Arvend por dentro, com o feno e a luz entrando pelas tábuas
  celeiro: () => (
    <>
      <Parede cor="#3a2a1c" escura="#24180e" nivel={64} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <R key={i} x={i * 20 + 9} y={0} w={1} h={64} c="#2a1c10" />)}
      {[24, 70, 118].map((x) => <R key={x} x={x} y={8} w={2} h={40} c="#c8a060" />)}
      {[24, 70, 118].map((x) => <Brilho key={`b${x}`} x={x + 1} y={30} r={10} cor="#e0b870" forca={0.12} />)}
      <polygon points="0,18 80,2 160,18 160,22 80,6 0,22" fill="#2a1a0c" />
      <R x={0} y={64} w={160} h={26} c="#4a3620" />
      <polygon points="96,64 108,46 136,44 150,64" fill="#a8843a" />
      <polygon points="104,64 114,52 132,50 142,64" fill="#c09a48" />
      {[8, 30, 54, 80].map((x) => <R key={`f${x}`} x={x} y={70 + (x % 3) * 4} w={6} h={1} c="#a8843a" />)}
      <R x={20} y={52} w={18} h={12} c="#5a4028" />
      <R x={22} y={54} w={14} h={2} c="#e8e0c8" />
    </>
  ),
  // lote S8 (IN-09): Salgueira depois do Dia da Brasa; as casas queimadas e o salgueiro preto
  cinzas: () => (
    <>
      <Ceu de="#2a2a2e" para="#6a5a50" chao="#2a2420" nivel={58} />
      {[[14, 40], [52, 44], [104, 42]].map(([x, y]) => (
        <g key={x}>
          <R x={x} y={y} w={28} h={58 - y} c="#1a1614" />
          <polygon points={`${x - 2},${y} ${x + 6},${y - 10} ${x + 12},${y}`} fill="#1a1614" />
          <R x={x + 10} y={y + 6} w={6} h={6} c="#3a2a22" />
        </g>
      ))}
      <R x={140} y={20} w={3} h={38} c="#0e0c0a" />
      {[0, 1, 2, 3, 4].map((i) => <R key={`g${i}`} x={130 + i * 5} y={20 + (i % 2) * 4} w={1} h={14 + i * 2} c="#141210" />)}
      {[0, 1, 2].map((i) => <R key={`f${i}`} x={60 + i * 8} y={24 - i * 7} w={4} h={6} c="#5a5654" />)}
      <R x={0} y={58} w={160} h={32} c="#2a2420" />
      {[10, 46, 82, 118].map((x) => <R key={`c${x}`} x={x} y={66 + (x % 4) * 3} w={10} h={2} c="#4a4440" />)}
      <Brilho x={30} y={60} r={10} cor="#c05a2a" forca={0.08} />
    </>
  ),
  // lote S9 (EX-06): o arco de costelas no alto de Kharven, com a fogueira dos refugiados dentro
  costelas: () => (
    <>
      <Ceu de="#0a0e18" para="#3a4458" chao="#2a3424" nivel={62} />
      {[12, 40, 76, 120, 148].map((x, i) => <R key={x} x={x} y={4 + (i % 3) * 5} w={1} h={1} c="#d8d0b8" />)}
      <polygon points="0,62 30,48 60,56 100,44 140,54 160,50 160,62" fill="#1e2630" />
      <R x={0} y={62} w={160} h={28} c="#2a3424" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 30 + i * 18;
        const alt = 34 - Math.abs(i - 2.5) * 6;
        return (
          <g key={i}>
            <polygon points={`${x},70 ${x + 3},70 ${x + 10},${70 - alt} ${x + 8},${68 - alt}`} fill="#d8ccb0" />
            <polygon points={`${x + 1},70 ${x + 3},70 ${x + 9},${70 - alt}`} fill="#a89a7c" />
          </g>
        );
      })}
      <R x={24} y={68} w={124} h={4} c="#bcae90" />
      <polygon points="140,72 156,62 160,72" fill="#d8ccb0" />
      <R x={76} y={74} w={8} h={3} c="#3a2418" />
      <polygon points="77,74 80,66 83,74" fill="#e8903a" />
      <polygon points="79,74 80,70 81,74" fill="#f8d878" />
      <Brilho x={80} y={70} r={24} cor="#f0a050" forca={0.22} />
      {[60, 68, 92, 100].map((x) => <R key={x} x={x} y={74} w={4} h={5} c="#1a1814" />)}
    </>
  ),
  // lote S9 (EX-07): o penhasco de pedra clara riscado de nomes, em Trigalva
  penhasco: () => (
    <>
      <Ceu de="#3a4a6a" para="#c8b890" chao="#5a6a3a" nivel={70} />
      <polygon points="20,0 140,0 150,70 10,70" fill="#c8c0a8" />
      <polygon points="120,0 140,0 150,70 128,70" fill="#a8a088" />
      {Array.from({ length: 14 }, (_, i) => i).map((i) => (
        <R key={i} x={20 + ((i * 37) % 100)} y={6 + ((i * 23) % 56)} w={6 + (i % 4) * 3} h={1} c="#7a7464" />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <R key={`d${i}`} x={30 + i * 6} y={60 - i * 8} w={8} h={2} c="#9a927c" />)}
      <R x={96} y={56} w={3} h={3} c="#3a3a3a" />
      <R x={104} y={58} w={3} h={2} c="#3a3a3a" />
      <R x={112} y={57} w={3} h={3} c="#3a3a3a" />
      <R x={0} y={70} w={160} h={20} c="#5a6a3a" />
      {[50, 58, 64].map((x) => <R key={`f${x}`} x={x} y={68} w={2} h={2} c="#c86a7a" />)}
    </>
  ),
  // lote S9 (NA-11): a padaria da Rua do Forno, em Eldervar, com o forno aceso e o catre da menina
  padaria: () => (
    <>
      <Parede cor="#4a3426" escura="#2a1c14" nivel={62} />
      <R x={0} y={62} w={160} h={28} c="#3a2a1e" />
      <R x={92} y={18} w={52} h={44} c="#6a4a36" />
      <polygon points="100,62 100,40 118,30 136,40 136,62" fill="#2a1a12" />
      <polygon points="106,62 106,44 118,38 130,44 130,62" fill="#c8602a" />
      <polygon points="110,62 112,50 118,46 124,50 126,62" fill="#f0b048" />
      <Brilho x={118} y={52} r={30} cor="#f0903a" forca={0.25} />
      <R x={10} y={40} w={56} h={3} c="#5a3a24" />
      {[14, 26, 38, 50].map((x) => <R key={x} x={x} y={36} w={8} h={4} c="#2a1c14" />)}
      <R x={18} y={64} w={40} h={10} c="#5a4430" />
      <R x={20} y={62} w={36} h={4} c="#8a7a6a" />
      <R x={44} y={60} w={8} h={4} c="#c9a886" />
      <R x={70} y={66} w={12} h={12} c="#c8b898" />
      <R x={70} y={64} w={12} h={2} c="#8a7a5a" />
    </>
  ),
  jardim: () => (
    <>
      <Ceu de="#05070d" para="#1a2433" chao="#14201a" nivel={60} />
      {[20, 52, 90, 136].map((x, i) => <R key={x} x={x} y={5 + (i % 2) * 6} w={1} h={1} c="#d5c7a4" />)}
      <R x={96} y={8} w={8} h={8} c="#e8e2c8" />
      <Brilho x={100} y={12} r={14} cor="#e8e2c8" forca={0.12} />
      <R x={0} y={44} w={160} h={2} c="#3a4a3a" />
      <R x={0} y={46} w={160} h={14} c="#22301f" />
      <R x={10} y={54} w={70} h={10} c="#6a6458" />
      <R x={10} y={52} w={70} h={2} c="#8a8274" />
      <Arvore x={124} base={66} alt={50} cor="#1a2a1e" />
      <R x={118} y={34} w={6} h={8} c="#0a0a10" />
      {[0, 1, 2, 3].map((i) => <R key={i} x={i * 40 + 4} y={70} w={30} h={8} c="#1e2c20" />)}
      <R x={40} y={44} w={6} h={10} c="#7a5a9a" />
      <R x={41} y={40} w={4} h={4} c="#c9a886" />
    </>
  ),
  lanternas: () => (
    <>
      <Ceu de="#04060a" para="#121c1e" chao="#0e1a18" nivel={50} />
      <R x={0} y={50} w={160} h={8} c="#1a2a26" />
      <R x={0} y={58} w={160} h={32} c="#0c1816" />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={0} y={62 + i * 5} w={160} h={1} c="#14241f" />)}
      {[16, 48, 84, 120, 148].map((x, i) => (
        <g key={x}>
          <R x={x} y={38 + (i % 2) * 4} w={1} h={16} c="#3a2a1a" />
          <R x={x - 1} y={36 + (i % 2) * 4} w={3} h={3} c="#fcd34d" />
          <Brilho x={x} y={37 + (i % 2) * 4} r={10} cor="#fcd34d" forca={0.35} />
          <R x={x - 1} y={66 + (i % 3) * 4} w={3} h={1} c="#8a7a3a" />
        </g>
      ))}
      <R x={98} y={40} w={4} h={12} c="#2a2a30" />
      <R x={98} y={36} w={4} h={4} c="#8a7a6a" />
      <R x={98} y={52} w={1} h={4} c="#2a2a30" />
      <R x={101} y={52} w={1} h={4} c="#2a2a30" />
    </>
  ),
  serra: () => (
    <>
      <Ceu de="#141a2a" para="#6a5a6a" chao="#2a2a26" nivel={56} />
      <polygon points="0,56 22,30 40,44 62,14 84,40 104,22 128,46 146,32 160,40 160,56" fill="#2e2e34" />
      <polygon points="56,22 62,14 68,22 64,24 60,22" fill="#5a5a62" />
      <polygon points="98,28 104,22 110,30 104,30" fill="#4a4a52" />
      <polygon points="58,56 62,30 66,56" fill="#0a0a0e" />
      <R x={0} y={56} w={160} h={34} c="#262620" />
      <polygon points="40,90 70,58 82,58 120,90" fill="#3a3428" />
      {[[16, 62], [30, 74], [128, 64], [142, 78], [104, 70]].map(([x, y]) => <R key={x} x={x} y={y} w={6} h={3} c="#3a3a34" />)}
      <R x={14} y={60} w={1} h={8} c="#1a1a16" />
      <R x={146} y={58} w={1} h={10} c="#1a1a16" />
    </>
  ),
  // EX-09: raízes mornas saindo da neve, com flores de gelo e um bicho dormindo encostado
  raizes: () => (
    <>
      <Ceu de="#101828" para="#5a6a7a" chao="#c8d0d8" nivel={48} />
      <polygon points="0,48 30,26 54,40 80,20 108,38 134,24 160,36 160,48" fill="#3a4250" />
      <R x={0} y={48} w={160} h={42} c="#c8d0d8" />
      {Array.from({ length: 5 }, (_, i) => <R key={i} x={0} y={54 + i * 7} w={160} h={1} c="#b4bcc6" />)}
      <polygon points="10,70 40,58 80,62 120,54 150,60 150,66 118,62 82,70 42,66 12,76" fill="#3a2a1e" />
      <polygon points="30,84 60,72 96,76 140,70 140,75 98,82 62,80 32,90" fill="#2e2016" />
      <R x={40} y={58} w={40} h={1} c="#5a4430" />
      <R x={62} y={72} w={34} h={1} c="#4a3626" />
      <R x={118} y={57} w={1} h={5} c="#8a7a6a" />
      <Brilho x={80} y={64} r={22} cor="#f0b060" forca={0.12} />
      {[[24, 66], [58, 58], [104, 56], [76, 72], [128, 70]].map(([x, y]) => (
        <g key={x}><R x={x} y={y - 3} w={1} h={3} c="#d8f0ff" /><R x={x - 1} y={y - 4} w={3} h={1} c="#eaf8ff" /></g>
      ))}
      <R x={94} y={66} w={6} h={3} c="#e8e8e8" />
      <R x={98} y={64} w={2} h={2} c="#e8e8e8" />
    </>
  ),
  // EX-10: a última torre de sinais, na crista nevada, com o farol apagado
  sinais: () => (
    <>
      <Ceu de="#0e1424" para="#4a5464" chao="#b8c0c8" nivel={62} />
      <polygon points="0,62 26,44 50,52 76,36 110,50 140,40 160,48 160,62" fill="#2e3440" />
      <R x={0} y={62} w={160} h={28} c="#b8c0c8" />
      <polygon points="40,90 66,62 94,62 120,90" fill="#a4acb6" />
      <R x={68} y={14} w={24} h={50} c="#5a5a5a" />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={68} y={20 + i * 8} w={24} h={1} c="#44444a" />)}
      <R x={64} y={10} w={32} h={5} c="#6a6a6a" />
      <R x={72} y={2} w={16} h={8} c="#3a3a3e" />
      <R x={76} y={4} w={8} h={5} c="#1a1a1c" />
      <R x={74} y={50} w={6} h={14} c="#1a1814" />
      <R x={84} y={28} w={4} h={5} c="#0e0e10" />
      <R x={64} y={9} w={32} h={1} c="#e0e8f0" />
      <polygon points="92,64 100,40 102,40 96,64" fill="#e0e6ec" />
      <R x={108} y={66} w={2} h={6} c="#3a3a3a" />
      <R x={106} y={64} w={6} h={2} c="#8a1e1e" />
    </>
  ),
  // EX-11: a bacia de pedra com água quente que fumega no meio do gelo
  fonte: () => (
    <>
      <Ceu de="#0a1020" para="#3a4a60" chao="#aab4c0" nivel={50} />
      <polygon points="0,50 36,30 64,42 96,22 128,40 160,30 160,50" fill="#242c3a" />
      <R x={0} y={50} w={160} h={40} c="#aab4c0" />
      <polygon points="40,70 56,62 104,62 120,70 104,80 56,80" fill="#5a5a60" />
      <polygon points="48,70 60,65 100,65 112,70 100,76 60,76" fill="#2a6a7a" />
      <R x={62} y={68} w={30} h={1} c="#4a9aaa" />
      <Brilho x={80} y={66} r={16} cor="#e0f0ff" forca={0.1} />
      {[[62, 0], [72, 2], [82, 1], [92, 3], [100, 0]].map(([x, d]) => (
        <g key={x}>
          {Array.from({ length: 6 }, (_, n) => <rect key={n} x={x + ((n + d) % 3) - 1} y={60 - n * 3 - d} width={1} height={3} fill="#e8f0f8" opacity={0.5 - n * 0.07} />)}
        </g>
      ))}
      <R x={104} y={74} w={8} h={1} c="#2a2a2e" />
      <R x={30} y={76} w={4} h={2} c="#f08040" />
      <Brilho x={32} y={74} r={6} cor="#f0a040" forca={0.4} />
    </>
  ),
  // NA-16: o pinheiro no fim da trilha do último vilarejo, com as lanternas penduradas
  pinheiro: () => (
    <>
      <Ceu de="#05070e" para="#1e2638" chao="#8a94a4" nivel={58} />
      <polygon points="0,58 30,40 60,50 96,30 130,46 160,38 160,58" fill="#161c28" />
      <R x={0} y={58} w={160} h={32} c="#8a94a4" />
      {[[10, 50], [24, 54], [136, 52]].map(([x, y]) => <g key={x}><R x={x} y={y} w={10} h={8} c="#3a3a40" /><polygon points={`${x - 1},${y} ${x + 5},${y - 5} ${x + 11},${y}`} fill="#d8dee6" /><R x={x + 3} y={y + 3} w={2} h={2} c="#e8b050" /></g>)}
      <Arvore x={96} base={82} alt={74} cor="#14281e" tronco="#2a1a10" />
      <Arvore x={96} base={70} alt={50} cor="#1a3226" tronco="#2a1a10" />
      {[[84, 64], [104, 60], [90, 52], [100, 44], [94, 36], [110, 70], [80, 72]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <R x={x} y={y} w={2} h={3} c="#fcd34d" />
          <Brilho x={x + 1} y={y + 1} r={6} cor="#fcd34d" forca={0.4} />
        </g>
      ))}
      <polygon points="40,90 60,64 66,64 56,90" fill="#a0aab8" />
    </>
  ),
  caverna: () => (
    <>
      <R x={0} y={0} w={160} h={90} c="#08080a" />
      <polygon points="0,0 160,0 160,90 136,90 128,60 118,30 92,14 60,16 38,32 28,62 22,90 0,90" fill="#1a1816" />
      <polygon points="38,32 60,16 92,14 118,30 112,34 88,22 64,24 44,36" fill="#24201c" />
      <ellipse cx={80} cy={52} rx={30} ry={24} fill="#1a1414" />
      <ellipse cx={80} cy={52} rx={26} ry={21} fill="#0c0a0a" />
      <polygon points="62,40 70,52 64,66 74,58 80,72 86,58 96,66 90,52 98,40 88,48 80,34 72,48" fill="#2a1e1a" />
      <polygon points="66,44 72,50 68,58 76,54 80,64 84,54 92,58 88,50 94,44 86,48 80,40 74,48" fill="#120c0a" />
      {[[56, 36], [104, 38], [58, 66], [102, 64]].map(([x, y]) => <R key={x} x={x} y={y} w={3} h={2} c="#3a2412" />)}
      <R x={74} y={76} w={14} h={3} c="#0a0a0c" />
      <R x={76} y={78} w={10} h={2} c="#1a1a22" />
      {[[34, 78], [44, 82], [116, 80], [126, 76]].map(([x, y]) => <R key={x} x={x} y={y} w={8} h={2} c="#2a2622" />)}
      <R x={30} y={84} w={4} h={1} c="#4a4038" />
      <R x={122} y={84} w={4} h={1} c="#4a4038" />
      <Brilho x={22} y={70} r={14} cor="#ED8A0C" forca={0.18} />
      <R x={20} y={66} w={2} h={10} c="#3a2412" />
      <R x={19} y={63} w={4} h={3} c="#ED8A0C" />
    </>
  ),
  caravana: () => (
    <>
      <R x={0} y={0} w={160} h={90} c="#3a3630" />
      <polygon points="0,0 80,0 0,40" fill="#4a453c" />
      <polygon points="160,0 80,0 160,40" fill="#4a453c" />
      <polygon points="80,0 60,64 100,64" fill="#5a544a" />
      <R x={79} y={0} w={2} h={64} c="#2a2620" />
      <R x={0} y={64} w={160} h={26} c="#2a241c" />
      {Array.from({ length: 5 }, (_, i) => <R key={i} x={0} y={68 + i * 5} w={160} h={1} c="#221c16" />)}
      <R x={18} y={56} w={56} h={10} c="#5a4a3a" />
      <R x={18} y={54} w={56} h={3} c="#d8d0c0" />
      <R x={20} y={50} w={12} h={5} c="#e8e2d8" />
      <R x={24} y={66} w={3} h={8} c="#3a2a1a" />
      <R x={66} y={66} w={3} h={8} c="#3a2a1a" />
      <R x={84} y={58} w={10} h={2} c="#5a3d22" />
      <R x={86} y={60} w={2} h={10} c="#3a2412" />
      <R x={92} y={60} w={2} h={10} c="#3a2412" />
      {[106, 120, 134].map((x, i) => (
        <g key={x}>
          <R x={x} y={50 + (i % 2) * 4} w={2} h={6} c="#e8e2c8" />
          <R x={x} y={47 + (i % 2) * 4} w={2} h={3} c="#fcd34d" />
          <Brilho x={x + 1} y={48 + (i % 2) * 4} r={9} cor="#fcd34d" forca={0.3} />
        </g>
      ))}
      <R x={104} y={56} w={36} h={4} c="#5a3d22" />
      {[[110, 20], [128, 26], [40, 24]].map(([x, y]) => <R key={x} x={x} y={y} w={2} h={10} c="#4a5a3a" />)}
    </>
  ),
  // Missões secundárias. EX-01: a torre da Era de Ouro, coberta de hera, com a árvore atravessando o telhado
  torre: () => (
    <>
      <Ceu de="#0e1626" para="#4a5a5a" chao="#16221a" nivel={64} />
      <Floresta base={70} cores={['#1a2a22', '#12201a']} semente={5} />
      <R x={64} y={18} w={32} h={56} c="#5a5a52" />
      {Array.from({ length: 7 }, (_, i) => <R key={i} x={64} y={22 + i * 8} w={32} h={1} c="#44443e" />)}
      <R x={60} y={14} w={40} h={6} c="#6a6a60" />
      <R x={76} y={50} w={8} h={24} c="#1a1814" />
      <R x={72} y={28} w={4} h={6} c="#0e0e10" />
      <R x={86} y={36} w={4} h={6} c="#0e0e10" />
      {[[64, 30, 6, 30], [90, 24, 6, 40], [70, 60, 4, 14], [80, 18, 8, 10]].map(([x, y, w, h], i) => <R key={i} x={x} y={y} w={w} h={h} c="#2e4a2a" />)}
      <R x={79} y={2} w={3} h={14} c="#2a1e14" />
      <polygon points="66,8 80,-2 96,8 90,14 72,14" fill="#2a4426" />
      <R x={82} y={10} w={10} h={2} c="#c9a85a" />
    </>
  ),
  // NA-03: a sala da Estalagem do Ganso Cego, com a lareira acesa e as botas que ninguém calça
  estalagem: () => (
    <>
      <Parede cor="#4a3a2a" escura="#2a1e14" nivel={60} />
      <R x={56} y={24} w={48} h={36} c="#5a4a3a" />
      <R x={62} y={34} w={36} h={26} c="#160e08" />
      <Fogueira x={80} y={60} />
      <R x={14} y={46} w={36} h={4} c="#7a5a32" />
      <R x={14} y={50} w={36} h={16} c="#5a3d22" />
      <R x={30} y={40} w={4} h={6} c="#8a7a6a" />
      <R x={108} y={8} w={40} h={3} c="#3a2a1a" />
      {[112, 122, 132, 142].map((x) => <R key={x} x={x} y={11} w={2} h={6} c="#8a8270" />)}
      <R x={86} y={64} w={5} h={4} c="#2a1a0c" />
      <R x={93} y={64} w={5} h={4} c="#2a1a0c" />
      <Brilho x={120} y={56} r={14} cor="#9ab0b8" forca={0.12} />
    </>
  ),
  // NA-01: a Bacia de Elaris, rio largo e barrento, juncal, cais de tábua e a barca de casamento com flores no mastro
  rio: () => (
    <>
      <Ceu de="#2a3a4a" para="#9a8a6a" chao="#3a3a26" nivel={48} />
      <R x={0} y={46} w={160} h={6} c="#3a4226" />
      <R x={0} y={52} w={160} h={38} c="#5a5236" />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={(i * 37) % 140} y={58 + i * 5} w={18} h={1} c="#7a7048" />)}
      {[4, 10, 16, 142, 150].map((x, i) => <R key={x} x={x} y={40 + (i % 2) * 3} w={1} h={14} c="#5a6a32" />)}
      <R x={8} y={64} w={52} h={4} c="#6a4a2a" />
      {[12, 30, 48].map((x) => <R key={x} x={x} y={68} w={2} h={10} c="#3a2412" />)}
      <polygon points="74,66 128,66 122,74 80,74" fill="#4a3220" />
      <R x={80} y={63} w={42} h={3} c="#6a4a2a" />
      <R x={100} y={34} w={2} h={30} c="#3a2412" />
      {[[96, 38], [103, 42], [97, 48], [104, 52]].map(([x, y]) => <R key={x * y} x={x} y={y} w={3} h={2} c="#c95a5a" />)}
      <R x={112} y={56} w={4} h={7} c="#4a6a8a" />
      <R x={112} y={53} w={4} h={3} c="#d8b89a" />
      <Brilho x={124} y={60} r={8} cor="#fcd34d" forca={0.2} />
      <R x={123} y={58} w={2} h={3} c="#fcd34d" />
    </>
  ),
  // NA-04: o moinho de Trigalva na planície de trigo, com as pás em X
  moinho: () => (
    <>
      <Ceu de="#3a4a6a" para="#c9a86a" chao="#8a7a3a" nivel={58} />
      <R x={0} y={58} w={160} h={32} c="#9a8a42" />
      {Array.from({ length: 5 }, (_, i) => <R key={i} x={0} y={62 + i * 6} w={160} h={1} c="#b09a4a" />)}
      <polygon points="64,62 70,28 90,28 96,62" fill="#7a6a58" />
      <polygon points="66,30 80,18 94,30" fill="#4a2a1a" />
      <R x={76} y={48} w={8} h={14} c="#2a1e14" />
      <R x={79} y={33} w={2} h={2} c="#1a120b" />
      <polygon points="80,34 58,12 55,15 77,37" fill="#d8ccb0" />
      <polygon points="80,34 102,12 105,15 83,37" fill="#d8ccb0" />
      <polygon points="80,34 58,56 55,53 77,31" fill="#c8bca0" />
      <polygon points="80,34 102,56 105,53 83,31" fill="#c8bca0" />
      <R x={120} y={52} w={22} h={10} c="#6a5038" />
      <polygon points="118,53 131,44 144,53" fill="#4a2a1a" />
      {[[16, 56], [30, 54], [44, 57]].map(([x, y]) => <R key={x} x={x} y={y} w={1} h={5} c="#c9b25a" />)}
    </>
  ),
  // Caps. XI a XV (14/12/2026): os fundos novos têm arte em papel; enquanto a imagem carrega, usam o desenho mais parecido
  caminho: () => CENAS.serra(),
  desfiladeiro: () => CENAS.serra(),
  althor: () => CENAS.serra(),
  anel: () => CENAS.serra(),
  porao: () => CENAS.caverna(),
};

/** Os fundos que existem (o teste do conteúdo confere que toda cena e localidade usa um destes). */
export const FUNDOS_DA_HISTORIA: readonly string[] = Object.keys(CENAS);

/**
 * Arte final em colagem de papel (skill papercraft, pedido do Yuri em 14/12/2026): fundos e retratos que já têm imagem.
 * O nome leva a versão (cache de um ano). Quem não está aqui continua com o desenho provisório em SVG.
 */
export const IMAGEM_DO_FUNDO: Record<string, string> = {
  // Capítulo IV (vertical 9:16, 14/12/2026)
  prologo: '/images/historia/fundo-prologo-v1.webp',
  'sala-godric': '/images/historia/fundo-sala-godric-v1.webp',
  estacao: '/images/historia/fundo-estacao-v2.webp',
  'sala-da-cria': '/images/historia/fundo-sala-da-cria-v1.webp',
  acampamento: '/images/historia/fundo-acampamento-v1.webp',
  floresta: '/images/historia/fundo-floresta-v1.webp',
  vila: '/images/historia/fundo-vila-v1.webp',
  estrada: '/images/historia/fundo-estrada-v1.webp',
  cidade: '/images/historia/fundo-cidade-v1.webp',
  jardim: '/images/historia/fundo-jardim-v1.webp',
  lanternas: '/images/historia/fundo-lanternas-v1.webp',
  pantano: '/images/historia/fundo-pantano-v1.webp',
  salao: '/images/historia/fundo-salao-v1.webp',
  'salao-noite': '/images/historia/fundo-salao-noite-v1.webp',
  terraco: '/images/historia/fundo-terraco-v1.webp',
  // Capítulo V (14/12/2026)
  caravana: '/images/historia/fundo-caravana-v1.webp',
  caverna: '/images/historia/fundo-caverna-v1.webp',
  serra: '/images/historia/fundo-serra-v1.webp',
  // Capítulos VI a X (14/12/2026): as localidades que abrem nesses capítulos
  costelas: '/images/historia/fundo-costelas-v1.webp',
  rio: '/images/historia/fundo-rio-v1.webp',
  trigal: '/images/historia/fundo-trigal-v1.webp',
  porto: '/images/historia/fundo-porto-v1.webp',
  // Capítulos XI a XV (14/12/2026): o caminho ao norte, a neve de Althor, o Anel e o porão do pós-créditos
  caminho: '/images/historia/fundo-caminho-v1.webp',
  desfiladeiro: '/images/historia/fundo-desfiladeiro-v1.webp',
  althor: '/images/historia/fundo-althor-v1.webp',
  anel: '/images/historia/fundo-anel-v1.webp',
  porao: '/images/historia/fundo-porao-v1.webp',
  // Missões secundárias (14/12/2026)
  capela: '/images/historia/fundo-capela-v1.webp',
  moinho: '/images/historia/fundo-moinho-v1.webp',
  cela: '/images/historia/fundo-cela-v1.webp',
  pinheiro: '/images/historia/fundo-pinheiro-v1.webp',
  cozinha: '/images/historia/fundo-cozinha-v1.webp',
  escritorio: '/images/historia/fundo-escritorio-v1.webp',
  sinais: '/images/historia/fundo-sinais-v1.webp',
  estalagem: '/images/historia/fundo-estalagem-v1.webp',
  cinzas: '/images/historia/fundo-cinzas-v1.webp',
  cascos: '/images/historia/fundo-cascos-v1.webp',
  campo: '/images/historia/fundo-campo-v1.webp',
  padaria: '/images/historia/fundo-padaria-v1.webp',
  raizes: '/images/historia/fundo-raizes-v1.webp',
  celeiro: '/images/historia/fundo-celeiro-v1.webp',
  gruta: '/images/historia/fundo-gruta-v1.webp',
  fonte: '/images/historia/fundo-fonte-v1.webp',
  torre: '/images/historia/fundo-torre-v1.webp',
  hospital: '/images/historia/fundo-hospital-v1.webp',
  colina: '/images/historia/fundo-colina-v1.webp',
  penhasco: '/images/historia/fundo-penhasco-v1.webp',
};
/** Retratos por expressão; a que falta cai no neutro. */
export const IMAGEM_DO_RETRATO: Record<string, Partial<Record<Expressao, string>> & { neutro: string }> = {
  godric: porExpressao('godric', 2),
  vesemir: porExpressao('vesemir', 1),
  edran: porExpressao('edran', 1),
  wren: porExpressao('wren', 1),
  maren: porExpressao('maren', 1),
  alaric: porExpressao('alaric', 1),
  evelyne: porExpressao('evelyne', 1),
  severan: porExpressao('severan', 1),
  nerys: porExpressao('nerys', 1),
  lysenne: porExpressao('lysenne', 1),
  bram: porExpressao('bram', 1),
  brenna: porExpressao('brenna', 1),
  orlan: porExpressao('orlan', 1),
  ingvar: porExpressao('ingvar', 1),
  hugh: porExpressao('hugh', 1),
  ilaria: porExpressao('ilaria', 1),
  dunstan: porExpressao('dunstan', 1),
  tamsyn: porExpressao('tamsyn', 1),
  lucan: porExpressao('lucan', 1),
  // Capítulo V (14/12/2026)
  rhys: porExpressao('rhys', 1),
  aurelian: porExpressao('aurelian', 1),
  corvin: porExpressao('corvin', 1),
  // Capítulos VI a X (14/12/2026)
  teodor: porExpressao('teodor', 1),
  thalvar: porExpressao('thalvar', 1),
  cassian: porExpressao('cassian', 1),
  tobias: porExpressao('tobias', 1),
  piers: porExpressao('piers', 1),
  ilse: porExpressao('ilse', 1),
  odo: porExpressao('odo', 1),
  zofia: porExpressao('zofia', 1),
  // Capítulos XI a XV (14/12/2026)
  konrad: porExpressao('konrad', 1),
  caelith: porExpressao('caelith', 1),
  orruveth: porExpressao('orruveth', 1),
  morvarias: porExpressao('morvarias', 1),
  // Missões secundárias (14/12/2026)
  sacristao: porExpressao('sacristao', 1),
  moleiro: porExpressao('moleiro', 1),
  'irma-do-moleiro': porExpressao('irma-do-moleiro', 1),
  noivo: porExpressao('noivo', 1),
  noiva: porExpressao('noiva', 1),
  prefeito: porExpressao('prefeito', 1),
  carcereiro: porExpressao('carcereiro', 1),
  ajudante: porExpressao('ajudante', 1),
  'mulher-do-pescador': porExpressao('mulher-do-pescador', 1),
  'primo-de-odo': porExpressao('primo-de-odo', 1),
  mascarado: porExpressao('mascarado', 1),
  menestrel: porExpressao('menestrel', 1),
  'soldado-ferido': porExpressao('soldado-ferido', 1),
  pintora: porExpressao('pintora', 1),
  'mensageiro-de-eldervar': porExpressao('mensageiro-de-eldervar', 1),
  escriba: porExpressao('escriba', 1),
  neta: porExpressao('neta', 1),
  pastor: porExpressao('pastor', 1),
  copeira: porExpressao('copeira', 1),
  diretora: porExpressao('diretora', 1),
  padeira: porExpressao('padeira', 1),
  sineira: porExpressao('sineira', 1),
  'chefe-de-trigalva': porExpressao('chefe-de-trigalva', 1),
  'viuva-do-cao': porExpressao('viuva-do-cao', 1),
  estalajadeiro: porExpressao('estalajadeiro', 1),
  credor: porExpressao('credor', 1),
  carroceiro: porExpressao('carroceiro', 1),
  'menina-da-la': porExpressao('menina-da-la', 1),
  professor: porExpressao('professor', 1),
  solva: porExpressao('solva', 1),
  'mestre-de-porto': porExpressao('mestre-de-porto', 1),
  'crianca-marcada': porExpressao('crianca-marcada', 1),
  'clerigo-itinerante': porExpressao('clerigo-itinerante', 1),
  'chefe-da-fronteira': porExpressao('chefe-da-fronteira', 1),
  'viuva-do-moleiro': porExpressao('viuva-do-moleiro', 1),
  'dona-do-terreno': porExpressao('dona-do-terreno', 1),
  'capitao-de-eldervar': porExpressao('capitao-de-eldervar', 1),
  intendente: porExpressao('intendente', 1),
  viuva: porExpressao('viuva', 1),
  'irma-de-enfermaria': porExpressao('irma-de-enfermaria', 1),
  'mercador-de-escamas': porExpressao('mercador-de-escamas', 1),
  'cacador-de-escamas': porExpressao('cacador-de-escamas', 1),
  'mae-do-celeiro': porExpressao('mae-do-celeiro', 1),
  refugiada: porExpressao('refugiada', 1),
  estalajadeira: porExpressao('estalajadeira', 1),
  escrivao: porExpressao('escrivao', 1),
  cartografo: porExpressao('cartografo', 1),
  impressora: porExpressao('impressora', 1),
  contrabandista: porExpressao('contrabandista', 1),
  lavrador: porExpressao('lavrador', 1),
  ansel: porExpressao('ansel', 1),
  danka: porExpressao('danka', 1),
  sinaleiro: porExpressao('sinaleiro', 1),
};

/** Os retratos que têm as 6 expressões, com o nome que `scripts/arte/historia/recortar-expressoes.py` grava. */
function porExpressao(quem: string, versao: number): Record<Expressao, string> {
  return Object.fromEntries(EXPRESSOES.map((e) => [e, `/images/historia/retrato-${quem}-${e}-v${versao}.webp`])) as Record<Expressao, string>;
}

/** Ícones dos pontos em papel (medalhões; `scripts/arte/historia/recortar-icones.py`). */
export const ICONES_DE_PAPEL = ['pessoa', 'examinar', 'porta', 'lugar', 'visto', 'principal', 'missao', 'luta'] as const;
export type NomeDoIcone = (typeof ICONES_DE_PAPEL)[number];
export const IMAGEM_DO_ICONE: Record<NomeDoIcone, string> = Object.fromEntries(
  ICONES_DE_PAPEL.map((n) => [n, `/images/historia/icone-${n}-v1.webp`]),
) as Record<NomeDoIcone, string>;

/** Um medalhão de papel; o tamanho vem do pai. */
export function IconeDePapel({ nome, className = '' }: { nome: NomeDoIcone; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={IMAGEM_DO_ICONE[nome]} alt="" draggable={false} className={`block w-full h-full select-none ${className}`}
      style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.6))' }} />
  );
}

/**
 * O guardião (o jogador) tem um retrato de papel por avatar, com as 6 expressões, redesenhado a partir da arte do avatar
 * (pedido do Yuri em 14/12/2026). A chave é o id do avatar (`barbaro`, `sabio_arcano`...).
 */
export const AVATARES_DO_GUARDIAO = [
  'barbaro', 'cavaleiro', 'feiticeiro', 'bandido', 'profeta', 'samurai', 'berserker', 'colosso', 'vanguarda',
  'bastiao', 'arquimago', 'sabio_arcano', 'duelista', 'assassino', 'inquisidor', 'sacerdote', 'kensei', 'ronin',
] as const;
const RETRATO_DO_GUARDIAO: Record<string, Record<Expressao, string>> = Object.fromEntries(
  AVATARES_DO_GUARDIAO.map((a) => [a, porExpressao(`guardiao-${a.replace('_', '-')}`, 1)]),
);

export function imagemDoRetrato(quem: string, expressao: Expressao = 'neutro', avatar?: string): string | undefined {
  const r = quem === 'guardiao' ? (avatar ? RETRATO_DO_GUARDIAO[avatar] : undefined) : IMAGEM_DO_RETRATO[quem];
  return r ? (r[expressao] ?? r.neutro) : undefined;
}

export function FundoDaHistoria({ fundo, escuro = 0 }: { fundo: string; escuro?: number }) {
  const imagem = IMAGEM_DO_FUNDO[fundo];
  if (imagem) {
    return (
      <div className="absolute inset-0" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imagem} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
        {escuro > 0 && <div className="absolute inset-0" style={{ background: '#000', opacity: escuro }} />}
      </div>
    );
  }
  const Cena = CENAS[fundo] ?? CENAS.floresta;
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="absolute inset-0 w-full h-full" aria-hidden>
      <Cena />
      {escuro > 0 && <rect x={0} y={0} width={160} height={90} fill="#000" opacity={escuro} />}
    </svg>
  );
}

/** Cores dos retratos provisórios (o elenco fica no servidor; aqui só a cor de cada um). */
const COR_DO_RETRATO: Record<string, string> = {
  godric: '#8a6a3b', vesemir: '#4d6b5a', edran: '#6b4a3a', wren: '#b07a4a', maren: '#8a5a6b', dunstan: '#5a5f6b',
  alaric: '#a8893a', brenna: '#8a3b3b', hugh: '#5a4a7a', ilaria: '#c9a85a', evelyne: '#5a3b7a', lysenne: '#7a5a9a',
  orlan: '#3b4a7a', caelith: '#2f3a4a', severan: '#7a2a2a', lucan: '#c9b98a', tamsyn: '#4a5a4a', ingvar: '#3a3a5a',
  nerys: '#5a8a7a', bram: '#8a7a3a', rhys: '#6a8a5a', aurelian: '#d9c98a', corvin: '#5a4a3a', cassian: '#5a2a2a', tobias: '#4a6a8a', konrad: '#4a3a3a', odo: '#4a6a7a', piers: '#7a6a3a', ilse: '#6a3a6a',
  zofia: '#6a4a5a', teodor: '#5a5a5a', tomm: '#4a4a3a', pell: '#7a6a4a', thalvar: '#7a4a2a', danka: '#9aa6b4',
  sineira: '#8a8a9a', estalajadeiro: '#7a5a3a', credor: '#9ab0b8',
  copeira: '#8a6a5a', noiva: '#6a8a9a', noivo: '#5a6a4a', moleiro: '#9a8a6a', 'irma-do-moleiro': '#7a6a8a', menestrel: '#a87a3a',
  ajudante: '#6a5a4a', 'mulher-do-pescador': '#5a7a6a',
  escrivao: '#5a5a7a', viuva: '#7a5a5a', 'clerigo-itinerante': '#b8a878', cartografo: '#4a6a5a', impressora: '#6a4a6a',
  neta: '#8a7a6a', 'primo-de-odo': '#5a7a8a', mascarado: '#d8d0c0', 'irma-de-enfermaria': '#c8c0a8', carcereiro: '#5a4a3a', prefeito: '#7a6a5a',
  carroceiro: '#7a6040', 'menina-da-la': '#c8b898', professor: '#4a4a5a', pastor: '#6a7a4a', 'viuva-do-cao': '#6a5a6a', 'chefe-de-trigalva': '#8a6a3a', lavrador: '#9a8a4a',
  contrabandista: '#5a5a3a', pintora: '#8a5a7a', diretora: '#9a4a3a', 'viuva-do-moleiro': '#7a6a7a', 'dona-do-terreno': '#8a7a5a', 'chefe-da-fronteira': '#6a5a3a', 'cacador-de-escamas': '#4a5a3a', 'mercador-de-escamas': '#a08a4a', 'mestre-de-porto': '#3a4a5a', 'crianca-marcada': '#c8a8a8',
  'mensageiro-de-eldervar': '#6a5a3a', escriba: '#5a5a6a', 'soldado-ferido': '#4a4a3a', 'mae-do-celeiro': '#7a5a4a', refugiada: '#6a6a5a', intendente: '#3a3a4a', 'capitao-de-eldervar': '#7a6a3a', padeira: '#8a6a4a', sacristao: '#5a4a5a', estalajadeira: '#6a5a6a', sinaleiro: '#4a5a7a',
};

/** Retrato provisório: busto em blocos, com a cor do personagem. */
export function RetratoDaHistoria({ quem, nome, lado = 'esquerda', expressao, avatar }: { quem: string; nome: string; lado?: 'esquerda' | 'direita'; expressao?: Expressao; avatar?: string }) {
  const imagem = imagemDoRetrato(quem, expressao, avatar);
  if (imagem) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imagem} alt={nome} draggable={false} className="w-full h-full object-contain object-bottom"
        style={{ transform: lado === 'direita' ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 4px 6px rgba(20,10,30,0.55))' }} />
    );
  }
  const cor = COR_DO_RETRATO[quem] ?? '#5a5a5a';
  const escura = misturar(cor, '#000000', 0.45);
  const pele = quem === 'guardiao' ? '#3a3530' : '#c9a886';
  return (
    <svg viewBox="0 0 24 28" shapeRendering="crispEdges" className="w-full h-full" style={{ transform: lado === 'direita' ? 'scaleX(-1)' : undefined }} role="img" aria-label={nome}>
      <rect x={3} y={18} width={18} height={10} fill={cor} />
      <rect x={3} y={18} width={18} height={2} fill={escura} />
      <rect x={10} y={16} width={4} height={3} fill={misturar(pele, '#000000', 0.2)} />
      <rect x={7} y={6} width={10} height={11} fill={pele} />
      <rect x={6} y={4} width={12} height={4} fill={escura} />
      <rect x={6} y={6} width={2} height={8} fill={escura} />
      <rect x={16} y={6} width={2} height={6} fill={escura} />
      <rect x={9} y={11} width={2} height={1} fill="#1a120b" />
      <rect x={13} y={11} width={2} height={1} fill="#1a120b" />
    </svg>
  );
}
