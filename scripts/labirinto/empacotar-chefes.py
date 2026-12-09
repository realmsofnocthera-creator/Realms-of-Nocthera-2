#!/usr/bin/env python3
"""Empacota os dois Guardiões do Labirinto das Raízes (arte e animações do Yuri, 04/12/2026) em folhas horizontais.

Entrada: <pasta>/<nome>/{idle/idle_N.png, ataque/ataque_N.png, tempos.json} (o zip labirinto_personagens do Yuri).
 - besta_das_raizes -> besta-das-raizes (Guardião do Normal). Vem olhando para a DIREITA: é espelhada aqui, porque o jogo
   desenha todo monstro olhando para a esquerda e o espelha na luta.
 - viuva_alada -> viuva-alada (Guardiã do Infernal), de frente.
Os quadros das duas animações de cada chefe são cortados juntos (mesma caixa), rente à arte, para os pés ficarem no chão.
Saída: public/images/labirinto/chefes/<id>-{idle,ataque}.webp e src/assets/labirintoChefesManifesto.json.
Uso: python3 scripts/labirinto/empacotar-chefes.py <pasta>"""
import io, json, os, re, sys
from PIL import Image, ImageOps

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'public/images/labirinto/chefes')
MANIFESTO = os.path.join(RAIZ, 'src/assets/labirintoChefesManifesto.json')
LIMITE = 450 * 1024
CHEFES = {'besta_das_raizes': ('besta-das-raizes', True), 'viuva_alada': ('viuva-alada', False)}

def quadros(pasta, prefixo):
    arqs = sorted((f for f in os.listdir(pasta) if re.fullmatch(prefixo + r'_\d+\.png', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))
    return [Image.open(os.path.join(pasta, f)).convert('RGBA') for f in arqs]

def salvar(imgs, destino):
    w, h = imgs[0].size
    tira = Image.new('RGBA', (w * len(imgs), h), (0, 0, 0, 0))
    for i, im in enumerate(imgs): tira.paste(im, (i * w, 0))
    for q in (None, 95, 90, 85, 80, 75):
        buf = io.BytesIO()
        if q is None: tira.save(buf, 'WEBP', lossless=True, method=6)
        else: tira.save(buf, 'WEBP', quality=q, method=6, alpha_quality=100)
        if buf.tell() <= LIMITE: break
    open(destino, 'wb').write(buf.getvalue())
    return buf.tell(), q

def main():
    base = sys.argv[1]
    os.makedirs(SAIDA, exist_ok=True)
    manifesto = {}
    for nome, (id_, espelhar) in CHEFES.items():
        pasta = os.path.join(base, nome)
        t = json.load(open(os.path.join(pasta, 'tempos.json')))
        anims = {n: quadros(os.path.join(pasta, n), n) for n in ('idle', 'ataque')}
        if espelhar: anims = {n: [ImageOps.mirror(i) for i in v] for n, v in anims.items()}
        caixas = [i.getbbox() for v in anims.values() for i in v]
        caixa = (min(c[0] for c in caixas), min(c[1] for c in caixas), max(c[2] for c in caixas), max(c[3] for c in caixas))
        entrada = {}
        for n, imgs in anims.items():
            imgs = [i.crop(caixa) for i in imgs]
            ms = t[n]['ms']
            assert len(imgs) == len(ms) == t[n]['frames'], (nome, n)
            tam, q = salvar(imgs, os.path.join(SAIDA, f'{id_}-{n}.webp'))
            bloco = {'quadros': len(imgs), 'largura': imgs[0].width, 'altura': imgs[0].height, 'ms': ms}
            if n == 'ataque':
                bloco['impacto'] = sum(ms[:t[n]['quadro_impacto']])
            entrada[n] = bloco
            print(f'{id_} {n}: {len(imgs)}q {imgs[0].width}x{imgs[0].height} {tam // 1024}KB q={q}')
        manifesto[id_] = entrada
    json.dump(manifesto, open(MANIFESTO, 'w'), ensure_ascii=False, indent=1)
    open(MANIFESTO, 'a').write('\n')

main()
