#!/usr/bin/env python3
"""
Skin do Beta Tester, "Carrasco Costurado" (do Yuri, 19/12/2026): empacota os quadros de 320x320 (`quadros/<lado>_<idle|ataque>_<n>.png`,
pés em y=312, centro x=160) em tiras horizontais .webp para `public/images/beta/` e grava o manifesto em `src/assets/betaArteManifesto.json`.
Uso: python3 scripts/beta/skin-carrasco.py <pasta com a entrega do Yuri (a que tem quadros/)>
Os quadros são reduzidos (a figura de ~203 px vira ~116 px, um pouco maior que os heróis de 103 px, porque é um brutamontes) e o golpe
acerta no mesmo instante do Samurai (impacto em 520 ms; o quadro 5 é o do impacto).
"""
import json
import sys
from pathlib import Path
from PIL import Image

ESCALA = 0.57
LADO = round(320 * ESCALA)  # 182
IDLE_MS = [143, 143, 143, 143]
# a soma dos 5 primeiros = 520 ms (impacto do Samurai); o quadro 5 é o do impacto
ATAQUE_MS = [130, 110, 110, 90, 80, 150, 120, 150]
SAIDA = Path('public/images/beta')
MANIFESTO = Path('src/assets/betaArteManifesto.json')


def tira(pasta: Path, lado: str, anim: str, n: int) -> Image.Image:
    folha = Image.new('RGBA', (LADO * n, LADO), (0, 0, 0, 0))
    for i in range(n):
        q = Image.open(pasta / 'quadros' / f'{lado}_{anim}_{i}.png').convert('RGBA')
        folha.paste(q.resize((LADO, LADO), Image.LANCZOS), (i * LADO, 0))
    return folha


def main() -> None:
    pasta = Path(sys.argv[1])
    SAIDA.mkdir(parents=True, exist_ok=True)
    m: dict = {'nome': 'carrasco-costurado'}
    for lado in ('frente', 'costas'):
        m[lado] = {}
        for anim, n, ms in (('idle', 4, IDLE_MS), ('ataque', 8, ATAQUE_MS)):
            tira(pasta, lado, anim, n).save(SAIDA / f'skin-carrasco-{lado}-{anim}.webp', quality=92, method=6)
            m[lado][anim] = {'quadros': n, 'largura': LADO, 'altura': LADO, 'ms': ms}
    # o corpo inteiro (tela inicial, perfil, pódio): o primeiro quadro parado, de frente, recortado e ampliado
    q = Image.open(pasta / 'quadros' / 'frente_idle_0.png').convert('RGBA')
    x0, y0, x1, y1 = q.getchannel('A').getbbox()
    q = q.crop((max(x0 - 12, 0), max(y0 - 12, 0), min(x1 + 12, 320), min(y1 + 6, 320)))
    q = q.resize((q.width * 3, q.height * 3), Image.LANCZOS)
    # as outras skins são altas e finas (proporção ~0,4) e a tela inicial dimensiona pela altura: o brutamontes (largo) vai numa tela alta
    # transparente, com os pés embaixo, para ocupar o mesmo espaço sem passar dos botões
    tela = Image.new('RGBA', (q.width + 24, round((q.width + 24) / 0.42)), (0, 0, 0, 0))
    tela.paste(q, (12, tela.height - q.height - 6), q)
    q = tela
    q.save(SAIDA / 'skin-carrasco-retrato.webp', quality=92, method=6)
    q.save(SAIDA / 'skin-carrasco-corpo.webp', quality=92, method=6)
    MANIFESTO.write_text(json.dumps({'skins': {'carrasco': m}}, indent=1, ensure_ascii=False) + '\n')
    print('ok', LADO, q.size)


main()
