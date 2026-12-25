import glob,os,json
from PIL import Image,ImageDraw
D='/home/claude/ostium/art/process/shots/campe/'
R=sorted(os.listdir(D)); print(len(R))
W=560;H=int(W*1335/2400)
n=15
for k in range(0,len(R),n):
    s=Image.new('RGB',(W*3,(H+4)*5)); d=ImageDraw.Draw(s)
    for i,r in enumerate(R[k:k+n]):
        try: im=Image.open(D+r+'/ground.webp').convert('RGB').resize((W,H))
        except Exception as e: print(r,e); continue
        s.paste(im,(i%3*W,i//3*(H+4))); d.text((i%3*W+6,i//3*(H+4)+4),r+' '+str(json.load(open(D+r+'/place.json'))['ground']),fill=(255,255,120))
    s.save(f'/home/claude/team/tmp/camp/rooms{k//n}.jpg',quality=90)
