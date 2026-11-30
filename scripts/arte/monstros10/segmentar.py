#!/usr/bin/env python3
"""Recorta os 4 monstros 10★ das imagens de referência (tira o fundo) e grava PNGs com transparência.
Uso: python3 segmentar.py <pasta com ref/*.png> <pasta de saída>
Só usa PIL e numpy. Cada monstro tem um recorte e uma regra de fundo própria (os fundos são diferentes)."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

REF, SAIDA = sys.argv[1], sys.argv[2]
os.makedirs(SAIDA, exist_ok=True)


def dilatar(m, n):
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * n + 1))
    return np.array(im) > 127


def erodir(m, n):
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(2 * n + 1))
    return np.array(im) > 127


def conectado_a_borda(fundo):
    """Mantém só o 'fundo' que encosta na borda (o que está dentro do monstro não vira buraco)."""
    h, w = fundo.shape
    visto = np.zeros_like(fundo)
    pilha = [(y, x) for y in range(h) for x in (0, w - 1) if fundo[y, x]] + [(y, x) for x in range(w) for y in (0, h - 1) if fundo[y, x]]
    for y, x in pilha:
        visto[y, x] = True
    while pilha:
        y, x = pilha.pop()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and fundo[ny, nx] and not visto[ny, nx]:
                visto[ny, nx] = True
                pilha.append((ny, nx))
    return visto


def maior_componente(m):
    h, w = m.shape
    rot = np.zeros((h, w), np.int32)
    n = 0
    tam = {}
    for y0 in range(h):
        for x0 in range(w):
            if m[y0, x0] and not rot[y0, x0]:
                n += 1
                pilha = [(y0, x0)]
                rot[y0, x0] = n
                c = 0
                while pilha:
                    y, x = pilha.pop()
                    c += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not rot[ny, nx]:
                            rot[ny, nx] = n
                            pilha.append((ny, nx))
                tam[n] = c
    if not tam:
        return m
    melhor = max(tam, key=tam.get)
    return rot == melhor


def pintar_por_cima(rgb, ruim, mascara, passos=60, fonte_boa=None):
    """Troca os pixels 'ruins' (nuvem na frente do corpo) pela média dos vizinhos bons, de dentro para fora."""
    img = rgb.astype(np.float32).copy()
    if fonte_boa is None:
        fonte_boa = np.ones(ruim.shape, bool)
    valido = mascara & ~ruim & fonte_boa
    for _ in range(passos):
        falta = mascara & ~valido
        if not falta.any():
            break
        soma = np.zeros_like(img)
        cont = np.zeros(valido.shape, np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == 0 and dx == 0:
                    continue
                v = np.roll(np.roll(valido, dy, 0), dx, 1)
                im = np.roll(np.roll(img, dy, 0), dx, 1)
                soma += im * v[..., None]
                cont += v
        novo = falta & (cont > 0)
        img[novo] = soma[novo] / cont[novo][:, None]
        valido = valido | novo
    return img.clip(0, 255).astype(np.uint8)


def salvar(rgb, alfa, nome, caixa=None):
    a = (alfa * 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([rgb, a]), 'RGBA')
    if caixa is None:
        caixa = im.getbbox()
    im.crop(caixa).save(os.path.join(SAIDA, nome + '.png'))
    print(nome, im.crop(caixa).size)


def carregar(n):
    return np.array(Image.open(os.path.join(REF, n + '.png')).convert('RGB')).astype(np.int32)


# --- Umbrakhaan: tons de cinza sobre fundo branco ---
rgb = carregar('umbrakhaan')
lum = rgb.mean(axis=2)
fundo = conectado_a_borda(lum > 228)
alfa = ~fundo
alfa = maior_componente(erodir(dilatar(alfa, 1), 1) | alfa)
alfa[600:, 640:] = False                                         # a assinatura do artista
alfa = maior_componente(alfa)
# o contorno branco do desenho: tira 2 px da borda e os pixels claros que sobraram junto dela
borda = alfa & ~erodir(alfa, 2)
alfa = alfa & ~(borda & (lum > 150))
alfa = alfa & erodir(alfa, 1)
alfa = maior_componente(alfa)
# sombrio: o cinza do desenho vira uma rampa preto-violeta (escuro azulado nas sombras, lavanda fria nas luzes)
t = (np.clip(lum / 255.0, 0, 1) ** 0.72)[..., None]
rampa = np.array([[14, 9, 32], [62, 40, 108], [130, 100, 190], [214, 196, 244]], np.float32)
pos = t * 3.0
i0 = np.clip(pos.astype(int), 0, 2)
f = pos - i0
rgb = (rampa[i0[..., 0]] * (1 - f) + rampa[i0[..., 0] + 1] * f).astype(np.uint8)
salvar(rgb, alfa, 'umbrakhaan')

def poligono(forma, pontos):
    h, w = forma
    im = Image.new('L', (w, h), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pontos], fill=255)
    return np.array(im) > 127


def preencher_buracos(m):
    return ~conectado_a_borda(~m)


# --- Gravoskar: gigante de musgo. O contorno grosso é traçado à mão (o céu, a ilha e a paisagem confundem a cor); dentro
#     dele, o que é azul, nuvem clara ou brilho ciano sai. ---
rgb = carregar('gravoskar')
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
P = [(150, 55), (225, 40), (262, 22), (330, 22), (348, 50), (345, 80), (385, 95), (440, 140), (520, 150), (560, 95), (600, 120),
     (640, 150), (672, 210), (700, 280), (722, 360), (725, 420), (705, 470), (690, 540), (655, 600), (640, 650), (600, 705),
     (555, 745), (505, 775), (440, 770), (380, 740), (335, 690), (328, 660), (360, 650), (385, 620), (390, 575), (360, 535),
     (300, 520), (270, 500), (255, 440), (240, 380), (245, 330), (235, 290), (250, 240), (265, 200), (235, 175), (205, 165),
     (180, 145), (160, 110), (150, 80)]
dentro = poligono(rgb.shape[:2], P)
ceu = (b > g + 8) & (b > r + 25)
nuvem = (np.minimum(np.minimum(r, g), b) > 175) & ~((g > r + 25) & (g > b + 5))
brilho = (g > 180) & (b > 180) & (r < 170)
mascara_branca = (r > 200) & (g > 200) & (b > 190)
caixa_mascara = np.zeros_like(dentro)
caixa_mascara[50:175, 150:260] = True
palido = (((r + g + b) / 3) > 115) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 48)   # bordas macias das nuvens
azulado = (b >= g - 4) & (((r + g + b) / 3) > 100)
ruim = (ceu | nuvem | brilho | palido | azulado) & ~(mascara_branca & caixa_mascara)
corpo = dentro & ~erodir(ruim, 0)
corpo = erodir(dilatar(corpo, 2), 2)
alfa = preencher_buracos(maior_componente(corpo))
# nuvens e brilhos que ficam na frente do corpo: onde o contorno à mão manda, o pixel fica e a cor vem dos vizinhos
alfa |= erodir(dentro, 12)
folhagem = (g >= r) & (g >= b - 20) & ((r + g + b) / 3 > 60)
rgb = pintar_por_cima(rgb, ruim, alfa, fonte_boa=folhagem)
salvar(rgb, alfa, 'gravoskar')

# --- Morthalak: verme escuro. Contorno à mão; perto da borda, a luz decide (o verme é mais escuro que a névoa). ---
rgb = carregar('morthalak')
lum = rgb.mean(axis=2)
P = [(110, 150), (150, 60), (190, 55), (250, 45), (290, 30), (310, 5), (340, 0), (619, 0), (619, 330), (560, 340), (500, 330),
     (440, 300), (430, 270), (470, 240), (475, 190), (455, 150), (420, 125), (380, 125), (340, 140), (330, 160), (300, 180),
     (310, 200), (290, 230), (250, 250), (240, 280), (215, 275), (205, 250), (180, 230), (150, 215), (130, 190)]
dentro = poligono(rgb.shape[:2], P)
faixa = dilatar(dentro, 6) & ~erodir(dentro, 6)
alfa = erodir(dentro, 6) | (faixa & (lum < 120))
alfa = maior_componente(alfa)
# névoa clara que ficou colada ao contorno (o verme é bem mais escuro): sai tudo o que é claro e liga ao lado de fora
clara = lum > 90
alfa = alfa & ~conectado_a_borda(~alfa | clara)
# o corpo sai da moldura pelo alto e pela direita: arredonda essas pontas para não parecerem um corte reto
hh, ww = alfa.shape
yy, xx = np.mgrid[0:hh, 0:ww]
def canto(cx, cy, rx, ry, quadrante):
    fora = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 > 1
    zona = (xx > cx if quadrante[0] > 0 else xx < cx) & (yy < cy if quadrante[1] < 0 else yy > cy)
    return fora & zona
alfa &= ~canto(ww - 150, 140, 150, 140, (1, -1))        # alto direito
alfa &= ~canto(ww - 60, hh - 60, 60, 60, (1, 1))        # baixo direito
alfa = maior_componente(alfa)
salvar(rgb.astype(np.uint8), alfa, 'morthalak')

# --- Nythralis: serpe de corpo inteiro (sem as cabeças do alto, a assinatura e a figura de escala). O corpo é bem mais escuro
#     que o fundo; o fechamento cobre os brilhos roxos do pescoço. ---
rgb = carregar('nythralis')
h, w = rgb.shape[:2]
lum = rgb.mean(axis=2)
corte = np.zeros((h, w), bool)
corte[295:499, 20:530] = True
escuro = (lum < 82) & corte
escuro[430:490, 28:68] = False                                  # a figura humana de escala
escuro = erodir(dilatar(escuro, 5), 5)
alfa = preencher_buracos(maior_componente(escuro))
sat = rgb.max(axis=2) - rgb.min(axis=2)
claro = (lum > 98) & (sat < 15)                                  # o fundo cinza que aparece entre as penas
alfa = maior_componente(alfa & ~claro)
salvar(rgb.astype(np.uint8), alfa, 'nythralis')
