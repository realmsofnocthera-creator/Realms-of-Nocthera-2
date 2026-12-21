#!/usr/bin/env python3
"""Vinte e Cinco Invernos, episódio 1: trechos low poly. python3 build_ep1.py spec.json [--snap t,t]"""
import sys
from pathlib import Path
sys.path.insert(0, '/home/user/claude-animation-skills/kit')
import anim
DEFAULTS = {'offset': 0, 'dur': 10, 'rate': 1, 'cards': None, 'names': None, 'titleAt': None, 'endcard': None, 'dbg': None}
anim.build(Path(__file__).parent / 'ep1.html', DEFAULTS, duration=lambda s: float(s['dur']), three=True)
