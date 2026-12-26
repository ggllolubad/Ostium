"""lays the game's own words on a picture from coop_signs.py, as the game letters its boards: cut in dark, a lit lip under the cut
coop_signs_words.py <in.png> <out.png>"""
import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='/home/claude/ostium/'; F=dict(sc='IMFeENsc28P.ttf', it='IMFeENit28P.ttf', bl='UnifrakturMaguntia-Book.ttf')
def lay(src, only=None, gold=None, on=None):
    J=json.load(open(src.rsplit('.',1)[0]+'.json')); im=(on or Image.open(src)).convert('RGBA'); px=J['px']; ox,oy=J['window'][:2]; al=im.split()[3]
    for w in J['words']:
        if only and w.get('layer')!=only or gold is not None and bool(w.get('gold'))!=gold: continue
        x0,y0,x1,y1=[(v-(ox if i%2==0 else oy))*px for i,v in enumerate(w['box'])]
        if w['font']=='face':
            f=Image.open(R+'assets/art/ui/portraits/%s.png'%w['text'][1:]).convert('RGBA'); k=f.width/200; f=f.crop((int(28*k),int(4*k),int(178*k),int(154*k))); d=int(x1-x0); f=f.resize((d,d),Image.LANCZOS)
            m=Image.new('L',(d*4,d*4),0); ImageDraw.Draw(m).ellipse((0,0,d*4-1,d*4-1),fill=255); m=m.resize((d,d),Image.LANCZOS); bg=Image.new('RGBA',(d,d),(22,17,13,255)); bg.alpha_composite(f); im.paste(bg,(int(x0),int(y0)),m); continue
        s=w['size']*px
        while True:
            f=ImageFont.truetype(R+'assets/fonts/'+F[w['font']],int(s)); L=f.getlength(w['text'])
            if L<=x1-x0 or s<8: break
            s*=.96
        a,d=f.getmetrics(); y=(y0+y1)/2-(a+d)/2; x=x0 if w.get('left') else x1-L if w.get('right') else (x0+x1-L)/2
        ov=Image.new('RGBA',im.size,(0,0,0,0)); D=ImageDraw.Draw(ov)
        if w.get('gold'):
            sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).text((x,y+2*px),w['text'],font=f,fill=(0,0,0,230),stroke_width=int(2.2*px),stroke_fill=(0,0,0,230)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(2*px))); D.text((x,y),w['text'],font=f,fill=(232,206,140,255))
        elif J.get('cream') and not w.get('pale') or w.get('faint') or w.get('light'):
            c=(236,214,160,255) if w.get('press') else (178,160,130,235) if w.get('faint') else (240,226,196,255) if w['font']!='it' else (222,204,170,255)
            sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).text((x+.4*px,y+1.2*px),w['text'],font=f,fill=(12,7,4,215),stroke_width=max(1,int(1.5*px)),stroke_fill=(12,7,4,215)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(.7*px))); D.text((x,y),w['text'],font=f,fill=c)
        elif w.get('faint'): D.text((x+.9*px,y+.9*px),w['text'],font=f,fill=(210,180,130,38)); D.text((x,y),w['text'],font=f,fill=(20,13,8,150))
        else: D.text((x+1.0*px,y+1.0*px),w['text'],font=f,fill=(238,204,146,120)); D.text((x,y),w['text'],font=f,fill=(94,16,10,255) if w.get('press') else (18,11,6,250))
        im.alpha_composite(ov)
    return im
if __name__=='__main__': lay(sys.argv[1]).save(sys.argv[2])
