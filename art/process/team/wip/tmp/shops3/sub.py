import sys,os
sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3'); sys.argv=['x','things']
import table_scriptorium as M, shoot
M._things_ground()
K=[k for k in M.THINGS if k.startswith('tab_')]
os.makedirs('/home/claude/team/tmp/shops3/sub',exist_ok=True)
shoot.things(M.LAY,{k:M.THINGS[k] for k in K},'/home/claude/team/tmp/shops3/sub')
