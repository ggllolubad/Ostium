import sys
from PIL import Image, ImageDraw
k=sys.argv[1]; out=sys.argv[2]; step=int(sys.argv[3]) if len(sys.argv)>3 else 100
o=Image.open('/home/claude/ostium/build/emblem2/_objcut/'+k+'.png').convert('RGBA')
bg=Image.new('RGBA',o.size,(70,70,70,255)); bg.alpha_composite(o); d=ImageDraw.Draw(bg)
for x in range(0,o.size[0],step): d.line([(x,0),(x,o.size[1])],fill=(0,255,0,120)); d.text((x+2,2),str(x),fill=(255,255,0))
for y in range(0,o.size[1],step): d.line([(0,y),(o.size[0],y)],fill=(0,255,0,120)); d.text((2,y+2),str(y),fill=(255,255,0))
bg.convert('RGB').save(out,quality=85)
