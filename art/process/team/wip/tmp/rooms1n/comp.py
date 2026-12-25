"""comp.py <shop> <figure.png> <out.jpg> [x0 y0 x1 y1 stage] [k]: the draft figure in its room: room, keeper (lit roughly), what is nearer by the kept depth, the goods as the game lays them"""
import sys,json,os,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3'); os.chdir('/home/claude/ostium/art/abbey_mock/ink3')
import table_cam as tc
R='/home/claude/ostium/assets/art/hub/tables/'; T='/home/claude/team/tmp/rooms1n/'
CF=dict(almonry=(-.02,0,4.80,4.38),cellarium=(-.10,-.06,4.30,None),infirmarium=(-.22,0,4.30,3.44)); CF.update(json.load(open(T+'cf.json')) if os.path.exists(T+'cf.json') else {})
shop,fig,out=sys.argv[1:4]; box=[float(v) for v in sys.argv[4:8]] if len(sys.argv)>7 else [0,0,1600,1000]; k=float(sys.argv[8]) if len(sys.argv)>8 else 2
J=json.load(open(R+shop+'/table.json')); C=tc.Cam(**J['room']); G=tc.Cam(**J['camera']); kx,ky,kz,oz=CF[shop]
g=np.load(T+'geo_%s.npz'%shop); Z=g['Z']
im=np.asarray(Image.open(R+shop+'/room/room.webp').convert('RGB'),np.float32)
q=C.toC((kx,ky,kz)); p=C.stage((kx,ky,kz)); sc=C['FL']/q[2]/325; b=[p[0]-300*sc,p[1]-790*sc,600*sc,820*sc]
def lay(f):
    a=Image.open(f).convert('RGBA').resize((round(b[2]*2),round(b[3]*2)),Image.LANCZOS); L=Image.new('RGBA',(3840,2400)); L.paste(a,(round((b[0]+160)*2),round((b[1]+100)*2))); return np.asarray(L,np.float32)
A=lay(fig); arm=fig.replace('.png','_arm.png'); near=Z<q[2]
Y=C['E']-(np.arange(2400)/2-100+.25-C['HZ'])/C['FL']*Z.T; near&=(Y.T>.035)
if oz and os.path.exists(arm):
    from scipy.ndimage import binary_dilation
    m=binary_dilation(lay(arm)[...,3]>60,iterations=5); near=np.where(m,Z<oz-C['cz'],near)
a=A[...,3:]/255*(~near)[...,None]; tint=np.array((.70,.62,.50))*{'almonry':1.05,'cellarium':.85,'infirmarium':.95}[shop]
im=im*(1-a)+A[...,:3]*tint*a; I=Image.fromarray(im.clip(0,255).astype(np.uint8)).convert('RGBA')
goods=dict(almonry=[('flask','fl_salts',J.get('flasks',{}).get('at',[0]*4)[0]),('flask','fl_fire',J.get('flasks',{}).get('at',[0]*4)[1]),('flask','fl_steam',J.get('flasks',{}).get('at',[0]*4)[2]),('flask','fl_brine',J.get('flasks',{}).get('at',[0]*4)[3])]).get(shop,[])
for pl,i,at in goods:
    M=json.load(open(R+shop+'/items/room_%s.json'%pl)); i=i if i in M else sorted(M)[len(at)+int(at[0])//100%len(M)-1]; d=M[i]; y=J['places'][pl]['y']; w=G.at(at[0],at[1],y); s=C.stage(w); f=C.scale(w)/C.scale(w)
    t=Image.open(R+shop+'/items/room_%s.webp'%pl).convert('RGBA').crop((d['r'][0],d['r'][1],d['r'][0]+d['r'][2],d['r'][1]+d['r'][3])).resize((max(1,round(d['w'][0]*2)),max(1,round(d['w'][1]*2))),Image.LANCZOS); I.alpha_composite(t,(round((s[0]+d['o'][0]+160)*2),round((s[1]+d['o'][1]+100)*2)))
I=I.convert('RGB').crop([round((box[0]+160)*2),round((box[1]+100)*2),round((box[2]+160)*2),round((box[3]+100)*2)]); I=I.resize((round(I.width*k/2),round(I.height*k/2)),Image.LANCZOS); I.save(T+out if not out.startswith('/') else out,quality=92); print(I.size)
