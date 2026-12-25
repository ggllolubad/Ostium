import sys
from PIL import Image
# f.py out H key... : figures side by side on grey ; key@x0,y0,x1,y1@z crops (fractions)
out,H=sys.argv[1],int(sys.argv[2]); L=[]
for a in sys.argv[3:]:
    p=a.split('@'); f=p[0] if '/' in p[0] else f'/home/claude/ostium/assets/art/rigs_li/{p[0]}/full.webp'
    i=Image.open(f).convert('RGBA')
    if len(p)>1:
        x0,y0,x1,y1=[float(v) for v in p[1].split(',')]
        if max(x0,y0,x1,y1)<=1: x0,x1=x0*i.width,x1*i.width; y0,y1=y0*i.height,y1*i.height
        i=i.crop((int(x0),int(y0),int(x1),int(y1)))
    if H: i=i.resize((max(1,round(i.width*H/i.height)),H),Image.LANCZOS)
    L.append(i)
W=sum(i.width for i in L)+10*(len(L)-1); h=max(i.height for i in L)
o=Image.new('RGBA',(W,h),(150,148,142,255)); x=0
for i in L: o.alpha_composite(i,(x,h-i.height)); x+=i.width+10
o.convert('RGB').save(out,quality=92); print(o.size)
