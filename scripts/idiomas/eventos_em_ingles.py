"""
As imagens dos Eventos com texto desenhado (arte do Yuri), em versão inglesa: apaga as letras em português e escreve por cima.
Provisórias até o Yuri mandar as dele. Uso: python scripts/idiomas/eventos_em_ingles.py <pasta com alegreya-sc-700.ttf, pt-serif-700.ttf, pt-serif-400i.ttf e liberation-sans-bi.ttf>
Fontes: Alegreya SC, PT Serif e Liberation Sans (Open Font License). Precisa de Pillow, numpy e opencv-python-headless.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]
ORIGEM = RAIZ / 'src/assets/images/eventos'
SAIDA = ORIGEM / 'en'
FONTES = Path(sys.argv[1])
TITULO, FORTE, FINA = 'alegreya-sc-700.ttf', 'pt-serif-700.ttf', 'pt-serif-400i.ttf'
OURO, LILAS, AZUL, ROSA = ((255, 214, 130), (226, 120, 34)), ((250, 225, 246), (178, 140, 205)), ((160, 215, 255), (40, 110, 225)), ((245, 150, 240), (150, 40, 190))
VERMELHO = ((255, 80, 50), (190, 20, 25))


def fonte(nome, tamanho):
    return ImageFont.truetype(str(FONTES / nome), tamanho)


def apagar(img, caixa, limiar=70, dilatar=5):
    """Apaga as letras claras dentro da caixa e refaz o fundo escuro no lugar."""
    x0, y0, x1, y1 = caixa
    rgb = np.array(img.convert('RGB'))
    alfa = np.array(img.getchannel('A'))
    mascara = np.zeros(rgb.shape[:2], np.uint8)
    mascara[y0:y1, x0:x1] = (rgb[y0:y1, x0:x1].max(axis=2) > limiar) * 255
    mascara = cv2.dilate(mascara, np.ones((dilatar, dilatar), np.uint8))
    fundo = np.ones(mascara.shape, bool)
    fundo[y0:y1, x0:x1] = False
    mascara[fundo] = 0
    return Image.fromarray(np.dstack([cv2.inpaint(rgb, mascara, 5, cv2.INPAINT_TELEA), alfa]))


def coluna(img, caixa, amostra):
    """Fundo de botão: repete a coluna limpa `amostra` em toda a caixa."""
    x0, y0, x1, y1 = caixa
    faixa = img.crop((amostra, y0, amostra + 3, y1)).resize((x1 - x0, y1 - y0), Image.BILINEAR)
    img = img.copy()
    img.paste(faixa, (x0, y0))
    return img


def escrever(img, centro, partes, nome, tamanho, contorno=3, largura=None):
    """Uma linha centrada, com partes de cores diferentes; a cor é um tom só ou um degradê de cima para baixo."""
    f = fonte(nome, tamanho)
    while largura and sum(f.getlength(t) for t, _ in partes) > largura:
        tamanho -= 1
        f = fonte(nome, tamanho)
    x = centro[0] - sum(f.getlength(t) for t, _ in partes) / 2
    sombra = Image.new('L', img.size, 0)
    d = ImageDraw.Draw(sombra)
    px = x
    for t, _ in partes:
        d.text((px, centro[1]), t, font=f, fill=255, anchor='lm', stroke_width=contorno)
        px += f.getlength(t)
    preto = Image.new('RGBA', img.size, (12, 5, 14, 255))
    preto.putalpha(sombra)
    img = Image.alpha_composite(img, preto)
    px = x
    for t, cor in partes:
        m = Image.new('L', img.size, 0)
        ImageDraw.Draw(m).text((px, centro[1]), t, font=f, fill=255, anchor='lm')
        caixa = m.getbbox()
        if caixa:
            a, b = cor if isinstance(cor[0], tuple) else (cor, cor)
            g = np.zeros((img.height, img.width, 4), np.uint8)
            k = np.clip((np.arange(img.height) - caixa[1]) / max(1, caixa[3] - caixa[1]), 0, 1)[:, None]
            g[..., :3] = (np.array(a) * (1 - k) + np.array(b) * k)[:, None, :]
            g[..., 3] = np.array(m)
            img = Image.alpha_composite(img, Image.fromarray(g))
        px += f.getlength(t)
    return img


def calendario(img, texto, caixa, angulo):
    """Troca o "DIAS" da folha do calendário."""
    x0, y0, x1, y1 = caixa
    a = np.array(img)
    papel = np.array([232, 205, 192])
    zona = a[y0:y1, x0:x1, :3].astype(int)
    letra = ((zona[..., 0] - zona[..., 1] > 60) | (zona.max(axis=2) < 150)).astype(np.uint8)
    letra = cv2.dilate(letra, np.ones((5, 5), np.uint8)).astype(bool)
    zona[letra] = papel
    a[y0:y1, x0:x1, :3] = zona
    img = Image.fromarray(a)
    f = fonte(FORTE, 36)
    w = int(f.getlength(texto)) + 12
    t = Image.new('RGBA', (w, 50), (0, 0, 0, 0))
    ImageDraw.Draw(t).text((w / 2, 25), texto, font=f, fill=(128, 22, 34, 255), anchor='mm', stroke_width=1, stroke_fill=(128, 22, 34, 255))
    t = t.rotate(angulo, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(t, ((x0 + x1 - t.width) // 2, (y0 + y1 - t.height) // 2))
    return img


BRANCO, AMARELO, CIANO, CREME = (244, 236, 246), (255, 215, 50), (110, 225, 250), (250, 240, 222)


def banner(nome, caixa, linhas):
    img = apagar(Image.open(ORIGEM / f'{nome}.webp').convert('RGBA'), caixa)
    for (y, partes, f, tamanho) in linhas:
        cx = (caixa[0] + caixa[2]) // 2
        img = escrever(img, (cx, y), partes, f, tamanho, 3 if f == TITULO else 2, caixa[2] - caixa[0] - 6)
    return img


def botao(nome, texto, caixa, amostra, centro, tamanho, cor=CREME):
    img = coluna(Image.open(ORIGEM / f'{nome}.webp').convert('RGBA'), caixa, amostra)
    return escrever(img, centro, [(texto, cor)], FORTE, tamanho, 2)


def main():
    SAIDA.mkdir(exist_ok=True)
    feitos = {
        'btn-acessar': botao('btn-acessar', 'Enter', (38, 22, 184, 74), 34, (108, 48), 32),
        'btn-reivindicar': botao('btn-reivindicar', 'Claim', (40, 18, 196, 62), 36, (108, 40), 27),
        'btn-resgatar': botao('btn-resgatar', 'Claim', (38, 20, 186, 70), 34, (108, 43), 29),
        'btn-seguir': botao('btn-seguir', 'Follow now', (132, 18, 298, 62), 302, (212, 40), 25),
        'btn-voltar': botao('btn-voltar', 'Back', (86, 16, 176, 58), 180, (134, 36), 25),
        'novo': escrever(apagar(Image.open(ORIGEM / 'novo.webp').convert('RGBA'), (36, 34, 114, 68), 170, 5), (75, 50), [('New!', AMARELO)], FORTE, 22, 2),
        'titulo': escrever(apagar(Image.open(ORIGEM / 'titulo.webp').convert('RGBA'), (132, 62, 536, 146), 60, 7), (320, 100), [('Events', ((255, 225, 190), (196, 104, 60)))], TITULO, 108, 4),
        'subtitulo': banner('subtitulo', (62, 34, 490, 106), [(54, [('Join the events and earn', BRANCO)], FINA, 27), (86, [('unique rewards!', BRANCO)], FINA, 27)]),
        'banner-crescimento7': banner('banner-crescimento7', (384, 14, 828, 192), [(44, [('7-Day', LILAS)], TITULO, 60), (100, [('Growth', OURO)], TITULO, 78), (152, [('Complete daily quests and grow even more!', BRANCO)], FINA, 20), (176, [('Get ', BRANCO), ('amazing rewards!', AMARELO)], FINA, 20)]),
        'banner-crescimento14': banner('banner-crescimento14', (404, 14, 800, 188), [(40, [('14-Day', LILAS)], TITULO, 60), (94, [('Growth', OURO)], TITULO, 78), (146, [('Complete quests for 14 days', BRANCO)], FINA, 22), (172, [('and reach ', BRANCO), ('new heights!', AMARELO)], FINA, 22)]),
        'banner-escada': banner('banner-escada', (396, 14, 824, 200), [(42, [('Growth', LILAS)], TITULO, 52), (92, [('Ladder', OURO)], TITULO, 80), (152, [('Go further and compete', BRANCO)], FINA, 23), (180, [('for the ', BRANCO), ('best rewards!', AMARELO)], FINA, 23)]),
        'banner-seguir': banner('banner-seguir', (446, 14, 784, 202), [(44, [('Event', LILAS)], TITULO, 46), (100, [('Follow Us', ROSA)], TITULO, 70), (156, [('Follow our social media', BRANCO)], FINA, 23), (184, [('and earn ', BRANCO), ('50 Diamonds!', CIANO)], FINA, 23)]),
    }
    feitos['banner-gastos'] = banner('banner-gastos', (430, 14, 782, 192), [(40, [('Spending', LILAS)], TITULO, 52), (92, [('Rewards', OURO)], TITULO, 78), (146, [('Spend and collect points', BRANCO)], FINA, 23), (174, [('to win ', BRANCO), ('amazing prizes!', AMARELO)], FINA, 23)])
    # o Recrutamento tem uma fita vermelha no meio: apaga as letras em três partes para não estragar a fita
    r = Image.open(ORIGEM / 'banner-recrutamento.webp').convert('RGBA')
    r = apagar(apagar(r, (350, 34, 822, 136)), (376, 184, 800, 240))
    r = apagar(r, (350, 126, 418, 148))  # a perna do R passa por cima da ponta da fita
    r = coluna(r, (502, 136, 702, 166), 492)
    r = escrever(r, (588, 58), [('Endless', LILAS)], TITULO, 46, 3)
    r = escrever(r, (588, 104), [('Recruitment', OURO)], TITULO, 74, 3, 460)
    r = escrever(r, (600, 150), [('Bring your friends', ((255, 226, 150), (230, 150, 60)))], TITULO, 28, 2, 190)
    r = escrever(r, (588, 201), [('Invite friends and earn rewards!', BRANCO)], FINA, 22, 2, 420)
    feitos['banner-recrutamento'] = escrever(r, (588, 226), [('The more you recruit, ', BRANCO), ('the more you earn!', AMARELO)], FINA, 20, 2, 420)
    feitos['banner-crescimento7'] = calendario(feitos['banner-crescimento7'], 'DAYS', (174, 128, 266, 176), 6)
    feitos['banner-crescimento14'] = calendario(feitos['banner-crescimento14'], 'DAYS', (174, 126, 266, 172), 6)
    for nome, img in feitos.items():
        img.save(SAIDA / f'{nome}.webp', quality=90, method=6)
        print(nome, img.size)
    # a faixa do Hub ("Eventos" em branco sobre a fita laranja)
    m = Image.open(RAIZ / 'src/assets/icons/hud/menu-eventos.png').convert('RGBA')
    x0, y0, x1, y1 = 14, 50, 92, 73
    a = np.array(m)
    z = a[y0:y1, x0:x1, :3]
    mascara = np.zeros(a.shape[:2], np.uint8)
    mascara[y0:y1, x0:x1] = cv2.dilate((z.min(axis=2) > 120).astype(np.uint8) * 255, np.ones((3, 3), np.uint8))
    a[..., :3] = cv2.inpaint(a[..., :3].copy(), mascara, 3, cv2.INPAINT_TELEA)
    m = Image.fromarray(a)
    f = fonte('liberation-sans-bi.ttf', 17)
    camada = Image.new('RGBA', m.size, (0, 0, 0, 0))
    ImageDraw.Draw(camada).text((51, 64), 'Events', font=f, fill=(255, 255, 255, 255), anchor='mm', stroke_width=1, stroke_fill=(120, 40, 20, 255))
    m = Image.alpha_composite(m, camada)
    m.save(RAIZ / 'src/assets/icons/hud/menu-eventos-en.png', optimize=True)


main()
