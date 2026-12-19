#!/usr/bin/env python3
"""Instala os ícones PROVISÓRIOS da Escada do Crescimento (scripts/arte/escada.px.js) em src/assets/images/eventos/.
Uso: python3 scripts/arte/instalar-escada.py <pasta de saída do pxl build>
escada_<nome>.png -> escada-<nome>.webp (sem perda)."""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DESTINO = os.path.join(RAIZ, 'src/assets/images/eventos')
pasta = os.path.join(sys.argv[1], 'sprites')
for f in sorted(os.listdir(pasta)):
    if f.startswith('escada_') and f.endswith('.png'):
        nome = f[:-4].replace('_', '-')
        Image.open(os.path.join(pasta, f)).convert('RGBA').save(os.path.join(DESTINO, nome + '.webp'), lossless=True, method=6)
        print(nome)
