#!/usr/bin/env python3
"""sheet.py out.jpg id ... : each resting beside its standing figure, same scale; companies below if --camp a,b,c,d (repeatable; needs BG1 and BG2: two empty camp pictures, 1600 x 1000)"""
import sys,json,subprocess,os
from PIL import Image,ImageDraw,ImageFont
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..",".."))+"/"; A=sys.argv[1:]; camps=[]; 
while "--camp" in A: i=A.index("--camp"); camps.append(A[i+1].split(",")); del A[i:i+2]
out,ids=A[0],A[1:]
F=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",s)
def fig(k):
    im=Image.open(R+f"assets/art/rigs_li/{k}/full.webp").convert("RGBA"); d=json.load(open(R+f"data/rigs_li/{k}.json")); return im,round(d["ground"]*d["px"]),d
cells=[]
for k in ids:
    a,ga,_=fig(k); b,gb,_=fig("rest_"+k); ba=a.getbbox(); bb=b.getbbox(); a=a.crop((ba[0],0,ba[2],a.height)); b=b.crop((bb[0],0,bb[2],b.height)); H=760
    c=Image.new("RGB",(a.width+b.width+50,H),(112,111,108)); c.paste(a,(15,730-ga),a); c.paste(b,(a.width+35,730-gb),b); ImageDraw.Draw(c).text((10,8),k.replace("__",": ").replace("_"," "),font=F(20),fill=(240,232,210)); cells.append(c)
W=2460; rows=[[]]; x=0
for c in cells:
    if x+c.width>W and rows[-1]: rows.append([]); x=0
    rows[-1].append(c); x+=c.width+10
ims=[]
P=[("530","528",""),("262","548",""),("1080","540",":m"),("1335","548",":m")]
bgs=[os.environ.get("BG1"),os.environ.get("BG2")]
for n,c in enumerate(camps):
    o=f"/tmp/rest_camp{n}.png"; q=[f"rest_{k}:{x}:{y}{m}" for k,(x,y,m) in zip(c,P)]
    subprocess.run([sys.executable,R+"art/party/rest/firelight.py",o,bgs[n%2],*q],check=True); i=Image.open(o).convert("RGB"); i=i.crop((0,60,1600,700)).resize((1225,490)); ims.append(i)
H=sum(max(c.height for c in r)+10 for r in rows)+((len(ims)+1)//2)*500
S=Image.new("RGB",(W,H),(24,20,18)); y=0
for r in rows:
    x=0
    for c in r: S.paste(c,(x,y)); x+=c.width+10
    y+=max(c.height for c in r)+10
for n,i in enumerate(ims): S.paste(i,((n%2)*1235,y+(n//2)*500))
S.save(out,quality=90); print(out,S.size)
