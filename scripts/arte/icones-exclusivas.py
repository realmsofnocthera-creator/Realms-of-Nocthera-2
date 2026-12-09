#!/usr/bin/env python3
"""
Ícones das 20 habilidades exclusivas dos conjuntos 10★, 11★ e 12★ (Grau II), desenhados por código (decidido pelo Yuri em 02/12/2026).
Reaproveita o escudo dos ícones comuns (resistencia-a-fogo.webp): troca o miolo por um emblema desenhado numa grade de 24x24 (cada
pixel vira 3x3) e tinge a moldura pela raridade (Mítico = vermelho, Divino = branco-pérola com dourado).
Uso: python3 scripts/arte/icones-exclusivas.py   (grava em src/assets/images/forja/habilidades/<id>.webp, 128x128)
Arte PROVISÓRIA até o Yuri mandar a final.
"""
import os, math
from PIL import Image, ImageDraw, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PASTA = os.path.join(RAIZ, 'src/assets/images/forja/habilidades')
G = 24  # grade do emblema
ESC = 3

def hx(s):
    s = s.lstrip('#')
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

class T:
    def __init__(self):
        self.im = Image.new('RGBA', (G, G), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def poly(self, pts, c): self.d.polygon(pts, fill=hx(c))
    def rect(self, x0, y0, x1, y1, c): self.d.rectangle([x0, y0, x1, y1], fill=hx(c))
    def ell(self, x0, y0, x1, y1, c): self.d.ellipse([x0, y0, x1, y1], fill=hx(c))
    def line(self, pts, c, w=1): self.d.line(pts, fill=hx(c), width=w)
    def px(self, x, y, c): self.d.point((x, y), fill=hx(c))
    def arc(self, box, a0, a1, c, w=1): self.d.arc(box, a0, a1, fill=hx(c), width=w)

# ---------- emblemas (cada um recebe um T de 24x24) ----------
def casca(t):  # Gravoskar: casco de placas de pedra
    t.poly([(12, 2), (20, 6), (20, 16), (12, 21), (4, 16), (4, 6)], '#6b5a48')
    t.poly([(12, 4), (18, 7), (18, 15), (12, 19), (6, 15), (6, 7)], '#8a7560')
    t.line([(12, 4), (12, 19)], '#4a3d30'); t.line([(6, 8), (18, 8)], '#4a3d30'); t.line([(6, 14), (18, 14)], '#4a3d30')
    t.poly([(7, 8), (11, 8), (11, 5), (8, 6)], '#b09a80'); t.px(14, 10, '#c8b498'); t.px(15, 10, '#c8b498')
def brasa(t):  # Nythralis: brasa de fogo com núcleo sombrio
    t.poly([(12, 2), (17, 9), (19, 15), (16, 20), (8, 20), (5, 15), (7, 9), (9, 11)], '#d9481c')
    t.poly([(12, 6), (16, 12), (16, 17), (12, 20), (8, 17), (9, 12)], '#ff9a2e')
    t.ell(9, 12, 15, 19, '#3a1650'); t.ell(10, 14, 14, 18, '#7a3fb0'); t.px(12, 15, '#e8c8ff')
def veu(t):  # Umbrakhaan: capuz sombrio, olhos acesos
    t.poly([(12, 2), (18, 7), (20, 21), (4, 21), (6, 7)], '#3a2a5c')
    t.poly([(12, 4), (16, 8), (17, 20), (7, 20), (8, 8)], '#241a40')
    t.ell(8, 9, 16, 17, '#0e0a1c')
    t.rect(9, 12, 10, 13, '#c06bff'); t.rect(14, 12, 15, 13, '#c06bff'); t.px(9, 12, '#f0d4ff'); t.px(14, 12, '#f0d4ff')
def fome(t):  # Morthalak: boca de presas, podridão escarlate
    t.ell(3, 5, 20, 19, '#8e1522')
    t.ell(5, 8, 18, 17, '#2a0610')
    for x in (6, 9, 12, 15): t.poly([(x, 8), (x + 2, 8), (x + 1, 12)], '#f2e6d0')
    for x in (7, 10, 13): t.poly([(x, 17), (x + 2, 17), (x + 1, 13)], '#f2e6d0')
    t.px(11, 15, '#e0344a'); t.px(12, 15, '#e0344a'); t.px(10, 19, '#e0344a'); t.px(10, 20, '#e0344a')
def sentenca(t):  # Aurelhion: espada sagrada para baixo com halo
    t.arc([3, 2, 20, 12], 200, 340, '#ffe38a', 2)
    t.rect(11, 5, 12, 19, '#e8eefc'); t.rect(10, 5, 10, 18, '#aab8d8')
    t.poly([(10, 19), (13, 19), (11, 22)], '#e8eefc')
    t.rect(6, 7, 17, 8, '#f2c340'); t.rect(11, 3, 12, 4, '#f2c340'); t.px(11, 7, '#fff2b0')
def teia(t):  # Nhyssara: teia de gelo
    for a in range(0, 360, 45):
        x = 11.5 + 9.5 * math.cos(math.radians(a)); y = 11.5 + 9.5 * math.sin(math.radians(a))
        t.line([(11.5, 11.5), (x, y)], '#8fe3ff')
    for r in (3.5, 6.5, 9):
        pts = [(11.5 + r * math.cos(math.radians(a)), 11.5 + r * math.sin(math.radians(a))) for a in range(0, 360, 45)]
        t.line(pts + [pts[0]], '#d6f6ff')
    t.ell(10, 10, 13, 13, '#ffffff')
def tempestade(t):  # Veyranthor: nuvem e raio
    t.ell(3, 3, 12, 11, '#4a4f7a'); t.ell(8, 2, 19, 11, '#5a5f90'); t.ell(13, 5, 21, 12, '#4a4f7a'); t.rect(5, 8, 19, 11, '#5a5f90')
    t.poly([(13, 8), (8, 15), (12, 15), (9, 22), (17, 12), (13, 12), (15, 8)], '#ffd83a')
    t.poly([(13, 9), (10, 14), (13, 14), (11, 19), (15, 12), (12, 12)], '#fff5a8')
def coroa(t):  # Valdrakhor: coroa com redemoinho de vento
    t.poly([(4, 18), (4, 7), (8, 12), (12, 5), (16, 12), (20, 7), (20, 18)], '#e0b43a')
    t.rect(4, 17, 19, 20, '#b8892a'); t.rect(4, 17, 19, 17, '#f4d56a')
    for x in (4, 12, 20): t.ell(x - 1, 3 if x == 12 else 5, x + 1, 5 if x == 12 else 7, '#7ee0c0')
    t.px(8, 14, '#7ee0c0'); t.px(16, 14, '#7ee0c0'); t.px(12, 14, '#c8fff0')
    t.arc([1, 9, 8, 22], 120, 260, '#bff5e6', 1); t.arc([16, 9, 23, 22], 280, 60, '#bff5e6', 1)
def asas(t):  # Seraphyel: asas com chama sagrada
    t.poly([(11, 14), (2, 5), (3, 12), (1, 14), (4, 16), (3, 19), (8, 18)], '#f4f1e8')
    t.poly([(12, 14), (21, 5), (20, 12), (22, 14), (19, 16), (20, 19), (15, 18)], '#f4f1e8')
    t.poly([(10, 14), (4, 8), (5, 13), (4, 16), (8, 16)], '#c8d0e8'); t.poly([(13, 14), (19, 8), (18, 13), (19, 16), (15, 16)], '#c8d0e8')
    t.poly([(12, 5), (15, 11), (14, 17), (12, 19), (10, 17), (9, 11)], '#ff7a22'); t.poly([(12, 9), (13, 13), (12, 17), (11, 13)], '#ffe27a')
def forja(t):  # Kragmoor: bigorna com brasa
    t.poly([(3, 9), (20, 9), (18, 12), (14, 13), (14, 17), (18, 19), (18, 21), (6, 21), (6, 19), (10, 17), (10, 13), (6, 12)], '#6a7280')
    t.rect(3, 8, 20, 10, '#9aa3b2'); t.rect(7, 20, 17, 21, '#4a525e'); t.rect(4, 8, 8, 8, '#d0d6e0')
    t.poly([(8, 7), (11, 2), (13, 5), (15, 3), (16, 7)], '#ff8a1e'); t.poly([(10, 7), (12, 4), (14, 7)], '#ffe27a')
def olhar(t):  # Ishvaleth: olho sombrio com maldição
    t.poly([(1, 12), (6, 6), (12, 4), (18, 6), (23, 12), (18, 18), (12, 20), (6, 18)], '#2a1448')
    t.poly([(3, 12), (7, 8), (12, 6), (17, 8), (21, 12), (17, 16), (12, 18), (7, 16)], '#e9dcff')
    t.ell(8, 8, 16, 16, '#8a2fd0'); t.ell(10, 10, 14, 14, '#12061e'); t.px(9, 9, '#ffffff'); t.px(10, 9, '#ffffff')
def mare(t):  # Thyrmakar: onda com raio
    t.poly([(1, 20), (1, 14), (4, 9), (9, 7), (13, 9), (11, 11), (14, 13), (19, 12), (22, 15), (22, 20)], '#2a7fd0')
    t.poly([(3, 20), (3, 16), (6, 12), (10, 11), (13, 14), (17, 15), (20, 17), (20, 20)], '#5ab4f0')
    t.line([(3, 17), (8, 14), (12, 17), (16, 17), (20, 19)], '#d6f0ff')
    t.poly([(15, 1), (11, 9), (14, 9), (12, 15), (18, 7), (15, 7), (17, 1)], '#ffe03a')
def monte(t):  # Vhorgrim: montanha com ponta de neve e relva
    t.poly([(1, 20), (9, 7), (13, 13), (16, 9), (23, 20)], '#7a6a58'); t.poly([(9, 7), (13, 13), (9, 20), (1, 20)], '#968470')
    t.poly([(9, 7), (11, 10), (9, 11), (7, 10)], '#f4f4f4'); t.poly([(16, 9), (18, 12), (16, 12), (14, 12)], '#f4f4f4')
    t.rect(1, 20, 23, 21, '#4e7a3a'); t.px(5, 19, '#6aa850'); t.px(19, 19, '#6aa850')
def veus(t):  # Nyxarael: véus sombrios, gota de veneno
    for i, c in enumerate(['#1c4a52', '#2a6a70', '#3a8a8c']):
        t.arc([2 + i, 2 + i * 2, 21 - i, 18 + i * 2], 20, 160, c, 3)
    t.line([(4, 4), (4, 14)], '#1c4a52', 2); t.line([(19, 4), (19, 14)], '#1c4a52', 2)
    t.poly([(12, 9), (15, 15), (12, 20), (9, 15)], '#5fd04a'); t.px(11, 14, '#d8ffc8'); t.px(11, 15, '#d8ffc8')
def geada(t):  # Cryshanth: floco de gelo
    for a in (0, 60, 120):
        x = 11.5 + 10 * math.cos(math.radians(a)); y = 11.5 + 10 * math.sin(math.radians(a))
        x2 = 11.5 - 10 * math.cos(math.radians(a)); y2 = 11.5 - 10 * math.sin(math.radians(a))
        t.line([(x, y), (x2, y2)], '#bfeaff', 2)
    for a in range(0, 360, 60):
        for r in (6, 8):
            cx = 11.5 + r * math.cos(math.radians(a)); cy = 11.5 + r * math.sin(math.radians(a))
            for da in (-35, 35):
                ex = cx + 3 * math.cos(math.radians(a + da)); ey = cy + 3 * math.sin(math.radians(a + da))
                t.line([(cx, cy), (ex, ey)], '#8fd8ff')
    t.ell(9, 9, 14, 14, '#ffffff')
def instante(t):  # Zhallurex: ampulheta com vento
    t.rect(5, 2, 18, 3, '#d9b04a'); t.rect(5, 20, 18, 21, '#d9b04a')
    t.poly([(6, 4), (17, 4), (13, 11), (17, 19), (6, 19), (10, 11)], '#cfe9f0')
    t.poly([(8, 5), (15, 5), (12, 10), (11, 10)], '#f0c850'); t.poly([(8, 18), (15, 18), (12, 14), (11, 14)], '#f0c850')
    t.rect(11, 11, 12, 13, '#f0c850'); t.arc([0, 6, 7, 18], 90, 270, '#9fe8c8', 1); t.arc([16, 6, 23, 18], 270, 90, '#9fe8c8', 1)
def cobranca(t):  # Morgaroth: lâmina sangrenta
    t.poly([(17, 2), (20, 5), (9, 16), (7, 14)], '#dfe3ea'); t.poly([(17, 2), (20, 5), (18, 5)], '#ffffff')
    t.poly([(3, 15), (8, 20), (6, 22), (2, 18)], '#6a3a24'); t.rect(5, 13, 10, 15, '#b8892a')
    t.poly([(12, 13), (14, 17), (12, 19), (10, 17)], '#d01830'); t.px(12, 16, '#ff6a7a')
    t.poly([(18, 12), (20, 16), (18, 18), (16, 16)], '#a01020'); t.poly([(6, 6), (8, 9), (6, 11), (4, 9)], '#7a0e1c')
def coro(t):  # Elythrael: estrela sagrada com ondas de som
    t.poly([(12, 4), (14, 10), (20, 12), (14, 14), (12, 20), (10, 14), (4, 12), (10, 10)], '#fff0a8')
    t.poly([(12, 7), (13, 11), (17, 12), (13, 13), (12, 17), (11, 13), (7, 12), (11, 11)], '#ffffff')
    t.arc([0, 0, 23, 23], 150, 210, '#ffd86a', 1); t.arc([0, 0, 23, 23], 330, 30, '#ffd86a', 1)
    t.arc([3, 3, 20, 20], 160, 200, '#f2e6b8', 1); t.arc([3, 3, 20, 20], 340, 20, '#f2e6b8', 1)
def ruina(t):  # Drazhkorath: torre partida em chamas
    t.poly([(7, 21), (7, 9), (9, 9), (9, 7), (11, 7), (11, 9), (13, 12), (14, 8), (16, 8), (16, 21)], '#7a7f8c')
    t.poly([(8, 21), (8, 10), (11, 10), (12, 14), (12, 21)], '#a0a6b4'); t.rect(10, 15, 11, 17, '#2a2e38')
    t.poly([(12, 2), (16, 8), (15, 12), (12, 13), (10, 9), (11, 6)], '#e0501c'); t.poly([(12, 6), (14, 9), (12, 12), (11, 9)], '#ffc84a')
    t.px(4, 20, '#7a7f8c'); t.px(19, 20, '#7a7f8c'); t.px(18, 19, '#7a7f8c'); t.px(5, 19, '#a0a6b4')
def julgamento(t):  # Ozrakhael: balança, metade luz e metade sombra
    t.rect(11, 4, 12, 20, '#d9b04a'); t.rect(7, 20, 16, 21, '#d9b04a'); t.rect(3, 6, 20, 7, '#d9b04a'); t.ell(10, 2, 13, 5, '#fff0a8')
    t.line([(4, 7), (2, 14)], '#d9b04a'); t.line([(4, 7), (7, 14)], '#d9b04a'); t.line([(19, 7), (16, 14)], '#d9b04a'); t.line([(19, 7), (21, 14)], '#d9b04a')
    t.poly([(1, 14), (8, 14), (7, 17), (2, 17)], '#fff0a8'); t.poly([(15, 14), (22, 14), (21, 17), (16, 17)], '#5a2a8a')
    t.px(4, 15, '#ffffff'); t.px(19, 15, '#b06aff')

# id, desenho, fundo do miolo (escuro), raridade
ICONES = [
    ('casca-de-gravoskar', casca, '#2a2218', 'mitico'), ('brasa-de-nythralis', brasa, '#2a1424', 'mitico'),
    ('veu-de-umbrakhaan', veu, '#1a1230', 'mitico'), ('fome-de-morthalak', fome, '#2a0c14', 'mitico'),
    ('sentenca-de-aurelhion', sentenca, '#2a2a3c', 'mitico'), ('teia-de-nhyssara', teia, '#10263a', 'mitico'),
    ('tempestade-de-veyranthor', tempestade, '#1a1c34', 'mitico'), ('coroa-de-valdrakhor', coroa, '#12302c', 'mitico'),
    ('asas-de-seraphyel', asas, '#2c2638', 'divino'), ('forja-de-kragmoor', forja, '#2e1a10', 'divino'),
    ('olhar-de-ishvaleth', olhar, '#1a0e2c', 'divino'), ('mare-de-thyrmakar', mare, '#0e1c38', 'divino'),
    ('monte-de-vhorgrim', monte, '#2a2218', 'divino'), ('veus-de-nyxarael', veus, '#0e2228', 'divino'),
    ('geada-de-cryshanth', geada, '#10263a', 'divino'), ('instante-de-zhallurex', instante, '#12302c', 'divino'),
    ('cobranca-de-morgaroth', cobranca, '#2a0c14', 'divino'), ('coro-de-elythrael', coro, '#2a2438', 'divino'),
    ('ruina-de-drazhkorath', ruina, '#2a1810', 'divino'), ('julgamento-de-ozrakhael', julgamento, '#1c1630', 'divino'),
]

def moldura(forma, raridade, fundo):
    """Desenha o escudo a partir da silhueta do escudo comum: contorno preto, faixa colorida pela raridade (Mítico = vermelho, Divino = pérola com dourado), linha preta interna e miolo escuro."""
    w, h = forma.size
    sil = forma.point(lambda v: 255 if v > 128 else 0)
    def er(m, n): return m.filter(ImageFilter.MinFilter(n))
    e1, e2, e3 = er(sil, 7), er(sil, 21), er(sil, 25)
    lo, hi = ((120, 24, 34), (255, 150, 140)) if raridade == 'mitico' else ((168, 138, 78), (255, 250, 232))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); po = out.load()
    ps, p1, p2, p3 = sil.load(), e1.load(), e2.load(), e3.load()
    f = hx(fundo)[:3]
    for y in range(h):
        for x in range(w):
            if not ps[x, y]: continue
            if not p1[x, y]: po[x, y] = (12, 8, 16, 255)
            elif not p2[x, y]:
                k = max(0.0, min(1.0, 0.9 - (x + y) / (w + h) * 0.9))
                po[x, y] = tuple(int(lo[i] + (hi[i] - lo[i]) * k) for i in range(3)) + (255,)
            elif not p3[x, y]: po[x, y] = (12, 8, 16, 255)
            else:
                t = y / h
                po[x, y] = tuple(int(c * (1.35 - 0.6 * t)) for c in f) + (255,)
    return out

def contorno(im):
    """Contorno escuro de 1 pixel (da grade) ao redor do emblema."""
    w, h = im.size; out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); src = im.load(); o = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3]: o[x, y] = src[x, y]; continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3]: o[x, y] = (12, 8, 16, 255); break
    return out

def main():
    base = Image.open(os.path.join(PASTA, 'resistencia-a-fogo.webp')).convert('RGBA')
    forma = base.split()[3]
    for nome, fn, fundo, raridade in ICONES:
        quadro = moldura(forma, raridade, fundo)
        t = T(); fn(t)
        em = contorno(t.im).resize((G * ESC, G * ESC), Image.NEAREST)
        quadro.alpha_composite(em, ((128 - G * ESC) // 2, (128 - G * ESC) // 2 - 1))
        quadro.save(os.path.join(PASTA, nome + '.webp'), 'WEBP', lossless=True, quality=100)
    print('ok', len(ICONES))

if __name__ == '__main__':
    main()
