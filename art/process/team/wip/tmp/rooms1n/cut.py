from PIL import Image
import os; os.chdir('/home/claude/team/tmp/rooms1n')
N={'almonry':(900,700,1600,1250),'cellarium':(960,680,1660,1330),'infirmarium':(980,660,1580,1230)}
G={'almonry':(480,1010,2060,1260),'cellarium':(300,1090,2100,1440),'infirmarium':(480,1080,2080,1430)}
for n in N:
    a=Image.open('after/%s.png'%n).convert('RGB'); a.resize((1600,1000),Image.LANCZOS).save('hand/%s_1_room.jpg'%n,quality=91); a.crop(N[n]).save('hand/%s_2_keeper_1to1.jpg'%n,quality=93); a.crop(G[n]).save('hand/%s_3_things_1to1.jpg'%n,quality=93)
Image.open('after/infirmarium.png').convert('RGB').crop((0,1000,800,1300)).save('hand/infirmarium_4_sleeper_1to1.jpg',quality=93)
o=Image.new('RGB',(1500,995)); a=Image.open('after/almonry.png').convert('RGB').crop((940,980,1540,1120)).resize((1500,350),Image.LANCZOS); b=Image.open('after/infirmarium.png').convert('RGB').crop((1040,960,1490,1150)).resize((1500,633),Image.LANCZOS); o.paste(a,(0,0)); o.paste(b,(0,360)); o.save('z.jpg',quality=93)
