import sys,json,numpy as np
sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3'); import table_cam as tc
shop=sys.argv[1]; J=json.load(open('/home/claude/ostium/assets/art/hub/tables/%s/table.json'%shop)); C=tc.Cam(**J['room']); g=np.load('geo_%s.npz'%shop)
for a in sys.argv[2:]:
    x,y=map(int,a.split(',')); z=float(g['Z'][y,x]); X,Y=x/2-160,y/2-100; d=C.rays(np.array([X]),np.array([Y]))[0]; print(a,'stage',(X,Y),'oid',g['oid'][y,x],'world',np.round(np.array([C['cx'],C['E'],C['cz']])+d*z,3))
