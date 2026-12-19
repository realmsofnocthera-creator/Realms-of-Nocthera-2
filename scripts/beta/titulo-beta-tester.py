#!/usr/bin/env python3
"""
A faixa do título Beta Tester (19/12/2026), feita por código a pedido do Yuri: 176 x 48 como as outras (`public/images/titulos/<id>.webp`),
o medalhão à esquerda (um β dourado) e a barra escura, sem texto (o nome é desenhado pelo `FaixaDoTitulo`). Provisória até o Yuri mandar a final.
Uso: python3 scripts/beta/titulo-beta-tester.py
"""
import math
from PIL import Image

W, H = 176, 48
C = {
    'k': (13, 10, 20, 255),      # contorno
    'f1': (111, 224, 209, 255),  # moldura clara
    'f2': (46, 150, 146, 255),   # moldura
    'f3': (22, 88, 92, 255),     # moldura escura
    'b1': (10, 20, 26, 255),     # barra
    'b2': (14, 30, 36, 255),
    'tr': (30, 78, 82, 255),     # tracejado
    'm1': (22, 62, 70, 255),     # fundo do medalhão (borda)
    'm2': (12, 36, 44, 255),     # centro
    'g1': (255, 226, 130, 255),  # ouro claro
    'g2': (222, 170, 62, 255),   # ouro
    'g3': (150, 96, 30, 255),    # ouro escuro
    'r': (226, 88, 94, 255),     # canto
}
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
px = im.load()


def p(x, y, c):
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = C[c]


def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            p(x, y, c)


# a barra: contorno, moldura em 3 tons, interior com um degradê leve e o tracejado
rect(34, 5, 168, 42, 'k')
rect(35, 6, 167, 41, 'f3')
rect(35, 6, 167, 7, 'f1')
rect(35, 8, 167, 8, 'f2')
rect(35, 40, 167, 41, 'f2')
rect(35, 39, 167, 39, 'f3')
rect(165, 8, 167, 39, 'f2')
rect(36, 10, 164, 37, 'k')
for y in range(11, 37):
    rect(37, y, 163, y, 'b2' if y < 24 else 'b1')
for x in range(40, 162, 6):
    p(x, 13, 'tr'); p(x + 1, 13, 'tr')
    p(x, 34, 'tr'); p(x + 1, 34, 'tr')
p(162, 11, 'r'); p(162, 36, 'r')
# a ponta da direita
rect(168, 18, 171, 29, 'k')
rect(169, 19, 170, 28, 'g2')
rect(169, 19, 169, 28, 'g1')
for y in (21, 24, 27):
    p(170, y, 'g3')

# o medalhão: um disco com moldura dourada e verde
cx, cy = 24, 24
for y in range(H):
    for x in range(W):
        d = math.hypot(x - cx + 0.5, y - cy + 0.5)
        if d <= 21:
            p(x, y, 'k')
        if d <= 20:
            p(x, y, 'f3')
        if d <= 19 and (x - cx) + (y - cy) < 0:
            p(x, y, 'f1')
        elif d <= 19:
            p(x, y, 'f2')
        if d <= 16:
            p(x, y, 'k')
        if d <= 15:
            p(x, y, 'm1' if d > 9 else 'm2')

# o β
BETA = [
    '..####....',
    '.######...',
    '.##..###..',
    '.##..###..',
    '.##.###...',
    '.#####....',
    '.######...',
    '.##..###..',
    '.##...###.',
    '.##...###.',
    '.##..###..',
    '.#######..',
    '.######...',
    '.##.......',
    '.##.......',
    '.##.......',
]
ox, oy = cx - 5, cy - 8
for j, row in enumerate(BETA):
    for i, ch in enumerate(row):
        if ch == '#':
            p(ox + i + 1, oy + j + 1, 'g3')  # sombra
for j, row in enumerate(BETA):
    for i, ch in enumerate(row):
        if ch == '#':
            p(ox + i, oy + j, 'g1' if i < 4 and j < 11 else 'g2')
# faíscas
for (sx, sy) in ((11, 13), (37, 15), (35, 36)):
    p(sx, sy, 'g1'); p(sx - 1, sy, 'g2'); p(sx + 1, sy, 'g2'); p(sx, sy - 1, 'g2'); p(sx, sy + 1, 'g2')

im.save('public/images/titulos/beta-tester.webp', lossless=True)
print('ok')
