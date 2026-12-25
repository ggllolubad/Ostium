import sys,glob
from PIL import Image
d,c,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sorted(glob.glob(d+'/*.jpg')); o=Image.new('RGB',(c*T,-(-len(fs)//c)*T))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB'); im.thumbnail((T,T)); o.paste(im,(i%c*T,i//c*T))
o.save(d+'.jpg',quality=88); print(o.size,len(fs))
