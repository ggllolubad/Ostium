import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]; cols=int(cols); I=[Image.open(f).convert('RGB') for f in fs]; w=max(i.width for i in I); h=max(i.height for i in I); n=len(I)
g=Image.new('RGB',(w*cols+4*(cols-1),(h+4)*((n+cols-1)//cols)))
for k,i in enumerate(I): g.paste(i,((k%cols)*(w+4),(k//cols)*(h+4)))
m=2000/max(g.size)
if m<1: g=g.resize((int(g.width*m),int(g.height*m)),Image.LANCZOS)
g.save(out,quality=92); print(g.size)
