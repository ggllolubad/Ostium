"""side views, flat on: a far camera straight above, each thing turned so that its side looks up"""
import sys,json; sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import numpy as np, shoot, kit, callings
from PIL import Image, ImageDraw, ImageFont
L=dict(lamps=[[[-2.2,6.8,1.8],'#fff2dc',9.0,.3,.02],[[2.4,6.0,-1.5],'#cdd8ee',4.0,.4,.02]],amb=[.24,.24,.26],expo=.62,vig=0.,focus=[0,0])
J=dict(camera=dict(cx=0.,cz=0.,E=6.,HZ=500,FL=9000,th=0.,ph=1.5700),top=0.,light=L)
F=lambda n:ImageFont.truetype('/home/claude/ostium/assets/fonts/IMFeENsc28P.ttf',n)
def view(id,ax,name,an=0,w=.45):
    M=kit.MODELS[id]; b=kit.B(); M['f'](b)
    for p in b.parts:
        if an: p[0].rot(ax,an)
    kit.MODELS[name]=dict(f=None,turn=0,size=1.,stands=False,lean=0); shoot._made[name]=(kit.MODELS[name],b)
    im,sh,q=shoot.quiet(shoot.shoot,J,name,dict(at=[800,500],y=0.,m=w,ground=['plain','#9a9488',None,[0,0,0]]),1.5)
    return Image.fromarray(im)
R=[('w_hedge_bill','Hedge Bill',[('x',0,.62)]),('w_long_bill','Long Bill',[('x',0,.62)]),('w_gate_hook','Gate Hook',[('x',0,.62)]),
 ('w_worm_eaten_arbalest','Worm-Eaten Arbalest',[('x',90,.40),('x',0,.40)]),('w_horn_bow','Horn Bow',[('x',90,.40),('x',0,.40)]),('w_witch_finders_bow',"Witch-Finder's Bow",[('x',90,.40),('x',0,.40)]),
 ('w_tin_ewer','Tin Ewer',[('x',90,.34)]),('w_chrism_jar','Chrism Jar',[('x',90,.30)]),('w_empty_monstrance','Empty Monstrance',[('x',90,.34)])]
W,H=820,560; S=Image.new('RGB',(W*3,H*3),(154,148,136)); d=ImageDraw.Draw(S)
for k,(id,nm,V) in enumerate(R):
    x0,y0=(k%3)*W,(k//3)*H; d.text((x0+14,y0+8),nm,fill=(30,24,20),font=F(34))
    for j,(ax,an,w) in enumerate(V):
        im=view(id,ax,f'{id}_{j}',an,w); n=len(V); bw=W//n-10; c=im.copy(); c.thumbnail((bw,H-60),Image.LANCZOS)
        S.paste(c,(x0+j*(W//n)+(W//n-c.width)//2,y0+50+(H-50-c.height)//2),c)
        if n>1: d.text((x0+j*(W//n)+14,y0+44),['from the side','from above'][j],fill=(60,50,44),font=F(20))
    d.rectangle((x0,y0,x0+W-1,y0+H-1),outline=(110,104,96))
S.save(sys.argv[1],quality=92)
