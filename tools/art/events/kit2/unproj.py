# unproj.py <scene> "X,Y[,h]" ... : the scene's point that lies under a place of the stage, on the level h (default 0), or, as "X,Y,z=1.2", at the depth z along the world's Z
import sys,json,numpy as np,os
from proj import cam,S
id_=sys.argv[1]; e,a,fov=cam(id_); z=a-e; z/=np.linalg.norm(z); x=np.cross([0,1,0],z); x/=np.linalg.norm(x); y=np.cross(z,x); F=300/np.tan(np.radians(fov/2)); cx,cy,h=json.load(open(f'{S}places/{id_}.json'))['view']; U=h/1000
for q in sys.argv[2:]:
    p=q.split(','); u=cx+(float(p[0])-800)*U; v=cy+(float(p[1])-500)*U; d=x*(u-300)/F+y*(270-v)/F+z; l=p[2] if len(p)>2 else '0'
    k=(float(l[2:])-e[2])/d[2] if l.startswith('z=') else (float(l)-e[1])/d[1]; print(q,np.round(e+d*k,3))
