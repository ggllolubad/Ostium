import sys, numpy as np, cv2, re, os, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
T='/home/claude/team/tmp/spoils'; G='/home/claude/ostium/assets'
F={'sc':G+'/fonts/IMFeENsc28P.ttf','it':G+'/fonts/IMFeENit28P.ttf','rm':G+'/fonts/IMFeENrm28P.ttf','bl':G+'/fonts/UnifrakturMaguntia-Book.ttf'}
CREAM=(233,219,186); GOLD=(236,190,98); INK=(43,29,18); BROWN=(111,80,54); RED=(138,38,28)
def font(k,s): return ImageFont.truetype(F[k],s)
def outlined(im,xy,t,k,s,col=CREAM,anchor='la',o=3,op=.85):
    f=font(k,s); L=Image.new('L',im.size,0); d=ImageDraw.Draw(L); d.text(xy,t,font=f,fill=255,anchor=anchor,stroke_width=o); L=L.filter(ImageFilter.GaussianBlur(1.1)).point(lambda v:int(v*op))
    im.paste((10,7,6),(0,0),L); ImageDraw.Draw(im).text(xy,t,font=f,fill=col,anchor=anchor); return f.getlength(t)
def text(im,xy,t,k,s,col=INK,anchor='la'): ImageDraw.Draw(im).text(xy,t,font=font(k,s),fill=col,anchor=anchor)
def load(p): return Image.open(p).convert('RGBA')
def tint(a,l):      # a RGBA image, l: rgb multiplier or map
    x=np.asarray(a).astype(np.float32); x[...,:3]=np.clip(x[...,:3]*np.asarray(l,np.float32),0,255); return Image.fromarray(x.astype('uint8'),'RGBA')
def paste(im,a,xy): im.paste(a,(int(xy[0]),int(xy[1])),a)
def shadow(im,a,xy,dx,dy,blur,op):
    al=a.split()[3]; m=Image.new('L',im.size,0); m.paste(al,(int(xy[0]+dx),int(xy[1]+dy))); m=m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v:int(v*op)); im.paste((6,5,7),(0,0),m)
def slice3(p,w,h,l,c,r):
    a=load(p); k=h/a.height; L=a.crop((l[0],0,l[1],a.height)); C=a.crop((c[0],0,c[1],a.height)); R=a.crop((r[0],0,r[1],a.height)); lw=int((l[1]-l[0])*k); rw=int((r[1]-r[0])*k)
    o=Image.new('RGBA',(int(w),int(h))); C=C.resize((max(1,int(w)-lw-rw+4),int(h)),Image.LANCZOS); o.paste(C,(lw-2,0)); L=L.resize((lw,int(h)),Image.LANCZOS); R=R.resize((rw,int(h)),Image.LANCZOS); o.paste(L,(0,0),); o.paste(R,(int(w)-rw,0)); return o
def tag(w,h): return slice3(G+'/art/ui/shop/tag.png',w,h,(0,100),(150,930),(960,1020))
def banner(w,h): return slice3(G+'/art/ui/ink/banner.png',w,h,(0,98),(140,940),(977,1075))
def ptag(im,x,y,title,line,rot=0,lum=(1,1,1),w=None,ts=22,ls=17,icon=None):
    """a paper tag on a string lying beside a thing: name in small caps, what it does beneath. x,y: its left middle"""
    f1,f2=font('sc',ts),font('it',ls); tw=max(f1.getlength(title),f2.getlength(line) if line else 0); w=w or tw+92; h=66 if line else 46; S=2
    a=tag(w*S,h*S); d=ImageDraw.Draw(a); 
    if line: d.text((50*S,9*S),title,font=font('sc',ts*S),fill=RED); d.text((50*S,33*S),line,font=font('it',ls*S),fill=INK)
    else: d.text((50*S,9*S),title,font=font('sc',ts*S),fill=INK)
    a=a.rotate(rot,Image.BICUBIC,expand=True); a=a.resize((a.width//S,a.height//S),Image.LANCZOS); a=tint(a,lum); p=(x,y-a.height/2); shadow(im,a,p,4,6,4,.6); paste(im,a,p); return a.width
def button(im,x,y,w,h,t,s=28):
    b=banner(w*2,h*2).resize((w,h),Image.LANCZOS); shadow(im,b,(x,y),0,6,6,.6); paste(im,b,(x,y)); text(im,(x+w/2,y+h*.46),t,'sc',s,(244,232,202),'mm')
def link(im,x,y,t,s=22,anchor='la',hand=True):
    w=font('it',s).getlength(t); x0=x-(w if anchor=='ra' else 0)
    if hand: h=load(G+'/art/ui/ink/hand_r.png').resize((36,19),Image.LANCZOS); h=tint(h,(1.25,1.2,1.1)); paste(im,h,(x0-44,y+5))
    outlined(im,(x0,y),t,'it',s)
def icon(im,n,cx,cy,px,rot=0,l=(1,1,1),sh=(6,8,6,.7),flat=1.0):
    a=load(f'{G}/art/icons/{n}.png'); x=np.asarray(a).copy(); lum=x[...,:3].max(-1); x[...,3]=np.where((lum<24)&(x[...,3]<150),0,x[...,3]); a=Image.fromarray(x)   # its own painted shadow goes
    a=a.rotate(rot,Image.BICUBIC,expand=True); a=a.resize((int(px*a.width/384),int(px*a.height/384*flat)),Image.LANCZOS); a=tint(a,l); p=(cx-a.width/2,cy-a.height/2); shadow(im,a,p,*sh); paste(im,a,p)
def plate(im,x,y,h,w=236,lum=1.0):
    """a hero's plate, the one that stands under them in the fight: h = key,name,level,hp,max,stress,note,active,extra"""
    H=88; a=load(G+'/art/ui/box/leaf_s.png').crop((40,40,40+w*2,40+H*2)); m=Image.new('L',a.size,0); d=ImageDraw.Draw(m); rng=np.random.default_rng(int(x)); W2,H2=a.size
    pts=[(8+i*(W2-16)/24,7+rng.uniform(-2,2)) for i in range(25)]+[(W2-7+rng.uniform(-2,2),8+i*(H2-16)/9) for i in range(10)]+[(W2-8-i*(W2-16)/24,H2-7+rng.uniform(-2,2)) for i in range(25)]+[(7+rng.uniform(-2,2),H2-8-i*(H2-16)/9) for i in range(10)]
    d.polygon(pts,fill=255); a.putalpha(m); ImageDraw.Draw(a).line(pts+[pts[0]],fill=(30,20,12,255) if not h.get('on') else (150,34,24,255),width=5 if not h.get('on') else 7)
    o=load(f"{G}/art/ui/portraits/{h['key']}_oval.png").resize((118,142),Image.LANCZOS); a.alpha_composite(o,(12,16)); d=ImageDraw.Draw(a); tx=146
    d.text((tx,8),h['name'],font=font('sc',38),fill=INK); 
    for j,(c,v,mx,t) in enumerate([('bar_red',h['hp'],h['max'],f"{h['hp']} / {h['max']}"),('bar_violet',h['stress'],100,f"Stress {h['stress']}")]):
        yy=58+j*36; bw=W2-tx-26; d.rounded_rectangle((tx,yy,tx+bw,yy+26),12,fill=(196,178,140),outline=(40,26,16),width=3); fw=int(bw*min(1,v/mx)); 
        if fw>14: d.rounded_rectangle((tx+3,yy+3,tx+fw,yy+23),9,fill=(150,34,28) if j==0 else (112,78,150))
        d.text((tx+bw/2,yy+12),t,font=font('sc',26),fill=(250,240,216),anchor='mm',stroke_width=3,stroke_fill=(30,18,12))
    if h.get('note'): d.text((tx,130),h['note'],font=font('it',31),fill=(150,34,24) if h.get('bad') else BROWN)
    a=a.resize((w,H),Image.LANCZOS); a=tint(a,(lum,)*3); shadow(im,a,(x,y),3,5,5,.6); paste(im,a,(x,y))
class Cam:
    def __init__(s,o,p,f): s.o=np.array(o,float); s.p=p; s.f=f
    def __call__(s,P):
        q=np.array(P,float)-s.o; c,n=np.cos(s.p),np.sin(s.p); y=q[1]*c+q[2]*n; z=-q[1]*n+q[2]*c; return (800+s.f*q[0]/z,500-s.f*y/z)
class Scene:
    def __init__(s,k,cam):
        s.k=k; s.im=Image.open(f'{T}/r/{k}.png').convert('RGB'); s.S=s.im.width/1600; s.raw=s.im.resize((1600,1000),Image.LANCZOS); s.im=s.raw.copy(); s.cam=cam
        h=np.fromfile(f'{T}/r/{k}/o.g0.g','<i4',3); g=np.memmap(f'{T}/r/{k}/o.g0.g','<f4','r',12,(h[1],h[0],h[2])); s.S=h[1]/1600; s.id=cv2.resize(np.rint(np.array(g[...,4])).astype(np.float32),(1600,1000),interpolation=cv2.INTER_NEAREST)
        s.Z=cv2.resize(np.array(g[...,0]),(1600,1000),interpolation=cv2.INTER_LINEAR)
    def light(s,mask,blur=7,ref=150.,floor=.42,gain=1.0,sat=.55):
        """how the room lights a white card there: the drawn white, smoothed, as a multiplier"""
        a=np.asarray(s.raw).astype(np.float32); m=mask.astype(np.float32); b=cv2.GaussianBlur(a*m[...,None],(0,0),blur)/np.maximum(cv2.GaussianBlur(m,(0,0),blur),1e-3)[...,None]
        l=b/ref; y=l.mean(-1,keepdims=True); l=y+(l-y)*sat; return np.clip(floor+(1-floor)*l*gain,0,1.3)
    def card(s,png,c,u,v,w,h,mask_id=900,pad=40,sc=2.2,**k):
        c=np.array(c)+np.cross(u,v)*(-1 if np.cross(u,v)[1]<0 else 1)*(.016 if mask_id==901 else .003)
        """a real card laid on its place in space"""
        a=np.asarray(load(png)).astype(np.float32); H,W=a.shape[:2]; p=pad*sc; src=np.float32([[p,p],[W-p,p],[W-p,H-p],[p,H-p]]); c,u,v=map(np.array,(c,u,v)); dst=np.float32([s.cam(c-u*w/2+v*h/2),s.cam(c+u*w/2+v*h/2),s.cam(c+u*w/2-v*h/2),s.cam(c-u*w/2-v*h/2)])
        M=cv2.getPerspectiveTransform(src,dst); yy,xx=np.mgrid[0:H,0:W]; keep=((xx>=p-1)&(xx<=W-p+1)&(yy>=p-1)&(yy<=H-p+1)); a[...,3]*=keep
        ks=cv2.warpPerspective(a,M,(1600*2,1000*2)) if False else None
        S2=np.diag([2.,2.,1.]); b=cv2.warpPerspective(a,S2@M,(3200,2000),flags=cv2.INTER_AREA if False else cv2.INTER_LINEAR); b=cv2.resize(b,(1600,1000),interpolation=cv2.INTER_AREA)
        m=(s.id==mask_id); L=s.light(m,**k); al=b[...,3:]/255; im=np.asarray(s.im).astype(np.float32); s.im=Image.fromarray(np.clip(im*(1-al)+b[...,:3]*L*al,0,255).astype('uint8')); return dst
    def over(s,ids):   # put drawn things back over what was pasted
        m=np.isin(s.id,ids).astype(np.uint8)*255; m=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),.8); s.im.paste(s.raw,(0,0),Image.fromarray(m))
def vign(im,k=.35):
    a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:1000,0:1600]; r=np.hypot((x-800)/900,(y-470)/620); return Image.fromarray(np.clip(a*(1-k*np.clip(r-.55,0,1)**1.4)[...,None],0,255).astype('uint8'))
def band(im,y0,y1,op=.8,up=False):
    y=np.arange(1000)[:,None]; t=np.clip((y-y0)/(y1-y0),0,1); t=1-t if up else t; a=np.asarray(im).astype(np.float32); return Image.fromarray((a*(1-op*t*t*(3-2*t))[...,None]).astype('uint8'))
