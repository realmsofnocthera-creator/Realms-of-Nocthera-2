#!/usr/bin/env python3
"""Empacota as animações do Yuri (10★–12★) em folhas horizontais e atualiza o manifesto.

Não destrutivo: só escreve <id>-idle.webp / <id>-ataque.webp dos monstros dados e as entradas deles no
monstrosManifesto.json. Uso: empacotar-grau2.py <pasta-com-<id>/{idle,ataque,tempos.json}> [ids...]
Cada <id> tem idle/idle_1..N.png, ataque/ataque_1..N.png e tempos.json (quadro_impacto, ms)."""
import io, json, os, re, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'public/images/cacada/monstros')
MANIFESTO = os.path.join(RAIZ, 'src/assets/monstrosManifesto.json')
LIMITE = 350 * 1024

def quadros(pasta, prefixo):
    arqs = sorted((f for f in os.listdir(pasta) if re.fullmatch(prefixo + r'_\d+\.png', f)),
                  key=lambda f: int(re.findall(r'\d+', f)[0]))
    return [Image.open(os.path.join(pasta, f)).convert('RGBA') for f in arqs]

def folha(imgs, destino):
    w, h = imgs[0].size
    assert all(i.size == (w, h) for i in imgs), 'quadros de tamanhos diferentes'
    tira = Image.new('RGBA', (w * len(imgs), h), (0, 0, 0, 0))
    for i, im in enumerate(imgs):
        tira.paste(im, (i * w, 0))
    for q in (None, 95, 90, 85, 80, 75, 70):
        buf = io.BytesIO()
        if q is None: tira.save(buf, 'WEBP', lossless=True, method=6)
        else: tira.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= LIMITE: break
    open(destino, 'wb').write(buf.getvalue())
    return w, h, buf.tell(), q

def main():
    base, ids = sys.argv[1], sys.argv[2:]
    manifesto = json.load(open(MANIFESTO))
    for id_ in ids:
        pasta = os.path.join(base, id_)
        t = json.load(open(os.path.join(pasta, 'tempos.json')))
        antigo = manifesto.get(id_, {})
        entrada = {'estrela': antigo['estrela']}
        for nome in ('idle', 'ataque'):
            imgs = quadros(os.path.join(pasta, nome), nome)
            ms = t[nome]['ms']
            assert len(imgs) == len(ms) == t[nome]['frames'], (id_, nome)
            w, h, tam, q = folha(imgs, os.path.join(SAIDA, f'{id_}-{nome}.webp'))
            bloco = {'quadros': len(imgs), 'largura': w, 'altura': h, 'ms': ms}
            if nome == 'ataque':
                bloco['impacto'] = sum(ms[:t[nome]['quadro_impacto']])
                assert 0 < bloco['impacto'] < sum(ms)
            entrada[nome] = bloco
            print(f'{id_} {nome}: {len(imgs)}q {w}x{h} {tam//1024}KB q={q}')
        manifesto[id_] = entrada
    json.dump(manifesto, open(MANIFESTO, 'w'), ensure_ascii=False, indent=1)
    open(MANIFESTO, 'a').write('\n')
main()
