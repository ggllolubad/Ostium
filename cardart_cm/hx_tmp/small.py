# hand-size check: each render at 117 px wide beside the passed references, shown 3x (nearest) so the pixels show
import sys
from PIL import Image
CM='/home/claude/cardart_cm'
refs=[CM+'/out/hx/_full/'+k+'.png' for k in ['blood_offering','corpse_candle','knell','mirror_shard']]
ims=sys.argv[2:]+refs; W,H=117,64
out=Image.new('RGB',(len(ims)*(W+4),H),'white')
for i,p in enumerate(ims): out.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(i*(W+4),0))
out.resize((out.width*3,out.height*3),Image.NEAREST).save(sys.argv[1])
