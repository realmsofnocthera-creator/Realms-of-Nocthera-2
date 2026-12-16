"""Gera as duas árvores a partir dos documentos SEC_*.md:
 - docs/narrativa/arvore_narrativa_nocthera.html: troca só o bloco de ecos (SQ_ECHOES) e a ligação deles;
 - docs/narrativa/arvore_missoes_secundarias.html: recriada inteira a partir do motor da árvore principal.
Uso: python3 scripts/narrativa/gerar_arvores.py (depois: node scripts/narrativa/verificar_arvores.cjs)."""
import re, json, sys, os
AQUI=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,AQUI)
from desbloqueio import U,text as utext,span as uspan
D=os.path.normpath(os.path.join(AQUI,'..','..','docs','narrativa'))+os.sep

HTML=D+'arvore_narrativa_nocthera.html'

def clean(s):
    s=s.replace('`','')
    s=re.sub(r'\*\*(.+?)\*\*',r'\1',s)
    s=re.sub(r'(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)',r'\1',s)
    return s.strip()

FIELDS=['Resumo','Acesso','Desbloqueio','Desenvolvimento','Desfechos','Flags','Perda','Tendência','Ecos','NPCs secundários','Avaliação crítica']
def parse(path):
    txt=open(path,encoding='utf-8').read()
    out={}
    for sec in re.split(r'\n(?=## PE-|## IN-|## EX-|## NA-|## HC-)',txt):
        m=re.match(r'## ((?:PE|IN|EX|NA|HC)-\d+) — (.+)',sec)
        if not m: continue
        code,title=m.group(1),m.group(2).strip().title().replace(' De ',' de ').replace(' Da ',' da ').replace(' Do ',' do ').replace(' Dos ',' dos ').replace(' Que ',' que ').replace(' Sem ',' Sem ').replace(' O ',' o ').replace(' E ',' e ').replace(' Os ',' os ').replace(' Para ',' para ')
        lines=sec.split('\n')[1:]
        cur=None; buf={f:[] for f in FIELDS}
        for ln in lines:
            if ln.strip()=='---' : cur=None; continue
            fm=re.match(r'\*\*(%s)\.\*\*\s*(.*)'%'|'.join(re.escape(f) for f in FIELDS),ln)
            if fm:
                cur=fm.group(1); 
                if fm.group(2): buf[cur].append(fm.group(2))
                continue
            if cur and ln.strip(): buf[cur].append(ln.rstrip())
        out[code]=(title,buf)
    return out

def beats(lines):
    items=[]
    for ln in lines:
        m=re.match(r'(\d+)\. \*\*(.+?)\.\*\* ?(.*)',ln)
        if m: items.append({'title':clean(m.group(2)),'text':m.group(3),'opts':[]}); continue
        o=re.match(r'\s+- \*\*(.+?)\*\* ?(.*)',ln)
        if o and items: items[-1]['opts'].append((clean(o.group(1)).rstrip('.:'),clean(o.group(2)))); continue
        if items and ln.strip(): items[-1]['text']+=' '+ln.strip()
    return items

ECHOES={
'PE-01':[('z_reth','Com light_code, Wren reconhece a luz coberta dos escoteiros e acorda Maren e o Guardião (‘Não olhe de novo. Chame alguém.’).'),('k_cinzas','Com a missão completa, o caderno traz também a página ‘Os três mirantes’ com o código de luzes. Com wren_hope: ‘Ele disse que não me deixava.’'),('m_nomes','Maren lê a página ‘Os três mirantes’ em voz alta na chamada dos nomes (wren_mirantes ≥ 2).')],
'PE-02':[('m_godric','Com godric_came, Godric diz ‘Eu jantei. Uma vez.’; sem, silêncio. A cadeira (maren_chair) aparece vazia ou removida.'),('n_aldeias','Maren acompanha com named_wren e Maren +3. PE-02 é um dos caminhos para chegar a +3.')],
'PE-03':[('m_godric','Com loric_letters_shared, o luto de Godric tem um apoio; sem, é mais solitário.'),('p_decisao','Saber (Rota A): com loric_letters_shared, Godric cita ‘procure acompanhado’ ao decidir a captura.')],
'PE-04':[('z_terreno','Com a missão, a cena ganha uma fala de Edran: ‘Quatro casas. Nenhuma ocupada.’'),('p_ultimas','Com edran_deed_shared, o ‘O terreno é seu se der errado’ de Edran é literal (escritura em nome dos dois).'),('q_ep_edran','Fuga: a casa de Edran existe, com as casas de passarinho nas varas; com widow_jar, a viúva devolve o dinheiro guardado.')],
'PE-05':[('o_irma','A frase ‘Eu caí. Você disse que ia me segurar’ atinge mais. Com danka_named, Vesemir responde ‘Você não é ela. Ela está em Eldraven, com nome e pedra’, e o custo (Vesemir −2) cai.'),('m_nomes','Vesemir enterra o pássaro de madeira com Wren; quem fez PE-05 sabe o quanto isso custa.')],
'PE-06':[('y_voz','Rota A: a chamada ganha as memórias de PE-06. edran_known 0–1: ‘Parceiro’ só com Edran ≥ 25, senão ‘Novato’; 2: limiar cai para 20; 3: Edran responde de olhos abertos e +2.')],
'PE-07':[('k_brasa','Com rhys_known, Rhys pode virar herói local (no caminho Poder, herói oficial da Igreja ou do Império).'),('n_fogueira','Rota B: o que Rhys diz na fogueira muda conforme rhys_name (killed, spared, borrowed).'),('q_ep_rhys','A balada do Velho Cobre é cantada com o verso de Rhys, ou sem.')],
'PE-08':[('k_brasa','Com dunstan_lied, Dunstan já tem a rachadura e vira aliado ao ver os clérigos acenderem o fogo; com dunstan_obeyed, abandona tudo.'),('m_nomes','A reação de Dunstan à morte de Wren reflete a escolha de PE-08.')],
'PE-09':[('m_lysenne','Com lysenne_letter = read, avisar Evelyne custa mais (Lysenne −4); com lied, ela já não acredita no Guardião. Com caelith_promise, Caelith abre a saída da fuga.'),('n_fogueira','O tom do ‘Quieto’ de Lysenne muda com lysenne_letter.'),('q_ep_lysenne','Laço: a carta que Lysenne lê é a mesma, e a resposta é uma linha. Com lied, ela lê tarde demais.')],
'PE-10':[('m_cerco','Com ilaria_list, Ilaria entrega a Brenna os nomes de quem vendeu suprimentos, e o cerco tem um espião a menos. Com exposed, o Sul já a conhece como ‘Illa’.')],
'PE-11':[('p_decisao','Saber (Rota A): com orlan_notes = godric, Godric usa o dado para escolher a captura.'),('m_lysenne','Orlan pode morrer protegendo Lysenne; quem fez PE-11 conhece o homem.')],
'PE-12':[('m_marechal','Com zofia_papers = konrad, Konrad já leu o que Severan assinou, e a escolha de voltar-se ou endurecer pesa mais. Os papéis queimados ou entregues encerram a prova escrita de IN-09.')],
'PE-13':[('y_cassian','Com tobias_ward, Tobias passa despercebido na primeira visita e a escolha ganha uma saída (esconder Tobias). Com seen_by_church, Cassian chega com o relato do sacristão e a pressão sobe.')],
'PE-14':[('z_ajuda','Com aurelian_told_cure ou hospital_truth diferente de lie, a opção Aurelian (aurelian_ally) fica mais barata.'),('y_cassian','Com aurelian_told_cure, o risco de church_knows_nerys sobe.')],
'NA-01':[('z_cor','Com river_home ou river_bridge, a balsa de Odo passa pela casa na água, com uma lamparina acesa; com bride_landed, a noiva aparece na margem com uma criança no colo.')],
'NA-02':[('k_horas','Com bell_restored, a sineira toca o toque ‘três e uma’ quando a vanguarda chega e a evacuação ganha minutos (um aldeão a mais vive; não altera Wren). Ela morre no campanário, salvo com salgueira_prepared.')],
'NA-05':[('n_fogueira','Com portrait_face, o nome público que o mundo grita já traz o rosto; sem rosto, a lenda é só o nome.')],
'NA-07':[('n_aldeias','Com farmer_grain, a caravana tem provisões a mais; com farmer_left, o fazendeiro está na caravana.')],
'NA-08':[('y_festa','Thalvar (se presente) reage à peça: com legend_true, silêncio respeitoso; com legend_heroic, vira as costas (P3 ou P4) ou concorda em silêncio (P1 ou P2).'),('n_fogueira','Com legend_heroic, o nome que o mundo grita é o do herói, e a lenda esconde o custo.')],
'NA-10':[('m_marechal','Com soldier_returned, Konrad recebe o rapaz vivo sob bandeira (Konrad +2) e a escolha de se voltar contra Severan pesa mais; com soldier_hanged, ele sabe e endurece. Com soldier_witness, IN-09 ganha um depoimento vivo.')],
'NA-11':[('m_cerco','Com siege_morale alto, Brenna chega à escolha do cerco com a guarda mais firme (uma fala dela), sem mudar as opções; com siege_requisition, agradece com frieza.')],
'NA-12':[('n_aldeias','Com funeral_voice, voices +1 na caravana e os aldeões do povoado se juntam a ela.')],
'NA-13':[('n_aldeias','Com bellboy_anchored, o menino é uma voz da caravana e fala na fogueira (voices +1).'),('p_nomes','No Anel, a criatura chama também o nome do menino, e o Guardião pode responder por ele.')],
'NA-14':[('q_ep_igreja','Com sacristan_testimony e aurelian_ally, o epílogo da Igreja traz um cisma pequeno: Aurelian com uma testemunha em mãos.')],
'NA-15':[('q_ep_mundo','O livro da estalagem guarda o nome que ele assinou (ou a linha em branco, ou o que a estalajadeira escolheu).')],
'NA-16':[('p_nomes','As lanternas acesas aparecem como pontos de luz entre os nomes que a criatura chama.'),('q_ep_nerys','Epílogo de Namar: as lanternas se repetem; a do Guardião é a que ele acendeu.')],
'IN-01':[('y_voz', 'Com namar_called, Nerys já viu o nome funcionar uma vez (Nerys +1) e conduz o ritual com mais firmeza.')],
'IN-02':[('y_cassian', 'Com condemned_report = cassian, Cassian chega a Salgueira atento a fugitivos e a pressão sobre Tobias sobe; com aurelian, Aurelian pede cuidado em silêncio.')],
'IN-03':[('z_mercador', 'Com piers_covered, Piers entrega a informação de graça (intel_depots); com piers_exposed, a guilda o prendeu e outro mercador atende; com piers_handed, o homem entregue está preso.')],
'IN-04':[('e4_after', 'Com poison_blame, Ingvar chega à sessão seguinte ofendido; com poison_accident, o tom é mais ameno.')],
'IN-05':[('z_terreno', 'Com qualquer desfecho exceto nada, Edran (se presente) diz ‘Isso eu já vi’ diante do campo sem pássaros.')],
'IN-06':[('z_reth', 'Com depots_brenna, Reth não cai de surpresa: o sinal de alerta chega uma hora antes. Reth cai do mesmo jeito.')],
'IN-07':[('m_marechal', 'Com forger_konrad, Konrad sabe que a guerra foi justificada depois, e a escolha de voltar-se contra Severan pesa mais; sem prova, ele endurece.')],
'IN-08':[('z_equipe', 'Com map_restored ou map_private, o mapa de Godric traz o corredor leste completo; sem, o corredor falta e Godric apenas desconfia.')],
'IN-09':[('m_godric', 'Com named_burners entregue aos sobreviventes, Godric ouve o nome e decide se vai atrás dele.'), ('m_marechal', 'Com burners_konrad, Konrad sabe quem queimou, e a escolha de se voltar contra Severan fica mais pesada.')],
'IN-10':[('o_congregacao', 'Com caravan_names copiados, alguns rostos da congregação são os da caravana e o Guardião pode chamá-los pelo nome (uma opção a mais). Com caravan_followed, ele os alcança antes da subida.')],
'IN-11':[('n_dragoes', 'Com dragon_healed, o dragão voa de novo (um vigia a mais em Althor) e Thalvar o traz; com dragon_mercy, Thalvar parte calado.'), ('o_lamento', 'Um vigia a mais, ou a menos, conforme o destino do dragão.')],
'EX-04':[('z_equipe', 'Com marks_godric, Godric ganha a data das rotas e diz que os corredores são antigos, o que reforça a ideia de que a migração tem um propósito.')],
'EX-06':[('n_dragoes', 'Com kharven_shelter, a caravana tem um abrigo conhecido; com kharven_bone, Thalvar leva a lasca a Orruveth.')],
'EX-07':[('n_fogueira', 'Entre os nomes que os companheiros dão ao Guardião entra ‘Seu Guarda’, dito por Maren ou Vesemir (se presentes), que viram o penhasco. Com ex07_wren_name = signed, a voz é de Maren.')],
'EX-08':[('n_aldeias', 'Com salt_caches ≥ 3, a caravana não passa fome na travessia; com salt_caravan, a família se junta a ela.')],
'EX-09':[('o_subida', 'Com roots_rest, a caravana chega ao Anel com a mente descansada (quem ouvia a Chamada dormiu). Com roots_sample, Orruveth se ofende.')],
'EX-10':[('o_subida', 'O Guardião lê o último sinal de Reth; ‘O Norte não responde’ ganha a frase do sinaleiro.')],
'EX-11':[('p_nomes', 'Com fount_rested, quem dormiu responde com mais firmeza à criatura; o sonho dos nomes ressoa na cena.')],
'HC-01':[('q_ep_mundo', 'Contador eco_spared (criaturas poupadas nos contratos HC-01 a HC-07): com 4 ou mais, o epílogo do mundo mostra a fauna voltando ao Sul; com menos, só trechos.')],
'HC-02':[('z_equipe', 'Com wolves_followed, Godric acrescenta ao mapa que os animais também ouvem, o que reforça a hipótese de que a Chamada não age só em gente.')],
'HC-03':[('z_cor', 'Odo (se vivo) comenta o siluro na balsa: poupado, ele agradece; morto, ele não toca no assunto.')],
'HC-05':[('m_marechal', 'Com bear_empire, o intendente imperial fala bem do Guardião; com bear_burned, a notícia chega aos dois lados.')],
'HC-06':[('n_pantano', 'Com giant_killed, as Morvárias dizem ‘Ele era nosso’ ao receber o Guardião; sem a morte, nada muda.')],
'HC-07':[('o_subida', 'Com goat_driven ou goat_hidden, Orruveth (se presente) agradece em silêncio; com goat_hunted, vira as costas.')],
'PE-15':[('n_aldeias','Com mage_families_namar, as famílias reaparecem em Namar entre as vozes da caravana.'),('q_ep_mundo','Poder: com ingvar_notes, as Ilhas exigem de volta as famílias e o Guardião é nomeado num relatório de Ingvar.')],
}
STATUS={}  # quest -> status
for i in range(1,9): STATUS['PE-%02d'%i]='Confirmado'
for i in range(9,16): STATUS['PE-%02d'%i]='Confirmado'
for i in range(1,9): STATUS['NA-%02d'%i]='Confirmado'
for i in range(9,17): STATUS['NA-%02d'%i]='Confirmado'
for i in range(1,12): STATUS['IN-%02d'%i]='Confirmado'
for i in range(1,12): STATUS['EX-%02d'%i]='Confirmado'
for i in range(1,8): STATUS['HC-%02d'%i]='Confirmado'

parsed={}
parsed.update(parse(D+'SEC_PERSONAGEM_1.md')); parsed.update(parse(D+'SEC_PERSONAGEM_2.md'))
import os
for extra in sorted(os.listdir(D)):
    if extra.startswith('SEC_') and extra not in ('SEC_PERSONAGEM_1.md','SEC_PERSONAGEM_2.md') and extra.endswith('.md'):
        parsed.update(parse(D+extra))
Q=json.load(open(os.path.join(AQUI,'plano_missoes.json'),encoding='utf-8'))
def sid(code): return 'sq_'+code.lower().replace('-','')
CATS=[('Missões de personagem','sq_pe','MISSÕES DE PERSONAGEM'),('Contratos de caça','sq_hc','CONTRATOS DE CAÇA'),('Investigações','sq_in','INVESTIGAÇÕES'),('Missões de exploração','sq_ex','MISSÕES DE EXPLORAÇÃO'),('Missões narrativas independentes','sq_na','MISSÕES NARRATIVAS INDEPENDENTES')]
CATDESC={'sq_pe':'Aprofundam um NPC principal fora da trama central.','sq_hc':'Menos numerosos. Cada um esconde uma história pequena sobre caçar o que não deveria ser caçado.','sq_in':'Perguntas com pistas, suspeitos e uma verdade que pode ser parcial.','sq_ex':'Lugares, ruínas e lore. O foco é descobrir.','sq_na':'Pequenas histórias com começo, desenvolvimento e conclusão.'}
spec=[]; qids=[]; echo=[]
for cname,cid,clabel in CATS:
    kids=[]
    for r in Q[cname]:
        code,title,janela,local,gancho,gate,imp=r
        qid=sid(code); qids.append(qid)
        if code in parsed:
            t,b=parsed[code]
            st=STATUS.get(code,'Planejado')
            resumo=clean(' '.join(b['Resumo'])); acesso=clean(' '.join(b['Acesso']))
            node={'id':qid,'label':f'{code} — {t} ({uspan(U[code][0],U[code][1])})','type':'event','status':st,'desc':f'DESBLOQUEIO: {utext(code)}. {resumo} Acesso: {acesso} Local: {local}.','children':[]}
            items=beats(b['Desenvolvimento']); prev=node
            for k,it in enumerate(items,1):
                bn={'id':f'{qid}_b{k}','label':it['title'],'type':'event','status':st,'desc':clean(it['text']),'children':[]}
                prev['children'].append(bn)
                if it['opts']:
                    imp_=('Escolha importante' in it['text'])
                    cn={'id':f'{qid}_c{k}','label':('ESCOLHA IMPORTANTE — ' if imp_ else 'ESCOLHA — ')+it['title'].upper(),'type':'importantChoice' if imp_ else 'choice','status':st,'desc':'Efeitos propostos.' if st!='Confirmado' else 'Efeitos propostos.','children':[]}
                    for j,(ol,od) in enumerate(it['opts'],1):
                        cn['children'].append({'id':f'{qid}_c{k}o{j}','label':ol,'type':'detail','status':st,'desc':od,'children':[]})
                    bn['children'].append(cn)
                prev=bn
            fin=[]
            d_=clean(' '.join(b['Desfechos'])); f_=clean(' '.join(b['Flags'])); p_=clean(' '.join(b['Perda'])); t_=clean(' '.join(b['Tendência'])) if b['Tendência'] else ''
            desc=f'Desfechos: {d_} Flags: {f_} Perda: {p_}'+(f' Tendência: {t_}' if t_ else '')
            prev['children'].append({'id':f'{qid}_fim','label':'Desfechos, flags e perda','type':'detail','status':st,'desc':desc,'children':[]})
            ecos=clean(' • '.join(l.strip().lstrip('- ').strip() for l in b['Ecos'] if l.strip())); npcs=clean(' '.join(b['NPCs secundários']))
            prev['children'].append({'id':f'{qid}_ecos','label':'Ecos e NPCs secundários','type':'detail','status':st,'desc':f'Ecos: {ecos} NPCs secundários: {npcs}','children':[]})
            for n,(pid,txt) in enumerate(ECHOES.get(code,[]),1):
                echo.append({'parent':pid,'id':f'sqe_{code.lower().replace("-","")}_{n}','label':f'Eco de {code} — {t}','type':'detail','status':st,'desc':txt,'children':[]})
        else:
            node={'id':qid,'label':f'{code} — {title} ({uspan(U[code][0],U[code][1])})','type':'event','status':'Planejado','desc':f'DESBLOQUEIO: {utext(code)}. {gancho} Gatilho e perda: {gate} Impacto: {imp} Local: {local}. (A escrever.)','children':[]}
        kids.append(node)
    spec.append({'id':cid,'label':clabel,'type':'chapter','status':'Em desenvolvimento','desc':CATDESC[cid],'children':kids})
root={'id':'sidequests','label':'MISSÕES SECUNDÁRIAS','type':'act','status':'Em desenvolvimento','desc':'60 missões secundárias aprovadas em 29/11/2026 (plano em docs/narrativa/SECUNDARIAS_PLANO.md): 15 de personagem, 7 contratos de caça, 11 investigações, 11 de exploração e 16 narrativas independentes. Começam no Cap. IV; podem ser perdidas por prazo, morte, rota, relação, flag ou par excludente; nunca alteram pontos fixos nem são condição única de um final; somam no máximo +1 por missão e +3 por contador na tendência. Quando uma missão interfere na campanha principal, o eco aparece como nó filho do ponto afetado. Confirmado = escrita e aprovada; Em desenvolvimento = escrita, aguardando aprovação; Planejado = só listada.','children':spec}


PL={'z_reth':'Cap. IX — O Posto de Reth','k_cinzas':'Cap. X — As cinzas','m_nomes':'Cap. XI — A chamada dos nomes','m_godric':'Cap. XI — Godric','n_aldeias':'Cap. XII — O Caminho das Aldeias','p_decisao':'Cap. XIV — A decisão final','z_terreno':'Cap. IX — O terreno vazio','p_ultimas':'Cap. XIV — As palavras antes do Anel','q_ep_edran':'Cap. XV — Epílogo de Edran','o_irma':'Cap. XIII — A irmã','y_voz':'Cap. VIII — A voz (a cura)','k_brasa':'Cap. X — O Dia da Brasa','n_fogueira':'Cap. XII — A fogueira dos nomes','q_ep_rhys':'Cap. XV — Epílogo de Rhys','m_lysenne':'Cap. XI — A fuga de Lysenne','q_ep_lysenne':'Cap. XV — Epílogo de Lysenne','m_cerco':'Cap. XI — O cerco','m_marechal':'Cap. XI — O Marechal','y_cassian':'Cap. VIII — Cassian chega','z_ajuda':'Cap. IX — A quem pedir ajuda','q_ep_mundo':'Cap. XV — Epílogo do mundo','k_horas':'Cap. X — As doze horas','y_festa':'Cap. VIII — A festa','z_cor':'Cap. IX — Os corredores de migração','q_ep_igreja':'Cap. XV — Epílogo da Igreja','p_nomes':'Cap. XIV — Os nomes que o chamam','q_ep_nerys':'Cap. XV — Epílogo de Nerys e Namar','e4_after':'Cap. IV — Depois da sessão do Conselho','o_congregacao':'Cap. XIII — A congregação','n_dragoes':'Cap. XII — A Rota dos Dragões','o_lamento':'Cap. XIII — O lamento dos vigias','z_equipe':'Cap. IX — O conselho da equipe','z_mercador':'Cap. IX — O mercador de Eldraven','o_subida':'Cap. XIII — A subida','n_pantano':'Cap. XII — O Pântano de Nythara'}
for e in echo: e['label']=e['label']+' (árvore de secundárias)'
# --- árvore secundária: cada eco vira um nó "Afeta ..." sob o nó de ecos da missão
import copy
def find(n,i):
    if n['id']==i: return n
    for c in n['children']:
        r=find(c,i)
        if r: return r
side=copy.deepcopy(root)
for e in echo:
    code=e['id'].split('_')[1]  # pe01
    q=find(side,'sq_'+code)
    if q:
        ec=find(q,'sq_'+code+'_ecos')
        if ec: ec['children'].append({'id':'sqa_'+e['id'][4:],'label':'Afeta '+PL[e['parent']],'type':'detail','status':e['status'],'desc':e['desc'],'children':[]})
# --- árvore principal: só os ecos
main_block=('// ===== MISSÕES SECUNDÁRIAS (ecos; gerado por build_sq.py). Árvore completa em arvore_missoes_secundarias.html =====\n'
 'const SQ_ECHOES=%s;\n'
 'const sqFind=(n,id)=>n.id===id?n:n.children.reduce((a,c)=>a||sqFind(c,id),null);\n'
 'SQ_ECHOES.forEach(e=>{const p=sqFind(data,e.parent);if(!p)throw new Error("eco sem pai: "+e.parent);add(p,make(e.id,e.label,e.type,e.desc,e.status))});\n'
 '// ===== FIM MISSÕES SECUNDÁRIAS =====\n')%json.dumps(echo,ensure_ascii=False)
main_wire=('// ===== SQ WIRE =====\nSQ_ECHOES.forEach(e=>{byId[e.parent].kids.push(byId[e.id])});\n// ===== FIM SQ WIRE =====\n')
import re
h=open(HTML,encoding='utf-8').read()
i=h.index('// ===== MISSÕES SECUNDÁRIAS'); j=h.index('// ===== FIM MISSÕES SECUNDÁRIAS =====\n')+len('// ===== FIM MISSÕES SECUNDÁRIAS =====\n'); h=h[:i]+main_block+h[j:]
i=h.index('// ===== SQ WIRE ====='); j=h.index('// ===== FIM SQ WIRE =====\n')+len('// ===== FIM SQ WIRE =====\n'); h=h[:i]+main_wire+h[j:]
h=h.replace('SQ_QUESTS.forEach(i=>DEF.push(i));\n','')
h=h.replace("['sidequests','Secundárias','act'],","")
note=' As missões secundárias estão em arvore_missoes_secundarias.html; seus ecos aparecem aqui como nós “Eco de PE-xx”.'
if note not in h: h=h.replace('docs/narrativa/SISTEMAS.md.");','docs/narrativa/SISTEMAS.md.'+note+'");',1)
open(HTML,'w',encoding='utf-8').write(h)
# --- arquivo da árvore secundária, montado a partir da principal
a=h.index('const acts=['); pre=h[:a]
pre=pre.replace('<title>Realms of Nocthera — Árvore Narrativa</title>','<title>Realms of Nocthera — Missões Secundárias</title>')
pre=re.sub(r'const data=make\("root","REALMS OF NOCTHERA","root","[^"]*"\);','const data=make("root","MISSÕES SECUNDÁRIAS","root","60 missões secundárias da primeira campanha. A campanha principal está em arvore_narrativa_nocthera.html; as missões que interferem nela deixam lá um nó de eco. Registro em docs/narrativa/SECUNDARIAS_PLANO.md, SEC_*.md e SISTEMAS.md (seção 7).");',pre,count=1)
side_js=('const SQ=%s;\nconst SQ_QUESTS=%s;\n'
 'const sqBuild=(s,p)=>{const n=add(p,make(s.id,s.label,s.type,s.desc,s.status));s.children.forEach(c=>sqBuild(c,n));return n};\n'
 'sqBuild(SQ,data);\n')%(json.dumps(side,ensure_ascii=False),json.dumps(qids))
nw=h.index('const NW=232'); dk=h.index('data.kids=[...data.children];\n')+len('data.kids=[...data.children];\n')
mid=h[nw:dk]
wire='(function sqw(n){n.kids=[...n.children];n.children.forEach(sqw)})(byId.sidequests);\n'
eng=h[h.index('const TL={root:'):]
eng=re.sub(r"const CH=\[.*?\];\n","const CH=[['fit','Ver tudo','fit'],['sq_pe','Personagem','chapter'],['sq_hc','Caça','chapter'],['sq_in','Investigações','chapter'],['sq_ex','Exploração','chapter'],['sq_na','Narrativas','chapter'],['|'],['exp','Expandir tudo','expand'],['col','Recolher','collapse']];\n",eng,count=1,flags=re.S)
eng=eng.replace("const DEF=[","SQ_QUESTS.forEach(i=>{});\nconst DEF=SQ_QUESTS.concat([",1)
# fechar o concat: localizar o fim da lista DEF
k=eng.index("const DEF=SQ_QUESTS.concat([")
end=eng.index("];",k)
eng=eng[:end]+"]);"+eng[end+2:]
open(D+'arvore_missoes_secundarias.html','w',encoding='utf-8').write(pre+side_js+mid+wire+eng)
print('ok',len(echo))
