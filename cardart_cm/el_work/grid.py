# grid.py <id> [step]: the cut-out with a labelled pixel grid, for reading image points off it -> el_work/grid_<id>.jpg
import sys
from PIL import Image, ImageDraw
O='/home/claude/ostium/build/emblem2/_objcut/'
k=sys.argv[1]; step=int(sys.argv[2]) if len(sys.argv)>2 else 100
a=Image.open(O+k+'.png').convert('RGBA'); bg=Image.new('RGBA',a.size,(70,70,70,255)); bg.alpha_composite(a); im=bg.convert('RGB'); d=ImageDraw.Draw(im)
for x in range(0,im.size[0],step): d.line([(x,0),(x,im.size[1])],fill=(255,255,0) if x%500==0 else (0,255,255),width=1); d.text((x+3,3),str(x),fill=(255,255,255))
for y in range(0,im.size[1],step): d.line([(0,y),(im.size[0],y)],fill=(255,255,0) if y%500==0 else (0,255,255),width=1); d.text((3,y+3),str(y),fill=(255,255,255))
im.save('grid_'+k+'.jpg',quality=85); print(im.size)
