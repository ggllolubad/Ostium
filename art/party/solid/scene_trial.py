import sys,cv2,json,pickle,numpy as np
import os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from bulwark import shoot
O=os.environ.get('OUT','/tmp')+'/';RM=H+'/../../../assets/art/rooms/'
SX,SY,OX,OY=2.0859,2.0425,-583.6,-48.;Z=1.5
def room(n):
    rd=lambda k:cv2.imread(RM+n+'_'+k+'.webp',-1).astype(np.float32)/255;f,m,l=rd('far')[...,:3],rd('mid'),rd('low')
    s0=f.shape[1]/1480;fit=lambda a:cv2.resize(a,(int(a.shape[1]*SX*Z/s0),int(a.shape[0]*SY*Z/s0)),interpolation=cv2.INTER_AREA)
    f,m,l=fit(f),fit(m),fit(l[...,:3]);W=f.shape[1];c=np.zeros((int(1500*Z),W,3),np.float32);a=m[...,3:];c[:len(f)]=f*(1-a)+m[...,:3]*a;y=int(468*SY*Z);c[y:y+len(l)]=l[:len(c)-y]
    return c[int(48*Z):int((48+1080)*Z),int(583.6*Z):int((583.6+1920)*Z)]
def hero(k,ink=1.):
    M=pickle.load(open(O+k+'.pkl','rb'));im=shoot(M,2.,2,smn=3400,ink=ink);a=np.maximum(im[...,3:],1e-4);return np.dstack([im[...,:3][...,::-1]/a,im[...,3]]).astype(np.float32),735*2
def foe(k,d):
    p=f'/tmp/{d}/worlds/{k}/';i=cv2.imread(p+'check.png',-1).astype(np.float32)/255;j=json.load(open(p+'rig.json'));return i,(j['ground']+j['pad'][1])*2
def soften(i): # blacks up, whites down
    c=i[...,:3];l=(c@np.array([.15,.55,.30],np.float32))[...,None];y=.040+.925*l;y=np.where(y>.62,.62+(y-.62)*.72,y);return np.dstack([np.clip(c*(y/np.maximum(l,.02))*(l>.02)+(l<=.02)*y,0,1),i[...,3]]).astype(np.float32)
def border(i,w): # the outer line only
    a=np.pad(i,((w+2,w+2),(w+2,w+2),(0,0)));m=(a[...,3]>.6).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(lab,[q for q in range(1,n) if st[q,4]>4000]).astype(np.float32)
    d=cv2.distanceTransform((1-m).astype(np.uint8),cv2.DIST_L2,5);k=np.clip(w-d+.5,0,1);inn=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5);k2=np.clip(w*.45-inn+.5,0,1)*m;A=np.maximum(a[...,3],k);c=a[...,:3]*a[...,3:]*(1-k2[...,None])+np.array([.035,.03,.035])*(k*(1-a[...,3])+k2*a[...,3])[...,None];return np.dstack([c/np.maximum(A,1e-4)[...,None],A]).astype(np.float32),w+2
def put(bg,i,gy,x,tone,B=0,s=.7607,FY=836):
    pad=0
    if B: i,pad=border(i,B)
    k=s*Z/2;i=np.dstack([i[...,:3]*i[...,3:],i[...,3]]);i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);g=(gy+pad)*k;y0=int(FY*Z-g);x0=int(x*Z-i.shape[1]/2)
    xs=np.where(i[...,3].max(0)>.3)[0];cx,w=x0+xs.mean(),(xs[-1]-xs[0])/2;Y,X=np.mgrid[:bg.shape[0],:bg.shape[1]].astype(np.float32);sh=np.exp(-(((X-cx)/(w*.95))**2+((Y-FY*Z+2)/(17*Z))**2)**1.4)*.62;bg*=(1-sh)[...,None]
    c,a=i[...,:3],i[...,3:];l=(c@np.array([.15,.55,.30],np.float32))[...,None];c=(l+(c-l)*.90)*tone+.016*a;H=np.arange(len(i))[:,None,None];c=c*(.62+.38*np.clip((g-H+1)/(22*Z),0,1))
    ya,yb=max(0,y0),min(len(bg),y0+len(i));xa,xb=max(0,x0),min(bg.shape[1],x0+i.shape[1]);q=c[ya-y0:yb-y0,xa-x0:xb-x0];qa=a[ya-y0:yb-y0,xa-x0:xb-x0];bg[ya:yb,xa:xb]=bg[ya:yb,xa:xb]*(1-qa)+q
def scene(rm,foes,tone,hk,fd,soft,B,ink,out):
    bg=room(rm).copy()
    for k,x,s in foes: i,g=foe(k,fd);put(bg,i,g,x,tone,B,s)
    for k,x in (('last_bastion',330),('base',735)): i,g=hero(k,ink);put(bg,soften(i) if soft else i,g,x,tone,B)
    bg=(np.clip(bg,0,1)*255).astype(np.uint8);cv2.imwrite(O+out,bg[int(80*Z):int(930*Z)]);return bg
if __name__=='__main__':
    from PIL import Image,ImageDraw,ImageFont
    ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',46)
    S={'a':('orig',False,0,1.,'1  Today: foes as they are, heroes at full contrast'),'b':('mid',True,0,.85,'2  Middle: foes up a little, heroes down a little'),'c':('punch',False,0,1.,'3  Full: everyone at the heroes\' contrast'),'d':('mid',True,7,.85,'4  Middle, plus a bold outer border')}
    for rm,foes,tone,nm in (('barrow_hall',[('world_XIII_ash_penitent',1130,.7607),('world_IX_barrow_thane',1560,.545)],np.array([1.0,.97,.95])*.98,'hall'),('coast_cove',[('world_VI_wrecker',1130,.7607),('world_XIV_thorn_knight',1590,.70)],np.array([1.03,1.,.96]),'cove')):
        ims=[]
        for k,(fd,so,B,ink,t) in S.items():
            scene(rm,foes,tone,None,fd,so,B,ink,f'sc_{nm}_{k}.png');i=Image.open(O+f'sc_{nm}_{k}.png').convert('RGB');b=Image.new('RGB',(i.width,i.height+80),(20,17,15));b.paste(i,(0,80));ImageDraw.Draw(b).text((26,14),t,fill=(236,226,204),font=ft);ims.append(b)
        W,H=ims[0].size;g=Image.new('RGB',(W*2+16,H*2+16),(20,17,15))
        for n,i in enumerate(ims): g.paste(i,((n%2)*(W+16),(n//2)*(H+16)))
        g.resize((g.width*3//4,g.height*3//4),Image.LANCZOS).save(O+f'contrast_{nm}.jpg',quality=91);print(g.size)
