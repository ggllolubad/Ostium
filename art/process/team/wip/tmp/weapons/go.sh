cd /home/claude/team/tmp/weapons; export NODE_PATH=$(npm root -g)
/home/claude/team/r node d.js d1.jpg bulwark zoom ${@:-w_rusted_mace w_templar_hammer w_gatebreaker}
python3 -c "
from PIL import Image
i=Image.open('d1.jpg');o=Image.new('RGB',(2160,720))
for k,b in enumerate([(430,140,670,380),(1030,150,1400,430),(1740,140,2100,440)]):
    c=i.crop(b);s=720/max(c.size);o.paste(c.resize((int(c.width*s),int(c.height*s)),3),(k*720,0))
o.save('z.jpg')"
