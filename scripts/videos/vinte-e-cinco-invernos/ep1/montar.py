"""Monta ep1.html (low poly) e escreve as specs dos trechos. python3 montar.py"""
import json
h = open('head.html').read().replace('/*GL*/', open('gl.js').read())
open('ep1.html', 'w').write(h + open('shots.js').read() + open('tail.js').read())
cards = json.load(open('cards.json'))
NAMES = [
    {'t0': 7.68, 't1': 9.50, 'a': 'EDRAN VALTOR', 'b': '45 anos · quem conta'},
    {'t0': 27.68, 't1': 30.0, 'a': 'REN TAKAMINE', 'b': 'samurai de seiran'},
    {'t0': 33.9, 't1': 36.6, 'a': 'A GARÇA BRANCA', 'b': 'o navio do tributo'},
    {'t0': 54.0, 't1': 57.1, 'a': 'OYAMA SETSU', 'b': 'contadora do império'},
    {'t0': 62.4, 't1': 65.6, 'a': 'HANA TAKAMINE', 'b': '16 anos · irmã de ren'},
    {'t0': 70.7, 't1': 74.9, 'a': 'EDRAN VALTOR', 'b': '20 anos · rastreador'},
    {'t0': 92.3, 't1': 94.7, 'a': 'BALDUR HESK', 'b': 'agiota de dornavel'},
]
base = {'template': 'ep1.html', 'rate': 1.01, 'cards': cards, 'names': NAMES, 'titleAt': [9.56, 12.52], 'endcard': 147.44}
for nome, off, dur in [('A1', 0, 56.0), ('A2', 56.0, 56.1), ('B', 135.8333, 14.1667)]:
    json.dump(dict(base, offset=off, dur=dur), open(f'ep1-{nome}.json', 'w'), ensure_ascii=False)
json.dump(dict(base, offset=0, dur=150), open('ep1-teste.json', 'w'), ensure_ascii=False)
print('ok')
