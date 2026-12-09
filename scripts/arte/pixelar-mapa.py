#!/usr/bin/env python3
"""Pixela a capa de um mapa da Caçada (imagem 2:3 do ElevenLabs) para o 1024 x 1536 dos mapas do Yuri: pixels de 4 x 4 e paleta limitada (arte provisória de 02/12/2026).
Uso: python3 scripts/arte/pixelar-mapa.py <entrada.png> <saida.webp> [cores=72]"""
import sys
from PIL import Image, ImageEnhance
ent, sai = sys.argv[1], sys.argv[2]
cores = int(sys.argv[3]) if len(sys.argv) > 3 else 72
im = Image.open(ent).convert('RGB')
im = ImageEnhance.Color(im).enhance(1.12)
im = im.resize((256, 384), Image.LANCZOS)
im = im.quantize(colors=cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
im = im.resize((1024, 1536), Image.NEAREST)
im.save(sai, 'WEBP', quality=88, method=6)
