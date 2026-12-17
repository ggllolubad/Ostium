import sys
from PIL import Image
CM='/home/claude/cardart_cm'
id=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6]); k=float(sys.argv[6]) if len(sys.argv)>6 else 2
im=Image.open(f'{CM}/out/ey/_full/{id}.png').convert('RGB').crop((x0,y0,x1,y1)); im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS); im.save(f'{CM}/ey_tmp/crop_{id}.png')
