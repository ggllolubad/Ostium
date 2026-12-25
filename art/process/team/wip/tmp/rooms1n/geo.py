import sys,os
sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3'); os.chdir('/home/claude/ostium/art/abbey_mock/ink3')
import importlib,numpy as np
import table_shop as ts,bake
n=sys.argv[1]; M=importlib.import_module('table_'+n); ts.hidden(M)
S=ts.scene(M,0.0,True); g=S.shot(2.0,(-160,-100,1760,1100),only_geo=True)
np.savez('/home/claude/team/tmp/rooms1n/geo_%s.npz'%n,Z=np.asarray(g['Z']).astype(np.float32),oid=np.asarray(g['oid']).astype(np.int32),view=np.array(S.view,float))
print(n,S.view)
