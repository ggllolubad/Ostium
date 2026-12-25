import sys
from PIL import Image
o=sys.argv[1];I=[Image.open(f'/home/claude/team/tmp/hands1/hs/{k}.jpg') for k in sys.argv[2:]]
I=[c for i in I for c in ([i.crop((x,0,min(x+1120,i.width),560)) for x in range(0,i.width,1120)])]
c=2;w=max(i.width for i in I);r=-(-len(I)//c);S=Image.new('RGB',(w*c+6,r*566),'#222')
for n,i in enumerate(I): S.paste(i,(n%c*(w+6),n//c*566))
S.save(o,quality=90);print(S.size)
