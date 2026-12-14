#!/usr/bin/env python3
"""Recorta a folha de ícones em papel (medalhões, grade 4x2, fundo transparente) em um ícone por arquivo.

Uso: python3 scripts/arte/historia/recortar-icones.py folha.png <versao>
Ordem do prompt: pessoa, examinar, porta, lugar (linha 1); visto, principal, missao, luta (linha 2).
Saída: public/images/historia/icone-<nome>-v<versao>.webp, 128x128, o medalhão centrado.
"""
import sys
from PIL import Image

ORDEM = ['pessoa', 'examinar', 'porta', 'lugar', 'visto', 'principal', 'missao', 'luta']
LADO = 128


def main() -> None:
    folha, versao = sys.argv[1], sys.argv[2]
    im = Image.open(folha).convert('RGBA')
    w, h = im.width // 4, im.height // 2
    for i, nome in enumerate(ORDEM):
        c, l = i % 4, i // 4
        cel = im.crop((c * w, l * h, (c + 1) * w, (l + 1) * h))
        caixa = cel.getchannel('A').point(lambda v: 0 if v < 40 else 255).getbbox()
        if not caixa:
            raise SystemExit(f'célula vazia: {nome}')
        p = cel.crop(caixa)
        escala = (LADO - 4) / max(p.width, p.height)
        p = p.resize((round(p.width * escala), round(p.height * escala)), Image.LANCZOS)
        quadro = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
        quadro.alpha_composite(p, ((LADO - p.width) // 2, (LADO - p.height) // 2))
        destino = f'public/images/historia/icone-{nome}-v{versao}.webp'
        quadro.save(destino, quality=88, method=6)
        print(destino)


if __name__ == '__main__':
    main()
