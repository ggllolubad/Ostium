"""What a layer has where other layers cover it at rest: a swing or a bend uncovers it, and there it must be plain (its own stuff, its own outer edge; no scraps of ink, no blood, no other piece's shade). This finds what is not.
OUT=<dir> python3 hidden.py <figure> [layer ...]     writes OUT/hidden_<figure>.jpg: a row for each layer that has such a part (as the game lights it; the hidden part alone; the same with every find ringed) and prints the finds, ink first, the largest of a kind on top:
layer, what (ink: dark scraps that hang on no line and no outer edge; blood; shade: a tone that breaks off along the line where the cover ended), size in square units, place on the layer. ROOT=<dir>: as gamezones.py (OUT/fine/ after a build shows more than the game's files).
Look at each find: some are real (a buckle, the dark between two plates). RIGS unseen=True (rig_out.py) paints them out."""
import sys,os,json,numpy as np,cv2
from gamezones import load,light,H
def cover(J,Ls,s):
    """each layer on the figure's canvas at s pixels a stored unit, and how much of it the layers over it cover at rest"""
    x0=min(l['pos'][0] for l,*_ in Ls);y0=min(l['pos'][1] for l,*_ in Ls);x1=max(l['pos'][0]+l['size'][0] for l,*_ in Ls);y1=max(l['pos'][1]+l['size'][1] for l,*_ in Ls);W,Hh=int((x1-x0)*s)+3,int((y1-y0)*s)+3;up=np.zeros((Hh,W),np.float32);o=[]
    for l,c,n,v in reversed(Ls):
        h,w=c.shape[:2];xa,ya=(l['pos'][0]-x0)*s,(l['pos'][1]-y0)*s;M=np.array([[l['size'][0]*s/w,0,xa],[0,l['size'][1]*s/h,ya]],np.float32);cv=cv2.warpAffine(up,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP);o.append(cv);a=cv2.warpAffine(c[...,3],M,(W,Hh),flags=cv2.INTER_LINEAR);up=1-(1-up)*(1-a)
    return o[::-1]
def finds(c,n,v,cv,u):
    """u: pixels a rig unit. -> [(kind, square units, x, y, w, h, mask)] and the hidden part's mask, both on the layer"""
    al=c[...,3];hid=(al>.6)&(cv>.93);deep=cv2.erode(hid.astype(np.uint8),np.ones((int(2*u)|1,)*2,np.uint8))>0;f=np.dstack([c[...,:3],np.ones_like(al),n[...,:2]*2-1,(n[...,2]-.5)*2,n[...,3],v]).astype(np.float32);L=light(f);y=L@np.array([.3,.55,.15],np.float32);y0=cv2.GaussianBlur(y,(0,0),7*u);o=[]
    edge=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5);dark=(c[...,:3].max(2)<.20)&(al>.6);red=(c[...,0]>.17)&(c[...,0]>2.6*c[...,1])&(c[...,0]>2.6*c[...,2]);red&=(red&(al>.6)).sum()<.3*(al>.6).sum()   # a red sash is no blood
    n_,lab,st,_=cv2.connectedComponentsWithStats(dark.astype(np.uint8),connectivity=8);ln=np.zeros(n_,bool);tch=np.bincount(lab[(edge<1.6*u)&dark],minlength=n_)>0;vis=np.bincount(lab[~hid&dark],minlength=n_)>0;scr=~tch&~vis&(np.hypot(st[:,2],st[:,3])<26*u);scr[0]=False
    fat=cv2.morphologyEx((dark&deep).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(3.4*u)|1,)*2))>0
    g=cv2.GaussianBlur(v[...,3]+v[...,1],(0,0),.6*u);gr=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1))*u;rim=cv2.distanceTransform(np.pad((cv>.93).astype(np.uint8),1),cv2.DIST_L2,5)[1:-1,1:-1];cut=(gr>.9)&hid&~dark&(rim>.6*u)&(rim<7*u)   # along the line where the cover ends
    for k,m in (('ink',scr[lab]&deep),('dark',fat),('blood',red&deep),('shade',cut)):
        q,lb,s2,_=cv2.connectedComponentsWithStats(cv2.dilate(m.astype(np.uint8),np.ones((int(2*u)|1,)*2,np.uint8)),connectivity=8)
        for i in range(1,q):
            a_=float((m&(lb==i)).sum())/u/u
            if a_>dict(ink=2.5,dark=14,blood=5,shade=40)[k]: o.append((k,a_,*[int(z) for z in s2[i][:4]],m&(lb==i)))
    return o,hid,L
def main(fig,want):
    import rig_out
    D=os.environ.get('OUT','/tmp')+'/';key=rig_out.RIGS[fig]['key'];root=os.environ.get('ROOT',H).rstrip('/')+'/';J,Ls=load(root,key);R=[];tot=[];cs=cover(J,Ls,2.)
    for (l,c,n,v),cv in zip(Ls,cs):
        if want and l['name'] not in want: continue
        u=c.shape[1]/l['size'][0]*.6;F,hid,L=finds(c,n,v[0],cv,u)
        if hid.sum()<60*u*u: continue
        F.sort(key=lambda t:-t[1]);tot+=[(l['name'],)+t[:6] for t in F];a=c[...,3:4];b=np.float32([.62,.60,.58]);A=L*a+b*(1-a);h_=hid[...,None];B=A*h_+(.75*b+.25*A)*(1-h_);C=(np.clip(B[...,::-1],0,1)*255).astype(np.uint8).copy()
        for k,s_,x,y,w,h,m in F: cs_,_=cv2.findContours(cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(C,cs_,-1,dict(ink=(0,0,255),dark=(255,0,255),blood=(255,160,0),shade=(0,200,0))[k],1)
        z=min(520/c.shape[0],640/c.shape[1],4.);t=np.hstack([cv2.resize(q,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC) for q in ((np.clip(A[...,::-1],0,1)*255).astype(np.uint8),(np.clip(B[...,::-1],0,1)*255).astype(np.uint8),C)]);t=cv2.copyMakeBorder(t,20,4,0,max(0,1920-t.shape[1]),cv2.BORDER_CONSTANT,value=(60,60,60))[:,:1920];cv2.putText(t,f'{l["name"]}: '+', '.join(f'{k} {s_:.0f}' for k,s_,*_ in F[:9]),(6,15),0,.5,(255,255,255),1);R.append(t)
    print(f'{fig}: '+', '.join(f'{k} {sum(t[1]==k for t in tot)} ({sum(t[2] for t in tot if t[1]==k):.0f})' for k in ('ink','dark','blood','shade'))+'   number (square units)');[print(f'  {n:16s} {k:6s} {s:6.0f}   at {x},{y}  {w}x{h}') for n,k,s,x,y,w,h in sorted(tot,key=lambda t:(('ink','dark','blood','shade').index(t[1]),-t[2]))[:40]]
    if R:
        k=(len(R)+1)//2;p=lambda q:np.vstack(q);cv2.imwrite(D+f'hidden_{fig}.jpg',p(R),[cv2.IMWRITE_JPEG_QUALITY,88]);print(D+f'hidden_{fig}.jpg')
if __name__=='__main__':
    try: main(sys.argv[1],set(sys.argv[2:]))
    except BrokenPipeError: pass
