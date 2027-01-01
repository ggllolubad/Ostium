# beside.py <out> <picture> ... : pictures side by side on one sheet
import sys
from PIL import Image
I=[Image.open(f).convert('RGB') for f in sys.argv[2:]]; o=Image.new('RGB',(sum(i.width for i in I),max(i.height for i in I))); x=0
for i in I: o.paste(i,(x,0)); x+=i.width
o.save(sys.argv[1])
