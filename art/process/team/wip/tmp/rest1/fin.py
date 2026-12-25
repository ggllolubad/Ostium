# fin.py out scale key[@x0,y0,x1,y1] ...   finals side by side (px of full.webp)
import sys
from PIL import Image
L=[]
for a in sys.argv[3:]:
    k,_,c=a.partition('@'); im=Image.open(f'/home/claude/ostium/assets/art/rigs_li/{k}/full.webp').convert('RGBA'); b=Image.new('RGBA',im.size,(112,111,108,255)); b.alpha_composite(im)
    if c: b=b.crop(tuple(map(int,c.split(','))))
    s=float(sys.argv[2]); L.append(b.convert('RGB').resize((int(b.width*s),int(b.height*s)),3)); print(k,im.size)
o=Image.new('RGB',(sum(i.width for i in L)+6*len(L),max(i.height for i in L))); x=0
for i in L: o.paste(i,(x,0)); x+=i.width+6
o.save(sys.argv[1],quality=92)
