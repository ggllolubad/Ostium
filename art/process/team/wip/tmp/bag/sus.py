import sys; sys.path.insert(0,'/home/claude/team/tmp/bag')
from rooms import room
from PIL import Image,ImageDraw
S='mire_drown mire_boss mire_bog fleet_hold barrow_tomb rime_hall silence_rift brine_grotto coast_cliffs coast_cove baths_furnace baths_boss baths_cistern sky_gate sky_throne pits_chapel crypt_stair crypt_vault'.split()
for s in range(0,18,9):
    im=Image.new('RGB',(1808,9*182))
    for i,r in enumerate(S[s:s+9]):
        for j,Z in enumerate((1.10,1.617)):
            a=room(r,Z).crop((0,92,1600,412)).resize((900,180),Image.LANCZOS); im.paste(a,(j*908,i*182)); ImageDraw.Draw(im).text((j*908+5,i*182+3),r+' %.2f'%Z,fill='white')
    im.save('sus%d.jpg'%(s//9),quality=90)
