import sys
from PIL import Image,ImageDraw
L=[('barrow_tomb',819,225),('pits_shaft',833,170),('pits_shaft',1060,150),('foundry_floor',380,160),('foundry_floor',1200,140),('baths_cistern',1185,165),('crypt_vault',110,60),('pyre_crypt',868,205),
('barrow_mound',615,170),('hive_road',890,180),('hive_road',1260,130),('hive_brood',1120,200),('hive_brood',690,200),('garden_walk',160,150),('garden_walk',1310,140),('garden_walk',1260,195),
('garden_grove',562,170),('garden_grove',1210,200),('foundry_mould',1450,200),('rime_crevasse',1190,150),('pyre_stake',545,217),('pyre_stake',1250,140),('mire_bog',820,290),('mire_bog',1320,290),
('mire_hut',490,195),('mire_hut',997,205),('coast_cliffs',1090,190),('sky_choir',660,190),('rime_crevasse',1060,150),('baths_furnace',1040,190),('spire_stair',505,150),('baths_furnace',1110,280)]
D=sys.argv[1] if len(sys.argv)>1 else 'assets/art/camp/'
for s in range(0,32,16):
    im=Image.new('RGB',(1640,1140))
    for i,(r,x,y) in enumerate(L[s:s+16]):
        cx,cy=600+2*x,430+2*y; a=Image.open(D+r+'/ground.webp').convert('RGB').crop((cx-200,cy-138,cx+200,cy+138))
        px,py=(i%4)*410,(i//4)*285; im.paste(a,(px,py)); ImageDraw.Draw(im).text((px+4,py+3),'%d %s'%(s+i+1,r),fill='white')
    im.save('/home/claude/team/tmp/bag/z%d.jpg'%(s//16),quality=93)
