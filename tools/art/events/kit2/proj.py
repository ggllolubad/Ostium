# proj.py <scene> "x,y,z" ... : where points of a scene lie on the stage
import re,sys,json,numpy as np
import os; S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../')
def cam(id_):
    t=open(f'{S}scenes/{id_}.cpp').read(); m=re.search(r'camera\(\{([^}]*)\}, \{([^}]*)\}, ([\d.]+)f?\)',t); f=lambda s:np.array([float(v.strip().rstrip('f')) for v in s.split(',')]); return f(m[1]),f(m[2]),float(m[3])
def stage(id_,p):
    e,a,fov=cam(id_); z=a-e; z/=np.linalg.norm(z); x=np.cross([0,1,0],z); x/=np.linalg.norm(x); y=np.cross(z,x); F=300/np.tan(np.radians(fov/2)); q=np.array(p)-e; u=300+F*(q@x)/(q@z); v=270-F*(q@y)/(q@z); cx,cy,h=json.load(open(f'{S}places/{id_}.json'))['view']; U=h/1000; return round((u-cx)/U+800),round((v-cy)/U+500),round(q@z,2)
if __name__=='__main__':
    for a in sys.argv[2:]: print(a,stage(sys.argv[1],[float(v) for v in a.split(',')]))
