#!/usr/bin/env python3
"""Converte os PNGs de scripts/arte/pixelar-monstros.cjs (retrato-<id>.png e icone-<id>.png) em webp sem perdas e instala em public/images/cacada/{retratos,criaturas}.
Uso: python3 scripts/arte/instalar-monstros.py <pasta-com-os-png> id1 id2 ..."""
import os, sys
from PIL import Image
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pasta, ids = sys.argv[1], sys.argv[2:]
for i in ids:
    Image.open(f'{pasta}/retrato-{i}.png').convert('RGBA').save(f'{raiz}/public/images/cacada/retratos/{i}.webp', 'WEBP', lossless=True, quality=100)
    Image.open(f'{pasta}/icone-{i}.png').convert('RGBA').save(f'{raiz}/public/images/cacada/criaturas/{i}.webp', 'WEBP', lossless=True, quality=100)
    print('ok', i)
