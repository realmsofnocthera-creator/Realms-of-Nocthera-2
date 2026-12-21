#!/usr/bin/env python3
"""Piloto de Vinte e Cinco Invernos: parte low poly. python3 build_lp.py spec.json [--snap t,t]"""
import sys
from pathlib import Path
sys.path.insert(0, '/home/user/claude-animation-skills/kit')
import anim
DEFAULTS = {'narr': [], 'offset': 0, 'endcard': None, 'dur': 35, 'hold': 0, 'warp': None, 'cards': None}
anim.build(Path(__file__).parent / 'lp.html', DEFAULTS, duration=lambda s: float(s['dur']), three=True)
