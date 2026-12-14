#!/usr/bin/env python3
"""Recorta uma folha de expressões (grade de bustos em papel, fundo transparente) em um retrato por expressão.

Uso: python3 scripts/arte/historia/recortar-expressoes.py folha.png <quem> <versao> [colunas linhas]
A ordem da grade é a do prompt: neutro, feliz, choro (linha 1); raiva, surpresa, medo (linha 2).
Saída: public/images/historia/retrato-<quem>-<expressao>-v<versao>.webp, todos no mesmo quadro (512x512), com o
busto apoiado embaixo e centrado, para o rosto não pular quando a expressão muda.
"""
import sys
from PIL import Image

ORDEM = ['neutro', 'feliz', 'choro', 'raiva', 'surpresa', 'medo']
LADO = 512


def main() -> None:
    folha, quem, versao = sys.argv[1], sys.argv[2], sys.argv[3]
    cols, lins = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (3, 2)
    im = Image.open(folha).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 0 if v < 128 else 255)
    im.putalpha(a)
    w, h = im.width // cols, im.height // lins
    pecas = []
    for i, nome in enumerate(ORDEM[: cols * lins]):
        c, l = i % cols, i // cols
        cel = im.crop((c * w, l * h, (c + 1) * w, (l + 1) * h))
        caixa = cel.getchannel('A').getbbox()
        if not caixa:
            raise SystemExit(f'célula vazia: {nome}')
        pecas.append((nome, cel.crop(caixa)))
    # um quadro só para todos: o maior busto define a escala
    maior = max(max(p.width, p.height) for _, p in pecas)
    escala = (LADO - 16) / maior
    for nome, p in pecas:
        p = p.resize((round(p.width * escala), round(p.height * escala)), Image.LANCZOS)
        quadro = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
        quadro.alpha_composite(p, ((LADO - p.width) // 2, LADO - p.height))
        destino = f'public/images/historia/retrato-{quem}-{nome}-v{versao}.webp'
        quadro.save(destino, quality=86, method=6)
        print(destino)


if __name__ == '__main__':
    main()
