#!/usr/bin/env python3
"""Instala as artes das Caçadas dos Dragões (Kaldrun e o Devorador de Essência), entregues pelo Yuri em 19/12/2026.

Uso: instalar-dragoes.py <pasta-com-os-zips-extraidos>
 - <pasta>/fase1/...       folhas dos dragões (parado, ataque, fúria) e retratos
 - <pasta>/arenas/...      arenas (estáticas e loops de 8 s)
 - <pasta>/interface/...   a interface (C1 a C26)
 - <pasta>/armas/...       os ícones das armas Míticas e Divinas (24)
Não destrutivo: só escreve arquivos novos dos dragões. Os vídeos saem em AV1 e H.264 (como os mapas da Caçada)."""
import io, json, os, shutil, subprocess, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IMG = os.path.join(RAIZ, 'src/assets/images/cacada-dragoes')
PUB = os.path.join(RAIZ, 'public/images/cacada-dragoes')
VID = os.path.join(RAIZ, 'public/videos/cacada-dragoes')
LIMITE = 350 * 1024

def webp(origem, destino, lossless=True):
    im = Image.open(origem).convert('RGBA')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    for q in (None, 95, 90, 85, 80, 75):
        buf = io.BytesIO()
        if q is None and lossless: im.save(buf, 'WEBP', lossless=True, method=6)
        elif q is not None: im.save(buf, 'WEBP', quality=q, method=6)
        else: continue
        if buf.tell() <= LIMITE: break
    open(destino, 'wb').write(buf.getvalue())
    return buf.tell()

def main():
    base = sys.argv[1]
    # 1) dragões (folhas e manifesto)
    man = json.load(open(os.path.join(base, 'fase1/manifesto-sugerido.json')))
    saida = {}
    for id_, nome in (('kaldrun', 'kaldrun'), ('devorador-de-essencia', 'devorador')):
        entrada = {}
        for chave, sufixo in (('idle', 'parado'), ('ataque', 'ataque'), ('furia', 'furia')):
            m = man[f'dragao-{nome}-{sufixo}']
            n = webp(os.path.join(base, f'fase1/dragao-{nome}-{sufixo}.png'), os.path.join(PUB, f'{id_}-{chave}.webp'))
            print(id_, chave, n)
            entrada[chave] = {'quadros': m['quadros'], 'largura': m['largura'], 'altura': m['altura'], 'ms': m['ms'], **({'impacto': m['impacto']} if 'impacto' in m else {})}
        saida[id_] = entrada
        webp(os.path.join(base, f'fase1/retrato-{nome}@4x.png'), os.path.join(IMG, f'retrato-{id_}.webp'))
    json.dump(saida, open(os.path.join(RAIZ, 'src/assets/dragoesManifesto.json'), 'w'), indent=1)
    # 2) arenas
    for id_, nome in (('kaldrun', 'kaldrun'), ('devorador-de-essencia', 'devorador')):
        for fase, suf in (('1', ''), ('3', '-fase3')):
            est = os.path.join(base, f'arenas/estaticas/arena-{nome}{suf}.png')
            n = webp(est, os.path.join(PUB, f'arena-{id_}-f{fase}.webp'), lossless=False)
            print('arena', id_, fase, n)
            loop = os.path.join(base, f'arenas/loops/arena-{nome}{suf}.mp4')
            os.makedirs(VID, exist_ok=True)
            alvo = os.path.join(VID, f'arena-{id_}-f{fase}-v1')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', loop, '-an', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', alvo + '.h264.mp4'], check=True)
            r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', loop, '-an', '-c:v', 'libsvtav1', '-crf', '40', '-preset', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', alvo + '.av1.mp4'])
            if r.returncode != 0:
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', loop, '-an', '-c:v', 'libaom-av1', '-crf', '42', '-b:v', '0', '-cpu-used', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', alvo + '.av1.mp4'], check=True)
            print(' vídeos', os.path.getsize(alvo + '.h264.mp4'), os.path.getsize(alvo + '.av1.mp4'))
    # 3) interface
    pasta = os.path.join(base, 'interface')
    for f in sorted(os.listdir(pasta)):
        if f.endswith('.png'):
            webp(os.path.join(pasta, f), os.path.join(IMG, 'interface', f[:-4] + '.webp'))
    # 4) armas (Míticas e Divinas)
    pasta = os.path.join(base, 'armas/icones')
    for f in sorted(os.listdir(pasta)):
        if f.endswith('.png'):
            webp(os.path.join(pasta, f), os.path.join(IMG, 'armas', f[:-4] + '.webp'))

if __name__ == '__main__':
    main()
