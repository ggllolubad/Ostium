"""dr.py out.jpg px cols ids...: a quick contact sheet of my models on the smithy's leather"""
import sys
sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import shoot, kit, callings, laid, sheet
from PIL import Image
out,px,cols=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); ids=sys.argv[4:] or [k for k in kit.MODELS if kit.MODELS[k]['f'].__module__=='callings']
L=[]
for i in ids:
    i_,d=sheet.cell((i,px))
    if isinstance(d,str): print(i,d[-600:]); continue
    w=d.width; L.append(d.crop((w//3,0,w,d.height)))
s=L[0].width; S=Image.new('RGB',(s*cols,s*((len(L)+cols-1)//cols)),(88,68,50))
for k,d in enumerate(L): S.paste(d,(s*(k%cols),s*(k//cols)))
S.save(out,quality=92); print(S.size)
