"""Transforma words.json (transcrição do ElevenLabs) em cartões de legenda: 2 a 4 palavras, minúsculas, números em algarismos."""
import json, re
W = [w for w in json.load(open('words.json'))['words'] if w.get('type', 'word') == 'word' and w['start'] >= 0.08 and '[' not in w['text'] and ']' not in w['text']]
toks = [{'t': w['text'], 's': w['start'], 'e': w['end']} for w in W]
TROCA = [('duas mil e quatrocentas', '2.400'), ('vinte e cinco', '25'), ('noventa e seis', '96'), ('vinte por cento', '20%'),
         ('realmsofnocthera ponto com', 'realmsofnocthera.com'), ('seiscentas', '600'), ('novecentas', '900'), ('quarenta', '40'),
         ('vinte anos', '20 anos'), ('dez dias', '10 dias')]
def limpa(x): return re.sub(r'[.,:?!…]+$', '', x.lower()).replace('...', '')
# junta as frases que viram número
out, i = [], 0
while i < len(toks):
    for frase, rep in TROCA:
        n = frase.split()
        seg = [limpa(t['t']) for t in toks[i:i + len(n)]]
        if seg == n:
            fim = toks[i + len(n) - 1]
            out.append({'t': rep + (toks[i + len(n) - 1]['t'][len(re.sub(r'[.,:?!]+$', '', fim['t'])):]), 's': toks[i]['s'], 'e': fim['e']}); i += len(n); break
    else:
        out.append(toks[i]); i += 1
ENF = {'império', 'paga', 'contratou', 'penhor', 'dobra', 'gelo', 'morreu', 'trair', 'irmã', 'lobo-de-gelo', 'a', 'b', 'espada', 'dornavel', 'arvend', 'agiota'}
cards, cur = [], []
def fecha():
    if cur: cards.append(cur[:]); cur.clear()
for k, t in enumerate(out):
    w = limpa(t['t'])
    nova = cur + [w]
    if cur and (len(nova) > 4 or len(' '.join(x['w'] for x in cur) + ' ' + w) > 24): fecha()
    cur.append({'w': w, 's': t['s'], 'e': t['e'], 'b': bool(re.search(r'\d', w)) or (w in ENF and not (w == 'a' and not t['t'].endswith(':')))})
    if (re.search(r'[.?!]$', t['t']) or (t['t'].endswith(':') and w not in ('a', 'b'))) or t['t'].endswith('...'): fecha()
fecha()
res = []
for j, c in enumerate(cards):
    t0 = c[0]['s']; t1 = cards[j + 1][0]['s'] if j + 1 < len(cards) else c[-1]['e'] + .4
    t1 = min(t1, c[-1]['e'] + .6)
    res.append({'t0': round(t0, 3), 't1': round(t1, 3), 'html': ' '.join(f"<b>{x['w']}</b>" if x['b'] else x['w'] for x in c)})
json.dump(res, open('cards.json', 'w'), ensure_ascii=False, indent=0)
for r in res: print(r['t0'], r['t1'], r['html'])
