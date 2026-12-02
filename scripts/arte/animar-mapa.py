#!/usr/bin/env python3
"""Anima por CÓDIGO, quadro a quadro, os mapas da Caçada da 10★ à 12★ (arte provisória de 02/12/2026; sem vídeo de IA, decidido pelo Yuri).
Parte da capa já pixelada (public/images/cacada/cenario-N.webp, 1024 x 1536, pixels de 4 x 4) e gera 96 quadros a 12 por segundo (8 s):
 - brilhos que pulam (chamas, runas, fendas, sóis), por máscara de cor, cada ponto com a sua fase;
 - partículas (esporos, brasas, poeira, penas) que sobem ou descem e dão a volta: o caminho de cada uma fecha em ciclos inteiros, então o loop não tem salto.
Saída: public/videos/cacada/mapa-N-vV.{av1,h264}.mp4 (sem áudio, 12 fps, como os mapas do Yuri).
Uso: python3 scripts/arte/animar-mapa.py <10|11|12> [versao=2]"""
import math, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image

n = int(sys.argv[1]); versao = sys.argv[2] if len(sys.argv) > 2 else '2'
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS, SEG = 12, 8
Q = FPS * SEG          # quadros
PX = 4                 # pixel do mapa
gl, ga = 1024 // PX, 1536 // PX

cena = np.asarray(Image.open(f'{raiz}/public/images/cacada/cenario-{n}.webp').convert('RGB'), dtype=np.float32)
base = cena[PX // 2::PX, PX // 2::PX][:ga, :gl].copy()  # 384 x 256
r, g, b = base[..., 0], base[..., 1], base[..., 2]
lum = (r + g + b) / 3
rng = np.random.default_rng(1000 + n)
# fase de cada ponto: ruído suave (para os brilhos não baterem todos juntos)
ruido = rng.random((ga // 8 + 2, gl // 8 + 2))
fase = np.asarray(Image.fromarray((ruido * 255).astype(np.uint8)).resize((gl, ga), Image.BICUBIC), dtype=np.float32) / 255 * 2 * math.pi

# cada brilho: máscara, ciclos por loop (inteiro), amplitude (fração de brilho a mais), cor de realce
CONFIG = {
    10: dict(
        brilhos=[((g > r + 20) & (g > 90), 2, 0.55, (120, 255, 200)),            # fungos e musgo bioluminescentes
                 ((r > 140) & (g < 140) & (b < 90), 3, 0.45, (255, 150, 50))],      # fendas de brasa no chão
        particulas=[dict(qtd=70, cor=(140, 255, 210), voltas=1, sobe=True, tam=1, balanco=5, brilho=1.0),
                    dict(qtd=34, cor=(255, 170, 70), voltas=2, sobe=True, tam=1, balanco=3, brilho=1.0)]),
    11: dict(
        brilhos=[((b > 190) & (r < 200) & (lum > 150), 4, 0.5, (150, 200, 255)),    # chamas azuis dos braseiros
                 ((r > 150) & (g > 110) & (b < 120), 2, 0.4, (255, 220, 120))],     # runas e detalhes dourados
        particulas=[dict(qtd=60, cor=(200, 220, 255), voltas=1, sobe=True, tam=1, balanco=4, brilho=0.9),
                    dict(qtd=24, cor=(255, 225, 140), voltas=2, sobe=True, tam=1, balanco=3, brilho=1.0)]),
    12: dict(
        brilhos=[((r > 190) & (g > 140) & (b < 140), 2, 0.3, (255, 220, 120)),      # fendas e fios de ouro no mármore
                 (lum > 215, 3, 0.25, (255, 255, 235))],                             # os sóis pálidos
        particulas=[dict(qtd=64, cor=(255, 200, 100), voltas=1, sobe=True, tam=1, balanco=5, brilho=1.0),
                    dict(qtd=16, cor=(250, 248, 235), voltas=1, sobe=False, tam=2, balanco=9, brilho=1.0)]),   # penas caindo
}[n]

def quadro(t):
    f = base.copy()
    for mascara, ciclos, amp, cor in CONFIG['brilhos']:
        k = 0.5 + 0.5 * np.sin(2 * math.pi * ciclos * t / Q + fase)   # 0..1
        peso = (mascara * amp * k)[..., None]
        f = f * (1 + peso * 0.55) + np.array(cor, dtype=np.float32) * peso * 0.25
    for i, p in enumerate(PARTS):
        pass
    for p in PARTS:
        ang = 2 * math.pi * t / Q
        dy = (p['y0'] + (-1 if p['sobe'] else 1) * p['voltas'] * ga * t / Q) % ga
        x = p['x0'] + p['balanco'] * math.sin(p['ciclos_b'] * ang + p['fb'])
        tw = 0.55 + 0.45 * math.sin(p['ciclos_t'] * ang + p['ft'])
        cx, cy = int(round(x)) % gl, int(dy)
        for ddx in range(p['tam']):
            for ddy in range(p['tam']):
                xx, yy = (cx + ddx) % gl, (cy + ddy) % ga
                f[yy, xx] = f[yy, xx] * (1 - tw * p['brilho']) + np.array(p['cor'], dtype=np.float32) * tw * p['brilho']
        # halo de 1 ponto, mais fraco
        for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            xx, yy = (cx + ox) % gl, (cy + oy) % ga
            f[yy, xx] = f[yy, xx] * (1 - 0.18 * tw) + np.array(p['cor'], dtype=np.float32) * 0.18 * tw
    return np.clip(f, 0, 255).astype(np.uint8)

PARTS = []
for spec in CONFIG['particulas']:
    for _ in range(spec['qtd']):
        PARTS.append(dict(spec, x0=rng.random() * gl, y0=rng.random() * ga, fb=rng.random() * 2 * math.pi, ft=rng.random() * 2 * math.pi,
                          ciclos_b=int(rng.integers(1, 3)), ciclos_t=int(rng.integers(2, 5))))

tmp = tempfile.mkdtemp()
for t in range(Q):
    Image.fromarray(quadro(t)).resize((1024, 1536), Image.NEAREST).save(f'{tmp}/f{t:04d}.png')
ent = ['-framerate', str(FPS), '-i', f'{tmp}/f%04d.png']
dest = f'{raiz}/public/videos/cacada'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-an', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', os.environ.get('CRF264', '30'), '-preset', 'slow', '-movflags', '+faststart', f'{dest}/mapa-{n}-v{versao}.h264.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-an', '-c:v', 'libsvtav1', '-crf', os.environ.get('CRFAV1', '36'), '-preset', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{dest}/mapa-{n}-v{versao}.av1.mp4'], check=True)
if os.environ.get('GUARDAR_QUADROS'):
    for t in (0, 24, 48):
        shutil.copy(f'{tmp}/f{t:04d}.png', f'{os.environ["GUARDAR_QUADROS"]}/mapa{n}-q{t}.png')
shutil.rmtree(tmp)
for e in ('h264', 'av1'):
    p = f'{dest}/mapa-{n}-v{versao}.{e}.mp4'; print(p, os.path.getsize(p) // 1024, 'KB')
