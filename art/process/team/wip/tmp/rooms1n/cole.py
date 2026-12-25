"""before and now for Cole: 1600 wide, the same crop above and below"""
from PIL import Image, ImageDraw, ImageFont
import os
T='/home/claude/team/tmp/rooms1n/'; O='/home/claude/team/bank/pics/'; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
def pair(a,b,out,names=('Before','Now')):
    k=[]
    for im,t in ((a,names[0]),(b,names[1])):
        im=im.convert('RGB').resize((1600,round(im.height*1600/im.width)),Image.LANCZOS); d=ImageDraw.Draw(im); w=d.textlength(t,font=F); d.rectangle((0,0,w+32,50),fill=(16,12,9)); d.text((16,8),t,font=F,fill=(240,226,196)); k.append(im)
    o=Image.new('RGB',(1600,k[0].height+k[1].height+10),(16,12,9)); o.paste(k[0],(0,0)); o.paste(k[1],(0,k[0].height+10)); o.save(O+out,quality=91); print(O+out,o.size)
C={'cellarium':(960,680,1660,1130),'almonry':(860,900,1700,1280),'infirmarium':(960,900,1520,1230)}      # px of the 2560 pictures
W={'cellarium':'neck','almonry':'table','infirmarium':'hands'}
for n in C:
    a=Image.open(T+'before/table_%s_room.jpg'%n); b=Image.open(T+'after/%s.png'%n); pair(a,b,'rooms1_%s_room.jpg'%n)
    # the crop from the old picture at its best density: the game's own shot before the change
    pair(Image.open(T+'before/%s.png'%n).crop(C[n]),b.crop(C[n]),'rooms1_%s_%s.jpg'%(n,W[n]))
