# Vinte e Cinco Invernos · Episódio 1 (A Dívida): fontes do render

Precisa do kit de `claude-animation-skills` (HyperFrames 0.8.34 + three.js), em `/home/user/claude-animation-skills/kit`.
Os construtores trazem esse caminho no início; ajuste-o se o kit estiver em outro lugar.

1. `python3 legendas.py`: lê `words.json` (a transcrição do ElevenLabs) e escreve `cards.json`.
2. `python3 montar.py`: monta `ep1.html` (`head.html` + `gl.js` + `shots.js` + `tail.js`) e as specs dos trechos
   (`ep1-A1.json`, `ep1-A2.json`, `ep1-B.json` e `ep1-teste.json`). A spec do trecho PS2, `ep1-P.json`, vem junto.
3. Renderize os trechos (podem rodar em paralelo):
   `python3 build_ep1.py ep1-A1.json`, `python3 build_ep1.py ep1-A2.json`, `python3 build_ep1.py ep1-B.json` e
   `python3 build_ps2.py ep1-P.json`. Para ver só alguns quadros, acrescente `--snap 10,20.5`.
4. Junte tudo:

```bash
printf "file 'ep1-A1.mp4'\nfile 'ep1-A2.mp4'\nfile 'ep1-P.mp4'\nfile 'ep1-B.mp4'\n" > lista.txt
ffmpeg -f concat -safe 0 -i lista.txt -i narracao.mp3 -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -crf 18 -r 30 \
  -c:a aac -b:a 192k -af "atempo=1.01,apad" -t 150 ep1.mp4
```

Os planos usam o **tempo da voz original**. O vídeo anda com `t = (tempo local + offset) x rate`, e `rate` = 1,01 porque a voz
vai acelerada 1%.
