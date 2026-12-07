#!/usr/bin/env python3
"""Instala a arte PROVISÓRIA do Poço e das Runas (scripts/arte/poco.px.js e poco-efeitos.px.js).
Uso: python3 scripts/arte/instalar-poco.py <saída do poco.px.js> <saída do poco-efeitos.px.js>
  carta_<id>.png          -> public/images/poco/cartas/<id>.webp
  caixa-runa[_aberta].png -> public/images/poco/caixa-runa[-aberta].webp
  moldura_<raridade>.png  -> public/images/runas/moldura-<raridade>.webp
  efeito_<id>.png         -> public/images/runas/efeitos/<id>.webp"""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def salvar(origem, destino):
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    Image.open(origem).convert('RGBA').save(destino, lossless=True, method=6)
    print(os.path.relpath(destino, RAIZ))


principal = os.path.join(sys.argv[1], 'sprites')
for f in sorted(os.listdir(principal)):
    if not f.endswith('.png'):
        continue
    nome = f[:-4]
    origem = os.path.join(principal, f)
    if nome.startswith('carta_'):
        salvar(origem, os.path.join(RAIZ, 'public/images/poco/cartas', nome[6:] + '.webp'))
    elif nome.startswith('caixa-runa'):
        salvar(origem, os.path.join(RAIZ, 'public/images/poco', nome.replace('_', '-') + '.webp'))
    elif nome.startswith('moldura_'):
        salvar(origem, os.path.join(RAIZ, 'public/images/runas', 'moldura-' + nome[8:] + '.webp'))

efeitos = os.path.join(sys.argv[2], 'sprites')
for f in sorted(os.listdir(efeitos)):
    if f.startswith('efeito_') and f.endswith('.png'):
        salvar(os.path.join(efeitos, f), os.path.join(RAIZ, 'public/images/runas/efeitos', f[7:-4] + '.webp'))
