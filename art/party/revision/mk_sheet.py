# usage: python3 mk_sheet.py <tag> <base png> <path png>... -> <tag>_paths_current.jpg and <tag>_paths_small.jpg
import sys
from PIL import Image
import os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out') + '/'; os.makedirs(S, exist_ok=True)
tag, fs = sys.argv[1], sys.argv[2:]
ims=[]
for p in fs:
    a=Image.open(p).convert('RGBA'); bg=Image.new('RGBA',a.size,(40,36,34,255)); bg.alpha_composite(a); ims.append(bg.convert('RGB'))
W=sum(i.width for i in ims); H=max(i.height for i in ims)
o=Image.new('RGB',(W,H),(40,36,34)); x=0
for im in ims: o.paste(im,(x,0)); x+=im.width
o.save(S+f'{tag}_paths_current.jpg',quality=88); o.resize((int(W*0.45),int(H*0.45)),Image.LANCZOS).save(S+f'{tag}_paths_small.jpg',quality=90)
