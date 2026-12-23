import sys
from PIL import Image,ImageDraw,ImageFont
R='/home/claude/ostium/assets/art/rigs_li/'; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
out,N,CW,CH=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); ks=sys.argv[5:]
S=Image.new('RGB',(CW*N,CH*((len(ks)+N-1)//N)),(74,78,82))
for j,k in enumerate(ks):
    im=Image.open(R+k+'/full.webp').convert('RGBA'); im=im.crop(im.getchannel('A').getbbox()); s=min((CW-10)/im.width,(CH-30)/im.height); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    x,y=j%N*CW,j//N*CH; S.paste(im,(x+(CW-im.width)//2,y+CH-26-im.height),im); ImageDraw.Draw(S).text((x+6,y+CH-23),k,font=F,fill=(240,235,220))
S.save(out)
