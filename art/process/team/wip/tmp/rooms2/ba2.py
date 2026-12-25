"""before and now at the same crop"""
import sys; from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
def ba(a,b,box,out,W=1600,side=True):
    r=[]
    for f,t in ((a,'BEFORE'),(b,'NOW')):
        im=Image.open(f).convert('RGB'); s=im.width/1920; c=im.crop([round((box[0]+160)*s),round((box[1]+100)*s),round((box[2]+160)*s),round((box[3]+100)*s)]); w=W//2-4 if side else W; c=c.resize((w,round(c.height*w/c.width)),Image.LANCZOS)
        d=ImageDraw.Draw(c); d.rectangle([0,0,130,36],fill='#000'); d.text((8,4),t,font=F,fill='#fff'); r.append(c)
    o=Image.new('RGB',(W,r[0].height if side else 2*r[0].height+8),'#fff'); o.paste(r[0],(0,0)); o.paste(r[1],(W//2+4,0) if side else (0,r[0].height+8)); o.save(out,quality=90)
