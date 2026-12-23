#!/usr/bin/env python3
"""before-and-after sheet.  ba.py fig|pic <out.jpg> <title> <item> [item ...]
fig: item = rig key (assets/art/rigs_li/<key>/full.webp). pic: item = path under assets/art (webp/png), optional  path|label"""
import sys;from PIL import Image,ImageDraw,ImageFont
mode,out,title,*items=sys.argv[1:]
A='/home/claude/ostium/assets/art/';B='/home/claude/before/art/'
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def fig(p,h):
    i=Image.open(p).convert('RGBA');i=i.crop(i.getchannel('A').getbbox());q=min(h/i.height,700/i.width);return i.resize((int(i.width*q),int(i.height*q)),Image.LANCZOS)
rows=[]
for it in items:
    if mode=='fig':
        a,b=[fig(R+f'rigs_li/{it}/full.webp',800) for R in(B,A)]
        r=Image.new('RGB',(1500,860),(112,111,108));
        for k,i in enumerate((a,b)): r.paste(i,(k*750+(750-i.width)//2,850-i.height),i)
        lab=it
    else:
        p,lab=(it.split('|')+[it.split('|')[0]])[:2]
        a,b=[Image.open(R+p).convert('RGBA') for R in(B,A)]
        r=Image.new('RGB',(2800,int(1390*a.height/a.width)+46),(24,22,20))
        for k,i in enumerate((a,b)): i=i.resize((1390,int(1390*i.height/i.width)),Image.LANCZOS);r.paste(i,(k*1410,46),i)
    d=ImageDraw.Draw(r);d.text((12,8),f'{lab}   before',font=F(24),fill=(240,225,190));d.text((r.width//2+12,8),'after',font=F(24),fill=(240,225,190));rows.append(r)
cols=2 if mode=='fig' and len(rows)>1 else 1
w=rows[0].width*cols;hs=[max(x.height for x in rows[k:k+cols]) for k in range(0,len(rows),cols)]
S=Image.new('RGB',(w,sum(hs)+70),(24,22,20));ImageDraw.Draw(S).text((20,16),title,font=F(34),fill=(240,225,190));y=70
for n,k in enumerate(range(0,len(rows),cols)):
    for j,x in enumerate(rows[k:k+cols]): S.paste(x,(j*rows[0].width,y))
    y+=hs[n]
S.save(out,quality=88);print(out,S.size)
