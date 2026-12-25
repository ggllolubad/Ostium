import sys,glob,os
from PIL import Image,ImageDraw
out,cols,*fs=sys.argv[1:]; c=int(cols); W=904 if c==2 else 600; H=int(W*430/1600); im=Image.new('RGB',(c*(W+4),((len(fs)+c-1)//c)*(H+4)))
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB'); a=a.resize((1600,int(a.height*1600/a.width)),Image.LANCZOS) if a.width!=1600 else a
    a=a.crop((0,0,1600,430)).resize((W,H),Image.LANCZOS); im.paste(a,((i%c)*(W+4),(i//c)*(H+4))); ImageDraw.Draw(im).text(((i%c)*(W+4)+4,(i//c)*(H+4)+3),os.path.basename(f)[:-4].replace('drowned_lantern_',''),fill='white')
im.save(out,quality=91)
