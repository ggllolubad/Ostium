from PIL import Image,ImageDraw,ImageFont
i=Image.open('row.jpg');F=lambda s:ImageFont.truetype('/home/claude/ostium/assets/fonts/IMFeENsc28P.ttf',s)
W=1040;H=1440;o=Image.new('RGB',(W*4,H+110),(112,111,108));d=ImageDraw.Draw(o)
for k,n in enumerate(['His own mace','Rusted Mace',"Templar's Hammer",'Gatebreaker']):
    o.paste(i.crop((k*1280+180,60,k*1280+180+W,60+H)),(k*W,0));w=d.textlength(n,font=F(64));d.text((k*W+W/2-w/2+20,H+15),n,font=F(64),fill=(240,228,204))
o.save('p1_full.png');o.resize((2400,round(2400*o.height/o.width)),Image.LANCZOS).save('p1_four_in_a_row.jpg',quality=90)
c=Image.new('RGB',(2400,1500),(112,111,108))
for k in range(4): c.paste(i.crop((k*1280+480,100,k*1280+1200,920)).resize((600,683),Image.LANCZOS),(k*600,0))
for k in range(4): c.paste(i.crop((k*1280+540,560,k*1280+900,1040-20)).resize((600,767),Image.LANCZOS),(k*600,713))
c.save('p1_close.jpg',quality=92)
