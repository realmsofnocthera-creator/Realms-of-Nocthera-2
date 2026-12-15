"""Gera os retratos de corpo inteiro das 4 skins da loja (usados na tela inicial).

Fonte: `<pasta do pacote>/<skin>/originais_alta/frente_768x1024.png` (arte do Yuri, fundo magenta).
Remove o magenta (chroma key), recorta no limite da figura e grava `skin-<id>-retrato.webp`.
Uso: python3 scripts/loja/retratos-skins.py <pasta do pacote descompactado>
"""
import sys
from pathlib import Path
from PIL import Image

SKINS = ['epico-sagrado', 'epico-sombrio', 'lendario-fogo', 'lendario-vento']
DESTINO = Path('public/images/loja/cosmeticos')


def retrato(origem: Path, destino: Path) -> None:
    im = Image.open(origem).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, _ = px[x, y]
            if r > 180 and b > 180 and g < 90:
                px[x, y] = (0, 0, 0, 0)
    im.crop(im.getbbox()).save(destino, 'WEBP', quality=88)


if __name__ == '__main__':
    pasta = Path(sys.argv[1])
    for k in SKINS:
        achado = next(pasta.rglob(f'*{k}*/originais_alta/frente_768x1024.png'), None)
        if achado:
            retrato(achado, DESTINO / f'skin-{k}-retrato.webp')
            print('ok', k)
