import sys
from PIL import Image
D='/home/claude/ostium/art/process/shots/film/%s/1920x1200-opengl3/'%sys.argv[1]
for q in sys.argv[2:]:
    a,b=q.split('='); im=Image.open(D+a+'.jpg').resize((1600,1000),Image.LANCZOS); im.save('/home/claude/team/bank/shops2_'+b+'.jpg',quality=92); im.save('/home/claude/ostium/art/process/handover/pics/table_'+b+'.jpg',quality=92)
