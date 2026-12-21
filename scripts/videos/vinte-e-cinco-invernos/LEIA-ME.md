# Piloto de Vinte e Cinco Invernos

Fontes do piloto (ver `docs/VINTE_E_CINCO_INVERNOS_PILOTO.md`). Precisa do repositório `claude-animation-skills` em
`/home/user/claude-animation-skills` (`bash kit/setup.sh`).

```bash
python3 - <<'PY'   # monta os modelos
open('lp.html','w').write(open('lp.src.html').read().replace('/*GL*/',open('gl.js').read()))
open('ps2.html','w').write(open('ps2.head.html').read()+open('ps2.scene.js').read())
PY
python3 build_lp.py lpA.json; python3 build_lp.py lpB.json; python3 build_ps2.py ps2.json
printf "file 'pilot-lpA.mp4'\nfile 'pilot-ps2.mp4'\nfile 'pilot-lpB.mp4'\n" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -an -c:v libx264 -pix_fmt yuv420p -crf 18 piloto.mp4
```

`narr.json` guarda as falas com tempos estimados; troque pelos tempos reais da transcrição quando a narração existir.
Render medido: LP 35 s em ~10 min, PS2 12 s em ~3,5 min.
