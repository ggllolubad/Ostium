"""Every loose piece of a figure swung to its limits, both ways: holes behind it, bare edges, a wrong order against arm, door or leg show here before any motion does.
OUT=<dir with ang_<key>.json> python3 swing.py <figure> [motion number]     writes OUT/swing_<figure>.jpg: a row a piece (one way, as drawn, the other way), then all of them together on the whole figure. ROOT, FINE: as gamezones.py. motion: in that pose of the sheets (1 is rest)"""
import sys,os,json,numpy as np,cv2
from gamezones import load,add,draw,light,fine,H
PM=dict(hang=60.,plumb=60.,panel=60.,upright=0.,cape=30.,cloth=32.,sleeve=60.,hair=30.,skirt=12.,strap=10.)
def pic(p,cell,t):
    p=light(p)+np.array([.50,.494,.478],np.float32)*(1-np.clip(p[...,3:4],0,1));h,w=p.shape[:2];p=(np.clip(cv2.resize(p[...,::-1],(cell,round(cell*h/w)),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8);cv2.putText(p,t,(8,22),0,.55,(255,255,255),3);cv2.putText(p,t,(8,22),0,.55,(30,30,160),1);p[:,-2:]=40;p[-2:]=40;return p
def main(fig,mo=1):
    import rig_out
    D=os.environ.get('OUT','/tmp')+'/';key=rig_out.RIGS[fig]['key'];root=os.environ.get('ROOT',H).rstrip('/')+'/'
    if os.environ.get('FINE'): root=fine(fig,float(os.environ['FINE']),D)
    A=json.load(open(D+f'ang_{key}.json'));J,Ls=load(root,key);a0=A[mo-1];B=J['bones'];L={b:v for b,v in B.items() if v.get('dyn')};lim=lambda b:min(PM.get(L[b]['dyn'],32.) if isinstance(L[b]['dyn'],str) else float(L[b]['dyn'].get('max',32.)),60.);rows=[]
    def shot(turn,c,wide,tall,cell,t):
        x={b:list(m) for b,m in a0['x'].items() if b not in L};a=dict(angles={k:v for k,v in a0['angles'].items() if k not in L});T={b:np.array([[m[0],m[2],m[4]],[m[1],m[3],m[5]],[0,0,1]]) for b,m in x.items()}
        add(T,J,a,turn)
        s=cell*1.25/wide;w,h=int(wide*s),int(tall*s);V=np.array([[s,0,w/2-c[0]*s],[0,s,h/2-c[1]*s],[0,0,1]]);return pic(draw(Ls,T,a['angles'],V,w,h),cell,t)
    tips={}
    for b in L:
        q=[l for l,*_ in Ls if l['bone']==b];x0=min(l['pos'][0] for l in q);y0=min(l['pos'][1] for l in q);x1=max(l['pos'][0]+l['size'][0] for l in q);y1=max(l['pos'][1]+l['size'][1] for l in q);c=np.array([(x0+x1)/2,(y0+y1)/2]);wide=max(x1-x0,y1-y0)*1.35+30
        rows.append(np.hstack([shot({b:g},c,wide,wide,420,f'{b} {g:+.0f}') for g in (-lim(b),0.,lim(b))]))
    X=[J['ink'][i] for i in range(4)] if isinstance(J.get('ink'),list) else [0,0,360,492];c=np.array([(X[0]+X[2])/2,(X[1]+X[3])/2]);rows.append(np.hstack([shot({b:g*lim(b) for b in L},c,X[2]-X[0]+60,X[2]-X[0]+60 if X[2]-X[0]>X[3]-X[1] else X[3]-X[1]+40,420,f'all {t}') for g,t in ((-1.,'one way'),(0.,'as drawn'),(1.,'the other way'))]))
    cv2.imwrite(D+f'swing_{fig}.jpg',np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,90]);print(fig,{b:round(lim(b)) for b in L},D+f'swing_{fig}.jpg')
if __name__=='__main__': main(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 1)
