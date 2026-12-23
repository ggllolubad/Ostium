"""The shop panels' controls: Hild's iron plates, the parchment tags on twine, Godric's slates, the ostia wafer (assets/art/ui/shop). The game
stretches their middles (STYLE_MARGIN in shop_panel.gd: pixels kept at each end), so the middle holds no mark that would smear, and their pixel size
must stay as it is. Drawn at four times and brought down. python3 panels/buttons.py [outdir]"""
from panels.frame import *; from book import *; from pen import Leaf
import cv2
K=4
def shot(s,w,h,mats=None,amb=.44,i=.6,**k):
    o=C.render(s,C.Flat((w/2,h/2),900,0,0),w,h,K,lights=[dict(kind='dir',d=(-.45,-.75,.9),i=i,soft=2)],mats=mats,amb=amb,line=(1.25,.8,.5),wob=.7,ao_res=600,sh_res=1024,verbose=False,**k); a=np.clip(o['hit'],0,1).astype(np.float32)
    sh=cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,1.5*K],[0,1,2.2*K]]),(w*K,h*K)),(0,0),1.6*K)*.55; A=a+(1-a)*sh; return o['rgb']*(a/np.maximum(A,1e-4))[...,None],A
def small(rgb,A,w,h):
    p=cv2.resize((rgb*A[...,None]).astype(np.float32),(w,h),interpolation=cv2.INTER_AREA); a=cv2.resize(A.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA); return p/np.maximum(a,1e-4)[...,None],a
def level(rgb,x0,x1,k=.8):
    """calm the stretched middle: draw its columns together so nothing smears when it is pulled wide"""
    m=rgb[:,x0:x1].mean(1,keepdims=True); x=np.arange(rgb.shape[1]); q=(k*np.clip((x-x0)/(14*K),0,1)*np.clip((x1-x)/(14*K),0,1))[None,:,None]; return rgb*(1-q)+m*q
def plate(st):
    s=C.Scene(); tn={'':'#33343a','_hover':'#45403d','_down':'#2a2b30','_off':'#2c2a2a'}[st]; w,h=260,52; z=0 if st!='_down' else -2
    P=rough_poly([(5,5),(254,4),(256,47),(4,48)],.9,8,3,16); m=prism(P,7,2.4,3,L=6).dent(.75,13,5); s.put(m.move(0,0,z).setup('iron',tone=tn,rust=.75 if st=='_off' else .4,bright=.25 if st=='_off' else .8,size=12,scratch=.5))
    for x,q in ((13,1),(247,2)): s.put(nail(x,26,z+6.4,4.2,q+3,tone='#4a4b52'))
    rgb,A=shot(s,w,h,amb=.36 if st in('_down','_off') else .44,i=.4 if st in('_down','_off') else .6); y,x=np.mgrid[0:h*K,0:w*K]/K
    if st=='_hover': e=np.exp(-(np.minimum(np.minimum(x-4,255-x),np.minimum(y-4,48-y))/7)**2*(1)); rgb=rgb*(1+e[...,None]*np.float32([.9,.28,-.1]))+e[...,None]*np.float32([.16,.05,.0])        # warm from the fire at its edges
    return small(level(rgb,28*K,232*K),A,w,h)
def tag(st):
    s=C.Scene(); w,h=260,56; tn={'':'#cdb98a','_hover':'#dccb9e','_down':'#b7a274','_off':'#a59b85'}[st]; P=np.array([(5,28),(20,6),(254,4),(256,51),(20,50)]); U=rough_poly(P,1.1,7,4,20)
    m=cut(prism(U,2.6,.9,2,L=6),hull([(20,28,-5,3.6),(20,28,9,3.6)],9)); m.V[:,2]+=2.2*np.sin(m.V[:,0]*.06)*np.clip((40-m.V[:,0])/40,0,1)+2.6*np.exp(-((m.V[:,0]-256)/9)**2)*np.abs(m.V[:,1]-28)/24; m.UV=np.stack([m.V[:,0]/w,m.V[:,1]/h],1); s.put(m.move(0,0,2).setup('vellum',tone=tn,W=w,H=h,age=.8,edge_px=7,pores=.5,stain=.3))
    for d in (-1,1): s.put(tube(curve([(20,28+d,1),(17,28+d*4,7),(9,28+d*9,7),(1,28+d*15,3)],14),1.7,7).setup('rope',tone='#8a7348' if st!='_off' else '#7d7262',lay=2.6,edge=.7))
    s.put(hull([(18,26,6,2.4),(22,29,6,2.4),(19,31,7,2)],7).setup('rope',tone='#8a7348',lay=2.6,edge=.7))      # knotted over the hole, so no ring looks out
    rgb,A=shot(s,w,h,amb=.5,i=.55 if st!='_down' else .42)
    if st=='_hover': y,x=np.mgrid[0:h*K,0:w*K]/K; e=np.exp(-(np.minimum(255-x,np.minimum(y-5,50-y))/2.2)**2)*np.clip((x-22)/8,0,1); rgb=rgb*(1-e[...,None]*.55)+e[...,None]*.55*C.hexc('#8a1a14')
    return small(level(rgb,40*K,238*K,.7),A,w,h)
def slate(st):
    s=C.Scene(); w,h=240,52; z=-3 if st=='_down' else 0; tn={'':'#262b30','_hover':'#333b42','_down':'#1d2125','_off':'#34373a'}[st]; wd={'':'#6a4b30','_hover':'#7d5a39','_down':'#54391f','_off':'#544a3e'}[st]
    s.put(prism(rough_poly([(8,8),(232,8),(232,44),(8,44)],.5,8,2,14),4,.8,1,L=8).move(0,0,z).setup('slate',tone=tn,chalk=.35))
    for (a,b,c,d,q) in ((3,3,237,10,1),(3,42,237,49,2),(3,4,11,48,3),(229,4,237,48,4)): s.put(plank(a,b,c,d,z=0,d=8,seed=q,r=1.6,L=8,dent=.5,tone=wd,knots=0,ring=3,saw=0))
    for x,y in ((7,7),(233,7),(7,45),(233,45)): s.put(hull([(x+u,y+v,8.6,.8) for u in (-1.4,1.4) for v in (-1.2,1.4)],5).setup('oak',tone='#94724b',knots=0,edge=.5))
    rgb,A=shot(s,w,h,amb=.46 if st!='_down' else .38,i=.55 if st!='_off' else .4); return small(level(rgb,22*K,218*K),A,w,h)
def wafer():
    s=C.Scene(); w=48; m=lathe([(.01,0),(15,0),(18.5,.4),(20.5,1.6),(20.8,3.4),(19.6,4.6),(.01,4.8)],40).dent(.55,9,3).rot('x',90); m.V[:,2]*=-1 if m.V[:,2].mean()<0 else 1; s.put(m.move(23,23,0).setup('bone',tone='#cdbd97'))
    for q in range(4):                                       # the baker's iron left a cross in it, arms widening outward; one arm printed thin
        a=q*np.pi/2+.05; k=(1,1,.8,1)[q]; P=[(23+np.cos(a+d)*r*k,23+np.sin(a+d)*r*k) for r,d in ((1.3,-.7),(14.2,-.40),(14.2,.40),(1.3,.7))]; s.put(prism(P,1.2,.6,1).move(0,0,4.4).setup('bone',tone='#a48d62',edge=.55))
    return shot(s,w,w,amb=.5)
def main(out):
    os.makedirs(out,exist_ok=True)
    for f in (plate,tag,slate):
        for st in ('','_hover','_down','_off'): r,a=f(st); C.save(f'{out}/{f.__name__}{st}.png',r,a)
    r,a=wafer(); r,a=small(r,a,144,144); C.save(f'{out}/wafer.png',r,a)
if __name__=='__main__': main(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/ui/shop'))
