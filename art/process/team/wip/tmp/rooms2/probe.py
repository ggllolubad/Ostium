import sys; sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3')
import table_scriptorium as M, table_shop as ts, numpy as np
S=ts.scene(M,0.0,True); keep=[(t[1],t[0].V.min(0).round(2),t[0].V.max(0).round(2)) for t in S.meshes]
g=S.shot(2,(1010,630,1050,690),only_geo=True); o=np.asarray(g['oid']); 
for i in np.unique(o): print(i,(o==i).sum(),[k[1:] for k in keep if k[0]==i][:1],S.obj[i][:3], np.argwhere(o==i).mean(0)/2+(630,1010))
