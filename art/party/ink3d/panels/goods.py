"""The four goods the cellarium sets on its shelves, one for each the company takes (assets/art/ui/shop/cel_*.png): a loaf, a tallow candle in a
clay foot, a stoppered flask, and the roll of picks and bars. Drawn with the same bread, wax and glass as Godric's own stock behind them.
python3 panels/goods.py [outdir]. Sizes in stage units are CEL in shop_panel.gd; four pixels to the unit."""
from panels.frame import *; from book import *; from panels.cellarium import crust,crumb,bread
from panels.infirmarium import cork,label
SZ=dict(food=(112,84),light=(60,120),medicine=(70,130),tools=(150,110)); PX=4
def food(s,w,h): bread(s,w/2,h-5,0,92,7,-1)
def light(s,w,h):
    g=rnd(3); b=h-5; m=lathe([(1,0),(6,1),(10,5),(10.4,40),(10.8,78),(8,84),(.4,85)],30,cap=False).dent(.8,12,5); s.put(m.move(w/2,b-94,0).setup('wax',tone='#c2b184'))
    for a,l in ((.5,34),(1.5,20),(2.5,50),(1.1,60)): s.put(tube(curve([(w/2+np.cos(a)*9.6,b-88,np.sin(a)*9.6),(w/2+np.cos(a)*10.6,b-88+l*.5,np.sin(a)*10.6),(w/2+np.cos(a)*10.9,b-88+l,np.sin(a)*10.9)],14),np.interp(np.linspace(0,1,14),[0,.5,.9,1],[1.5,1.9,3.1,2]),7).setup('wax',tone='#c2b184'))
    s.put(tube(curve([(w/2,b-90,0),(w/2+1,b-97,0),(w/2+3,b-103,0)],8),1.1,6).setup('coal')); d=lathe([(9,-13),(12,-14),(13,-9),(15,-3),(23,-3),(26,-7),(27.5,-7),(25,0),(10,1),(.4,1)],40,cap=False).dent(.8,12,6); s.put(d.rot('x',-12).move(w/2,b-5,0).setup('pot',tone='#7a5236',glaze='#4d5a38',H=0))
def medicine(s,w,h):
    b=h-5; m=lathe([(8,0),(10,1.5),(8.4,4.5),(8,18),(11,30),(23,46),(28,66),(28,90),(23,102),(.5,103)],44).dent(.8,18,8); s.put(m.move(w/2,b-103,0).setup('glass',tone='#3b5a50',fill='#1f3a2e',level=.62,H=103)); cork(s,w/2,b-102,8,11,3,0); label(s,w/2,b-50,29.2,32,27,8,z=0,turn=-.2); a=np.linspace(0,6.283,28,endpoint=False); [s.put(tube(np.stack([w/2+9.6*np.cos(a),b-93+q+0*a,9.6*np.sin(a)],1),1.6,6,closed=True).setup('rope',tone='#9a8258',lay=2.4)) for q in (0,2.4)]
def tools(s,w,h):
    b=h-5; m=box(118,34,16,7,L=7).dent(1.6,18,3); s.put(m.move(w/2,b-18,-8).setup('leather',tone='#5d3e26',crease=1,worn=1)); 
    for x in (-30,26): s.put(tube(curve([(w/2+x,b-37,2),(w/2+x+1,b-28,10),(w/2+x-1,b-8,10),(w/2+x,b,2)],16),3,8,flat=.35).setup('leather',tone='#7a5434'))
    for i,(x,l,t,tn) in enumerate(((-46,58,'pick','#565860'),(-20,56,'bar','#46484f'),(2,50,'pick','#5d5f66'),(34,64,'key','#6b6048'))):
        p=[(w/2+x,b-24,-6),(w/2+x+3,b-24-l*.5,-5),(w/2+x+6,b-24-l,-5)]; s.put(tube(curve(p,20),np.interp(np.linspace(0,1,20),[0,.7,1],[3,2.6,1.8 if t=='pick' else 3]),8).dent(.3,8,i).setup('iron',tone=tn,rust=.3,bright=.9,size=8))
        q=np.array(p[-1])
        if t=='pick': s.put(tube(curve([q,q+[2,-6,0],q+[8,-7,0],q+[10,-3,0]],12),np.linspace(1.8,.8,12),7).setup('iron',tone=tn,rust=.2,bright=.9))
        if t=='bar': s.put(hull([(*q,3.2),(*(q+[-5,-9,0]),1.4),(*(q+[4,-11,0]),1.4)],8).setup('iron',tone=tn,rust=.3,bright=.9))
        if t=='key': s.put(prism([(q[0]+a,q[1]+c) for a,c in ((2,2),(13,0),(12,7),(8,7),(8,11),(12,11),(12,16),(3,16))],3,.8,1).move(0,0,-6).setup('iron',tone=tn,rust=.2,bright=.9))
def main(out):
    os.makedirs(out,exist_ok=True)
    for k,(w,h) in SZ.items():
        s=C.Scene(); globals()[k](s,w,h); o=C.render(s,C.Flat((w/2,h*.2),1500,0,0),w,h,PX,lights=[dict(kind='dir',d=(-.45,-.7,.95),i=.62,soft=3)],mats=dict(crust=crust,crumb=crumb),amb=.42,line=(1.35,.9,.6),wob=.8,ao_res=500,sh_res=1024,verbose=False)
        a=np.clip(o['hit'],0,1); y,x=np.mgrid[0:h*PX,0:w*PX]/PX; sh=np.exp(-(np.maximum(np.hypot((x-w/2-3)/(w*.42),(y-h+5)/4.2)-.55,0)/.32)**2)*.6; A=a+(1-a)*sh; C.save(f'{out}/cel_{k}.png',o['rgb']*(a/np.maximum(A,1e-4))[...,None],A)
if __name__=='__main__': main(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/ui/shop'))
