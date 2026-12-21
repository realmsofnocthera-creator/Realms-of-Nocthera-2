import sys
from pathlib import Path
sys.path.insert(0,'/home/user/claude-animation-skills/kit')
import anim
anim.build(Path(__file__).parent/'ps2.html',{'narr':[],'offset':35,'title':'DÍVIDA','sub':'','dur':12,'warp':None,'cards':None},duration=lambda s: float(s['dur']),three=True)
