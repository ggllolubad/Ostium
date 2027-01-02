# near.py <id> <state> <out.jpg> [columns rows] : one picture as the game puts it together (state: before, or a choice), cut into windows that overlap a little and laid out at twice its size,
# to go over corner to corner BEFORE it is shipped or graded: every hand, every join, every edge where one thing meets another. Default 3 x 2 windows, one file each: out_1.jpg ...
import sys,os,json
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/art/events/places/'); i,st,out=sys.argv[1:4]; C,R=(int(a) for a in sys.argv[4:6]) if len(sys.argv)>5 else (3,2)
p=json.load(open(S+i+'/place.json')); b=Image.new('RGB',(3200,2000))
def put(im,r):
    q=im.convert('RGBA').resize((round(r[2]*2),round(r[3]*2)),Image.LANCZOS); b.paste(q,(round(r[0]*2),round(r[1]*2)),q)
put(Image.open(S+i+'/ground.webp'),p['ground'])
if st!='before': put(Image.open(S+i+f'/after_{st}.webp'),p['after'][st])
w,h=3200//C,2000//R; n=0
for y in range(R):
    for x in range(C):
        n+=1; f=f'{os.path.splitext(out)[0]}_{n}.jpg'; x0,y0=max(0,x*w-60),max(0,y*h-60); b.crop((x0,y0,min(3200,(x+1)*w+60),min(2000,(y+1)*h+60))).save(f,quality=90); print(f,'stage px',x0//2,y0//2)
