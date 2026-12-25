from PIL import Image
import sys
W=['w_rusted_mace','w_templar_hammer','w_gatebreaker']; T=[(0,0),(1,1),(0,3),(1,5),(8,5)]
o=Image.new('RGB',(430*5,400*3))
for r,w in enumerate(W):
    i=Image.open(f'poses/{sys.argv[1]}_{w}.jpg')
    for c,(a,b) in enumerate(T): o.paste(i.crop((b*430,a*400,b*430+430,a*400+400)),(c*430,r*400))
o.save('zz.jpg',quality=90)
