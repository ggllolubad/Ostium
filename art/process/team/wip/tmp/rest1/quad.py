import sys
from PIL import Image
T='/home/claude/team/tmp/rest1/'
L=[Image.open(T+f'h{i}.jpg') for i in sys.argv[2:]]
w=max(L[0].width+L[1].width,(L[2].width+(L[3].width if len(L)>3 else 0)) if len(L)>2 else 0);h=max(L[0].height,L[1].height);h2=max([i.height for i in L[2:]] or [0])
s=Image.new('RGB',(w,h+h2));s.paste(L[0],(0,0));s.paste(L[1],(L[0].width,0))
if len(L)>2:s.paste(L[2],(0,h))
if len(L)>3:s.paste(L[3],(L[2].width,h))
s.save(T+sys.argv[1]);print(s.size)
