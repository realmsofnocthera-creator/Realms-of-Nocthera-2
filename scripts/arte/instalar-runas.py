#!/usr/bin/env python3
"""Instala os ícones PROVISÓRIOS das Runas (scripts/arte/runas.px.js) em public/images/runas/.
Uso: python3 scripts/arte/instalar-runas.py <pasta de saída do pxl build>
runa_<nome>.png -> runa-<nome>.webp (sem perda)."""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DESTINO = os.path.join(RAIZ, 'public/images/runas')
origem = os.path.join(sys.argv[1], 'sprites')
os.makedirs(DESTINO, exist_ok=True)
for f in sorted(os.listdir(origem)):
    if f.endswith('.png') and f.startswith('runa_'):
        nome = f[:-4].replace('_', '-', 1)
        Image.open(os.path.join(origem, f)).convert('RGBA').save(os.path.join(DESTINO, nome + '.webp'), lossless=True, method=6)
        print(nome)
