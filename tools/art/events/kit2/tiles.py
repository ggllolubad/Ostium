# tiles.py <out dir> ids... : every state of an event as the game puts it together, a file each (1600 x 1000): <id>__before.jpg, <id>__<choice>.jpg. This is what the reviewer gets
import sys,json,os
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/events/places/'); D=sys.argv[1]; os.makedirs(D,exist_ok=True)
def put(o,im,r): q=im.convert('RGBA').resize((round(r[2]),round(r[3])),Image.LANCZOS); o.paste(q,(round(r[0]),round(r[1])),q)
for i in sys.argv[2:]:
    p=json.load(open(S+i+'/place.json')); b=Image.new('RGB',(1600,1000)); put(b,Image.open(S+i+'/ground.webp'),p['ground']); b.save(f'{D}/{i}__before.jpg',quality=90)
    for n,r in p['after'].items(): o=b.copy(); put(o,Image.open(S+i+f'/after_{n}.webp'),r); o.save(f'{D}/{i}__{n}.jpg',quality=90)
