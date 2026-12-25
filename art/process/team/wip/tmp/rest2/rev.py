import sys
from PIL import Image
R='/home/claude/ostium/assets/art/rigs_li/';O='/home/claude/team/tmp/rest2/rev/'
# rev.py key x0,y0,x1,y1 ... (units) -> whole + crops (x2) on one sheet, standing figure beside
k=sys.argv[1];g=(112,111,108)
def flat(n):
    i=Image.open(R+n+'/full.webp').convert('RGBA');S=Image.new('RGB',i.size,g);S.paste(i,(0,0),i);return S,i.getbbox()
a,ba=flat(k);b,bb=flat('rest_'+k)
C=[b.crop(tuple(int(float(v)*0.9) for v in c.split(','))) for c in sys.argv[2:]];C=[c.resize((c.width*2,c.height*2),Image.LANCZOS) for c in C]
a=a.crop(ba);b2=b.crop(bb);H=max(a.height,b2.height);W=max(a.width+b2.width+20,sum(c.width+8 for c in C));S=Image.new('RGB',(W,H+8+(max(c.height for c in C) if C else 0)),(40,40,40))
S.paste(a,(0,H-a.height));S.paste(b2,(a.width+20,H-b2.height));x=0
for c in C:S.paste(c,(x,H+8));x+=c.width+8
S.save(O+k+'.png');print(O+k+'.png',S.size)
