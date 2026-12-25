# sheet.py out.jpg cellpx files... : contact sheet with names
import sys
from PIL import Image,ImageDraw
o,c,fs=sys.argv[1],int(sys.argv[2]),sys.argv[3:];n=min(len(fs),4 if c<=480 else 3 if c<=640 else 2);r=-(-len(fs)//n)
S=Image.new('RGB',(n*c,r*(c+18)),'#333');d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB');im.thumbnail((c,c)) if max(im.size)>c else None
    if max(im.size)<c: k=c/max(im.size);im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS)
    x,y=i%n*c,i//n*(c+18);S.paste(im,(x,y+18));d.text((x+4,y+3),f.split('/')[-1],fill='white')
S.save(o,quality=88);print(S.size)
