#!/usr/bin/env python3
"""Vinte e Cinco Invernos, episódio 1: trecho PS2. python3 build_ps2.py spec.json [--snap t,t]"""
import sys
from pathlib import Path
sys.path.insert(0, '/home/user/claude-animation-skills/kit')
import anim
DEFAULTS = {'offset': 112.1, 'rate': 1, 'title': 'DÍVIDA: 2.100', 'sub': 'dia 12 de 40', 'dur': 23.7333, 'cards': None}
open(Path(__file__).parent / 'ps2.html', 'w').write(open(Path(__file__).parent / 'ps2.head.html').read() + open(Path(__file__).parent / 'ps2.scene.js').read())
anim.build(Path(__file__).parent / 'ps2.html', DEFAULTS, duration=lambda s: float(s['dur']), three=True)
