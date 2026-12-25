"""crop.py in out x0 y0 x1 y1 (stage px) [w]"""
import sys
from PIL import Image
a=sys.argv; im=Image.open(a[1]); s=im.width/1920; b=[float(v) for v in a[3:7]]
c=im.crop([round((b[0]+160)*s),round((b[1]+100)*s),round((b[2]+160)*s),round((b[3]+100)*s)])
if len(a)>7: w=int(a[7]); c=c.resize((w,round(c.height*w/c.width)),Image.LANCZOS)
c.save(a[2],quality=92)
