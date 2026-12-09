#!/usr/bin/env python3
"""Instala os ícones PROVISÓRIOS da Árvore dos Caminhos (scripts/arte/arvore.px.js) em public/images/arvore/.
Uso: python3 scripts/arte/instalar-arvore.py <pasta de saída do pxl build>
no_<tipo>.png -> no-<tipo>.webp · g_<glifo>.png -> g-<glifo>.webp (sem perda)."""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DESTINO = os.path.join(RAIZ, 'public/images/arvore')
origem = os.path.join(sys.argv[1], 'sprites')
os.makedirs(DESTINO, exist_ok=True)
for f in sorted(os.listdir(origem)):
    if f.endswith('.png') and f.split('_')[0] in ('no', 'g'):
        nome = f[:-4].replace('_', '-', 1)
        Image.open(os.path.join(origem, f)).convert('RGBA').save(os.path.join(DESTINO, nome + '.webp'), lossless=True, method=6)
        print(nome)
