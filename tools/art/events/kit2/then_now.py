"""then_now.py <out.jpg> <git revision> <event>:<state>:x0,y0,x1,y1 ... : a piece of each picture as it was at that revision and as it is now, side by side, two events across. For showing Cole a batch. The box is in stage px; state is before or a choice."""
import io,json,os,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../..'))+'/'; S='assets/art/events/places/'; out,rev=sys.argv[1:3]; W=620; F=ImageFont.load_default(26); rows=[]
def pic(e,st,new):
    rd=lambda f: open(R+S+f'{e}/{f}','rb').read() if new else subprocess.run(['git','-C',R,'show',f'{rev}:{S}{e}/{f}'],capture_output=True,check=True).stdout
    p=json.loads(rd('place.json')); b=Image.new('RGB',(3200,2000))
    for f,r in [('ground.webp',p['ground'])]+([(f'after_{st}.webp',p['after'][st])] if st!='before' else []):
        q=Image.open(io.BytesIO(rd(f))).convert('RGBA').resize((round(r[2]*2),round(r[3]*2)),Image.LANCZOS); b.paste(q,(round(r[0]*2),round(r[1]*2)),q)
    return b
for a in sys.argv[3:]:
    e,st,b=a.split(':'); b=[int(v) for v in b.split(',')]; t=[]
    for new in (0,1):
        c=pic(e,st,new).crop(tuple(2*v for v in b)); c=c.resize((W,round(c.height*W/c.width)),Image.LANCZOS); d=ImageDraw.Draw(c); d.rectangle((0,0,W,34),fill=(0,0,0)); d.text((8,2),f"{e}, {st}: "+('now' if new else 'until now'),fill=(255,230,150),font=F); t.append(c)
    r=Image.new('RGB',(2*W+6,t[0].height+10)); r.paste(t[0],(0,0)); r.paste(t[1],(W+6,0)); rows.append(r)
cols=[rows[::2],rows[1::2]]; o=Image.new('RGB',(2*(2*W+6)+24,max(sum(r.height for r in c) for c in cols)))
for k,c in enumerate(cols):
    y=0
    for r in c: o.paste(r,(k*(2*W+30),y)); y+=r.height
o.save(out,quality=88); print(out,o.size)
