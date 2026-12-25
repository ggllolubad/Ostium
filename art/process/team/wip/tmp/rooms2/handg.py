src=open('/home/claude/team/tmp/rooms2/hand4.py').read().split("whole('scriptorium'")[0]; exec(src)
whole('guesthouse','gue2_1_room.jpg'); ba('before/now_guesthouse.jpg','f_guest.jpg',(60,430,860,1100),P+'gue2_2_left.jpg'); ba('before/now_guesthouse.jpg','f_guest.jpg',(800,500,1500,1100),P+'gue2_3_right.jpg')
im=Image.open('f_guest.jpg')
for n,b in dict(gue2_4_soldier_1to1=(160,540,660,900),gue2_5_soldier_seat_1to1=(120,820,560,1100),gue2_6_sleeper_1to1=(780,680,1300,1000),gue2_7_sleeper_seat_1to1=(1040,840,1440,1100),gue2_8_woman_pilgrim_1to1=(480,500,1120,740)).items(): im.crop([(b[0]+160)*2,(b[1]+100)*2,(b[2]+160)*2,(b[3]+100)*2]).save(P+n+'.jpg',quality=92)
