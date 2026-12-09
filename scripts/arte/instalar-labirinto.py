#!/usr/bin/env python3
"""Instala os ícones PROVISÓRIOS do Labirinto das Raízes (scripts/arte/labirinto.px.js) em public/images/labirinto/icones/.
Uso: python3 scripts/arte/instalar-labirinto.py <pasta de saída do pxl build>
sala_<tipo>.png -> sala-<tipo>.webp · item_<id>.png -> item-<id>.webp · bencao_<id>.png -> bencao-<id>.webp (sem perda)."""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DESTINO = os.path.join(RAIZ, 'public/images/labirinto/icones')
origem = sys.argv[1]
os.makedirs(DESTINO, exist_ok=True)
pastas = [os.path.join(origem, p) for p in ('sprites', '')]
for pasta in pastas:
    if not os.path.isdir(pasta): continue
    for f in sorted(os.listdir(pasta)):
        if f.endswith('.png') and f.split('_')[0] in ('sala', 'item', 'bencao'):
            nome = f[:-4].replace('_', '-', 1)
            Image.open(os.path.join(pasta, f)).convert('RGBA').save(os.path.join(DESTINO, nome + '.webp'), lossless=True, method=6)
            print(nome)
    break
