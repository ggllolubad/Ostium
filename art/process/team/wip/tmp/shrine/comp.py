import json,sys,numpy as np
from PIL import Image
D='/home/claude/ostium/assets/art/hub/tables/church/';R=json.load(open('/home/claude/ostium/data/commissions.json'));R={w:[c['ruler'] for c in v] for w,v in R.items()}
def comp(view,have,q=.5,win=(-0,0,1600,1000),org=(-400,-125),sc=2,base=None):
    J=json.load(open(D+view+'.json'));b=Image.open(base or D+(view if view!='top' else 'table')+'.webp').convert('RGB');s=Image.open(D+view+'_bits.webp').convert('RGBA');main=J.get('world')
    put=[];lit=[]
    for w,rs in R.items():
        for i,r in enumerate(rs): put.append(('t:' if have.get(w,3)>i else 'o:')+r)
        if have.get(w,3)==3: lit.append(w)
    put.sort(key=lambda k:k[0]!='o')
    def lay(b,n):
        if n in J['bits']:
            q=J['bits'][n];x,y,w,h=q['r'];p=s.crop((x,y,x+w,y+h));b.paste(p,(round((q['at'][0]-org[0])*sc),round((q['at'][1]-org[1])*sc)),p)
    for n in put: lay(b,n)
    a=np.asarray(b,np.float32)
    if main in lit: g=np.asarray(Image.open(D+view+'_lit.png').convert('RGB').resize(b.size,Image.BILINEAR),np.float32)/255*2.5; a=np.clip(a*g,0,255)
    for w in lit:
        if 'c:'+w in J['bits']:
            c=J['bits']['c:'+w];x,y,ww,h=c['r'];p=np.asarray(s.crop((x,y,x+ww,y+h)).convert('RGB'),np.float32);X,Y=round((c['at'][0]-org[0])*sc),round((c['at'][1]-org[1])*sc);X0,Y0=max(0,X),max(0,Y);t=a[Y0:Y+h,X0:X+ww];t+=p[Y0-Y:Y0-Y+t.shape[0],X0-X:X0-X+t.shape[1]]
    b=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    for w in lit: lay(b,'f:'+w)
    return b.crop([int((v-o)*sc) for v,o in zip(win,org*2)])
if __name__=='__main__':
    o=Image.new('RGB',(1600,500*8))
    for i,w in enumerate(R):
        try: o.paste(comp('near_'+w,{}).resize((800,500)),(i%2*800,i//2*500))
        except Exception as e: print(w,e)
    o.save('/home/claude/team/tmp/shrine/allnear.jpg',quality=90)
