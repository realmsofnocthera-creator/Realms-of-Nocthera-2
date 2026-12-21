"""Transforma words.json (transcrição do ElevenLabs) em cartões de legenda: 2 a 4 palavras, minúsculas, números em algarismos."""
import json, re
W = [w for w in json.load(open('words.json'))['words'] if w.get('type', 'word') == 'word' and w['start'] >= 0.08 and '[' not in w['text'] and ']' not in w['text']]
toks = [{'t': w['text'], 's': w['start'], 'e': w['end']} for w in W]
TROCA = [('mil duzentos e vinte e sete', '1227'), ('duas mil e quatrocentas', '2.400'), ('duas mil e cem', '2.100'), ('trezentas', '300'), ('dezesseis anos', '16 anos'), ('catorze', '14'), ('dez coroas', '10 coroas'), ('doze dias', '12 dias'), ('duas semanas', '2 semanas'), ('dois por dia', '2 por dia'), ('dois caçadores', '2 caçadores'), ('vinte e cinco', '25'), ('noventa e seis', '96'), ('vinte por cento', '20%'),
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
ENF = {'seiran', 'yukimori', 'hana', 'vhaldoria', 'sangrou', 'impossível', 'avalanche', 'honra', 'vida', 'moeda', 'dobro', 'império', 'paga', 'contratou', 'penhor', 'dobra', 'gelo', 'morreu', 'trair', 'irmã', 'lobo-de-gelo', 'a', 'b', 'espada', 'dornavel', 'arvend', 'agiota'}
# frases: corta em . ? ! ... e em : (menos depois de a/b); cada frase vira n cartões equilibrados (até 4 palavras e 24 letras)
frases, cur = [], []
for t in out:
    w = limpa(t['t'])
    cur.append({'w': w, 's': t['s'], 'e': t['e'], 'b': bool(re.search(r'\d', w)) or (w in ENF and not (w == 'a' and not t['t'].endswith(':')))})
    if re.search(r'[.?!]$', t['t']) or t['t'].endswith('...') or (t['t'].endswith(':') and w not in ('a', 'b')) or (t['t'].endswith(',') and len(cur) >= 3):
        frases.append(cur); cur = []
if cur: frases.append(cur)
def parte(f, n):
    # divide f em n pedaços contíguos minimizando o maior comprimento (programação dinâmica simples)
    L = [len(x['w']) + 1 for x in f]; m = len(f); import functools
    @functools.lru_cache(None)
    def best(i, k):
        if k == 1: c = sum(L[i:]); return (max(c, 0), [m]) if m - i <= 4 and c - 1 <= 24 else (999, [m])
        r = (999, [m])
        for j in range(i + 1, m - k + 2):
            c = sum(L[i:j]);
            if j - i > 4 or c - 1 > 24: break
            v, cuts = best(j, k - 1); v = max(v, c)
            if v < r[0]: r = (v, [j] + cuts)
        return r
    v, cuts = best(0, n); res, i = [], 0
    for j in cuts: res.append(f[i:j]); i = j
    return v, res
cards = []
for f in frases:
    n = max(1, -(-len(f) // 4))
    while True:
        v, res = parte(f, n)
        if v < 999: break
        n += 1
    cards += res
res = []
for j, c in enumerate(cards):
    t0 = c[0]['s']; t1 = cards[j + 1][0]['s'] if j + 1 < len(cards) else c[-1]['e'] + .4
    t1 = min(t1, c[-1]['e'] + .6)
    res.append({'t0': round(t0, 3), 't1': round(t1, 3), 'html': ' '.join(f"<b>{x['w']}</b>" if x['b'] else x['w'] for x in c)})
json.dump(res, open('cards.json', 'w'), ensure_ascii=False, indent=0)
for r in res: print(r['t0'], r['t1'], r['html'])
