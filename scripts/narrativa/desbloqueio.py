"""Capítulo em que cada missão secundária abre e o último em que fica disponível (fonte: SECUNDARIAS_PLANO.md, seção 4b).
Usado por gerar_arvores.py. Ao mudar uma janela aqui, rode o gerador e atualize o plano e o documento do lote."""
import re
# id: (abre, último capítulo disponível, nota)
R=['IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV']
U={
'PE-01':('VIII','IX',''),'PE-02':('VII','IX','Rota B: abre quando Godric volta à Estação'),'PE-03':('VII','IX','só Rota A'),'PE-04':('VIII','IX',''),
'PE-05':('VII','IX',''),'PE-06':('VII','VIII','só Rota A; fecha no dia 3 do Cap. VIII (o ritual)'),'PE-07':('IV','XI','Rota B: antes do Cap. VII'),'PE-08':('VII','IX',''),
'PE-09':('V','VI','só Rota A'),'PE-10':('VIII','IX','só Rota A'),'PE-11':('V','IX','só Rota A'),'PE-12':('X','XI','antes da cena do Marechal'),
'PE-13':('VI','VIII','fecha no dia 3 do Cap. VIII'),'PE-14':('VII','IX',''),'PE-15':('IX','XI',''),
'HC-01':('IV','VI',''),'HC-02':('VII','IX',''),'HC-03':('VII','IX',''),'HC-04':('X','XII',''),'HC-05':('X','XII',''),'HC-06':('XII','XII','só no Caminho das Aldeias ou do Pântano'),'HC-07':('XIII','XIII','só na Estrada Imperial ou na Rota dos Dragões'),
'IN-01':('VI','VII',''),'IN-02':('VII','IX',''),'IN-03':('V','VIII',''),'IN-04':('IV','VI','só Rota A'),'IN-05':('VII','IX',''),'IN-06':('VIII','IX',''),'IN-07':('X','XII',''),'IN-08':('VII','VIII',''),'IN-09':('X','XI','par excludente com PE-12'),'IN-10':('XII','XIII','só nas estradas do norte'),'IN-11':('IX','XI','só se dragon_shot'),
'EX-01':('IV','IX',''),'EX-02':('VII','IX',''),'EX-03':('VII','IX',''),'EX-04':('VII','IX',''),'EX-05':('VII','IX',''),'EX-06':('X','XII',''),'EX-07':('X','XII',''),'EX-08':('X','XII',''),'EX-09':('XIII','XIII','só na Rota dos Dragões ou no Caminho das Aldeias'),'EX-10':('XIII','XIII','só na Estrada Imperial'),'EX-11':('XIII','XIV','fecha antes do Anel'),
'NA-01':('IV','VI',''),'NA-02':('IV','VIII',''),'NA-03':('IV','VI',''),'NA-04':('IV','VI',''),'NA-05':('VIII','IX',''),'NA-06':('VII','IX',''),'NA-07':('VII','IX',''),'NA-08':('VIII','VIII','só no dia da festa'),'NA-09':('VII','IX',''),'NA-10':('X','XII',''),'NA-11':('X','XII','só Rota A'),'NA-12':('XI','XII','abre depois da chamada dos nomes'),'NA-13':('XI','XII','abre depois da chamada dos nomes'),'NA-14':('X','XII',''),'NA-15':('XII','XIII','só nas estradas do norte'),'NA-16':('XIII','XIII','exige Bram na caravana, a lanterna das Morvárias ou a lanterna da gruta (EX-02)'),
}
def nxt(c): return R[R.index(c)+1]
def span(a,b): return f'Cap. {a}' if a==b else f'Caps. {a}–{b}'
def text(c):
    a,b,n=U[c]
    if 'dia 3' in n:
        return f'Abre no Cap. {a}; fecha no dia 3 do Cap. VIII, antes do ritual da cura'+(' (só Rota A)' if 'Rota A' in n else '')
    fecha=nxt(b) if b!='XV' else 'o fim da campanha'
    t=f'Abre no Cap. {a}; disponível {span(a,b).lower().replace("caps.","nos caps.").replace("cap.","no cap.")}'
    return (f'Abre no Cap. {a}; fecha ao começar o Cap. {fecha}' if b!='XV' else f'Abre no Cap. {a}')+(f' ({n})' if n else '')
