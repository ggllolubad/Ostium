from ba2 import ba; from PIL import Image, ImageDraw
P='/home/claude/team/review/pics/r2/'; T='/home/claude/ostium/assets/art/hub/tables/'
def whole(r,n): ba(f'before/now_{r}.jpg',f'f_{r}.jpg',(0,0,1600,1000),P+n,side=False)
def one(r,b,n): im=Image.open(f'f_{r}.jpg'); im.crop([(b[0]+160)*2,(b[1]+100)*2,(b[2]+160)*2,(b[3]+100)*2]).save(P+n,quality=92)
def near(r,b,n):       # stage px of the near view: the picture runs from -400, -125, two px each
    o=[]
    for f in (f'before/{r}/table.webp',T+r+'/table.webp'): im=Image.open(f).convert('RGB'); s=im.width/2400; o.append(im.crop([round((b[0]+400)*s),round((b[1]+125)*s),round((b[2]+400)*s),round((b[3]+125)*s)]))
    w,h=o[0].size; c=Image.new('RGB',(w,2*h+8),'#fff'); c.paste(o[0],(0,0)); c.paste(o[1],(0,h+8)); d=ImageDraw.Draw(c); d.text((6,6),'BEFORE',fill='#fff'); d.text((6,h+14),'NOW',fill='#fff'); c.save(P+n,quality=90)
whole('scriptorium','scr_1_room.jpg'); ba('before/now_scriptorium.jpg','f_scriptorium.jpg',(110,530,460,980),P+'scr_2_reader.jpg'); ba('before/now_scriptorium.jpg','f_scriptorium.jpg',(640,460,980,730),P+'scr_3_lucan.jpg'); ba('before/now_scriptorium.jpg','f_scriptorium.jpg',(980,530,1190,790),P+'scr_4_writer.jpg'); near('scriptorium',(560,-20,1300,200),'scr_5_near_hands.jpg')
whole('sacristy','sac_1_room.jpg'); ba('before/now_sacristy.jpg','f_sacristy.jpg',(700,440,1060,740),P+'sac_2_ide.jpg'); near('sacristy',(440,-20,1180,200),'sac_3_near_hands.jpg')
whole('smithy','smi_1_room.jpg'); near('smithy',(430,-20,1170,200),'smi_2_near_hands.jpg')
whole('chapter','cha_1_room.jpg'); ba('before/now_chapter.jpg','f_chapter.jpg',(860,680,1100,880),P+'cha_2_candle.jpg'); near('chapter',(560,-20,1300,260),'cha_3_near_hands.jpg')
