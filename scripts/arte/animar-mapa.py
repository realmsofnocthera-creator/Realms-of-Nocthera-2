#!/usr/bin/env python3
"""Transforma o vídeo ambiente do ElevenLabs (9:16, ~6 s) e a capa 2:3 do mapa nos arquivos do jogo (arte provisória de 02/12/2026):
 - capa 1024 x 1536 pixelada (pixels de 4 x 4, paleta limitada);
 - vídeo 1024 x 1536 a 12 quadros por segundo, sem áudio, em AV1 e H.264 (como os mapas do Yuri), com ida e volta (ping-pong) para o loop não dar salto.
O vídeo cobre o centro da capa (9:16 é mais estreito que 2:3); as faixas laterais ficam paradas, da capa.
Uso: python3 scripts/arte/animar-mapa.py <capa.png> <video.mp4> <numero-da-estrela> [versao=1] [cores=72]"""
import os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageEnhance

capa, video, n = sys.argv[1], sys.argv[2], sys.argv[3]
versao = sys.argv[4] if len(sys.argv) > 4 else '1'
cores = int(sys.argv[5]) if len(sys.argv) > 5 else 72
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L, A, P = 1024, 1536, 4  # tamanho do mapa e do pixel
VL = 864  # largura do vídeo dentro do mapa (9:16 na altura de 1536)

im = Image.open(capa).convert('RGB')
im = ImageEnhance.Color(im).enhance(1.12).resize((L // P, A // P), Image.LANCZOS)
q = im.quantize(colors=cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
base = q.convert('RGB').resize((L, A), Image.NEAREST)
base.save(f'{raiz}/public/images/cacada/cenario-{n}.webp', 'WEBP', quality=88, method=6)

tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', 'fps=12', '-an', f'{tmp}/q%04d.png'], check=True)
quadros = sorted(f for f in os.listdir(tmp) if f.startswith('q'))
x0 = (L - VL) // 2
saida = []
for f in quadros:
    v = Image.open(f'{tmp}/{f}').convert('RGB')
    v = ImageEnhance.Color(v).enhance(1.12).resize((VL // P, A // P), Image.LANCZOS)
    v = v.quantize(palette=q, dither=Image.Dither.NONE).convert('RGB').resize((VL, A), Image.NEAREST)
    quadro = base.copy(); quadro.paste(v, (x0, 0)); saida.append(quadro)
seq = saida + saida[-2:0:-1]  # ida e volta
os.makedirs(f'{tmp}/s', exist_ok=True)
for i, s in enumerate(seq): s.save(f'{tmp}/s/f{i:04d}.png')
ent = ['-framerate', '12', '-i', f'{tmp}/s/f%04d.png']
dest = f'{raiz}/public/videos/cacada'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-an', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', os.environ.get('CRF264', '37'), '-preset', 'slow', '-movflags', '+faststart', f'{dest}/mapa-{n}-v{versao}.h264.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ent, '-an', '-c:v', 'libsvtav1', '-crf', os.environ.get('CRFAV1', '36'), '-preset', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{dest}/mapa-{n}-v{versao}.av1.mp4'], check=True)
shutil.rmtree(tmp)
for e in ('h264', 'av1'):
    p = f'{dest}/mapa-{n}-v{versao}.{e}.mp4'; print(p, os.path.getsize(p) // 1024, 'KB')
print('capa', os.path.getsize(f'{raiz}/public/images/cacada/cenario-{n}.webp') // 1024, 'KB')
