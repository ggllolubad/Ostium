"""Six quieter bullseyes for "weak" (a proposal, not in the game; pics/fight_quieter_bullseyes.jpg). `notched` is the one recommended.
Run: python3 art/process/handover/quieter_bullseyes.py <out folder> -> <name>_<course>.png and sheet.png. To use one: copy its seven pictures over
assets/art/ui/signs/aim/<course>_weak.png (192 px, the same size)."""
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../../tools/art/ui"))
import foe_signs as F
from foe_signs import *
import signs as G, kit
OX,INKC,OCH,STR,PALE_="7e2620","2a211b","a98546","d9bd84","f3e6c6"
def base(p,c,r=14.4): m=p.pen().circle(C,C,r).get(); solid(p,m,c,w=.6)
ring=lambda r,x=C,y=C,n=60:[(x+np.cos(t)*r,y+np.sin(t)*r) for t in np.linspace(0,6.283,n,endpoint=False)]
def rg(p,c,r,w): p.over(col(c),p.pen().line(ring(r),w,3,0,0,closed=True).get())
def thin(p,k): base(p,PALE_); rg(p,OX,13.1,2.3); rg(p,INKC,9.9,.7); sign_on(p,k,C,C,7.2)
def ink(p,k): base(p,"e9dcbc"); rg(p,INKC,13.3,2.0); rg(p,INKC,10.4,1.5); p.over(col("f2b54a"),p.pen().circle(C,C,8.8).get()); rg(p,INKC,8.8,.8); sign_on(p,k,C,C,6.4,0,.42,3.2)
def ochre(p,k): base(p,OCH); rg(p,INKC,11.4,1.5); m=p.pen().circle(C,C,9.0).get(); p.over(col(PALE_),m); rg(p,INKC,9.0,.9); sign_on(p,k,C,C,6.9)
def notched(p,k):
    q=p.pen()
    for i in range(4):
        a=i*np.pi/2+np.pi/4; q.line([(C+np.cos(t)*13.3,C+np.sin(t)*13.3) for t in np.linspace(a-.50,a+.50,16)],2.9,3,0,0)
        q.poly(turn([(9.6,0),(15.2,-3.5),(15.2,3.5)],i*np.pi/2))
    solid(p,q.get(),"97301f",w=.8); disc(p,9.0); sign_on(p,k,C,C,6.9)
def straw(p,k):
    base(p,STR)
    for r in(13.0,11.2): rg(p,"9c7a42",r,.7)
    rg(p,OX,9.7,1.9); m=p.pen().circle(C,C,8.7).get(); p.over(col(PALE_),m); sign_on(p,k,C,C,6.8)
def iron_(p,k):
    q=p.pen().line(ring(12.6),2.2,3,0,0,closed=True)
    for i in range(4): q.line(turn([(9.2,0),(15.6,0)],i*np.pi/2),2.4,3,0,0)
    m0=p.pen().circle(C,C,12.6).get(); p.over(col("d9cba8"),m0); solid(p,q.get(),"b0573a",w=.9); disc(p,8.8); sign_on(p,k,C,C,6.8)
V={"thin":thin,"ink":ink,"ochre":ochre,"notched":notched,"straw":straw,"cross":iron_,"red":W2,"arrows":W1}
import cv2
def save(p,f):
    a=np.dstack([np.clip(p.rgb,0,1),np.clip(p.a,0,1)]); u=(a*255+.5).astype(np.uint8); cv2.imwrite(f,cv2.cvtColor(u,cv2.COLOR_RGBA2BGRA))
if __name__=="__main__":
    import os
    o=os.path.join(sys.argv[1] if len(sys.argv)>1 else '/tmp/bullseyes',''); os.makedirs(o,exist_ok=True)
    for n,f in V.items():
        for k in K.HUE: p=Pic(W,W); f(p,k); save(p,o+n+'_'+k+'.png')
    from PIL import Image
    S=Image.new('RGB',(8*200,520),(46,50,56))
    for i,n in enumerate(V):
        for j,k in enumerate(('fire','physical')): a=Image.open(o+n+'_'+k+'.png'); S.paste(a,(4+i*200,4+j*200),a)
        x=4+i*200
        for k,h in(('fire',36),('water',36),('frost',36),('fire',24)): a=Image.open(o+n+'_'+k+'.png').resize((h,h),Image.LANCZOS);S.paste(a,(x,430),a);x+=h+8
    S.save(o+'sheet.png')
