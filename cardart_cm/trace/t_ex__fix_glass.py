# patch the hole punched through or_the_turned_glass's lower bulb (the cut-out is used here as a plain prop): every
# clear pixel inside the traced bulbs is filled with the bulb's own glass tint
import json
from PIL import Image, ImageDraw
CM='/home/claude/cardart_cm'
im=Image.open('/home/claude/ostium/build/emblem2/_objcut/or_the_turned_glass.png').convert('RGBA')
T=json.load(open(CM+'/trace/ex__or_the_turned_glass.json'))
m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
for k in ('up','lo'): d.polygon([tuple(p) for p in T['regions'][k]],fill=255)
px=im.load(); mp=m.load(); n=0
for y in range(im.size[1]):
  for x in range(im.size[0]):
    if mp[x,y] and px[x,y][3]<30: px[x,y]=(157,181,157,52); n+=1
im.save(CM+'/trace/ex_fix/or_the_turned_glass.png'); print('patched',n)
