from PIL import Image, ImageDraw
S='/home/claude/ostium/assets/art/rigs_li/'
C={'bulwark__last_bastion':[(1090,830,1530,1075)],'bulwark__ironwarden':[(1150,740,1590,1080)],'bulwark__thornguard':[(990,740,1540,1075)],'duelist__bladedancer':[(1020,870,1430,1080)],'duelist__bloodletter':[(1040,760,1350,1000)],'duelist__executioner':[(900,860,1500,1090)],'elementalist':[(860,840,1380,1080)],'elementalist__accumulator':[(1040,870,1560,1100)],'elementalist__catalyst':[(980,860,1500,1080)],
'hexweaver__mirrorhex':[(960,900,1450,1080)],'vessel__hearth':[(1020,620,1520,860)],'vessel__mouth':[(980,860,1520,1080)],'vessel__whole':[(930,820,1530,1080)],'hexweaver__pactbound':[(940,900,1490,1080)],'vessel':[(1050,860,1460,1080)]}
tiles=[]
for k,v in C.items():
    b=Image.open(S+k+'/full.webp'); a=Image.open(S+'rest_'+k+'/full.webp').convert('RGBA'); o=round(b.width*1100/b.height)+10; q=a.height/1100
    bg=Image.new('RGBA',a.size,(150,148,142,255)); bg.alpha_composite(a)
    for x0,y0,x1,y1 in v:
        c=bg.crop((int((x0-o)*q),int(y0*q),int((x1-o)*q),int(y1*q))); h=560; c=c.resize((round(c.width*h/c.height),h),Image.LANCZOS).convert('RGB'); ImageDraw.Draw(c).text((4,4),k,fill=(255,0,0)); tiles.append(c)
rows=[];cur=[];w=0
for t in tiles:
    if w+t.width>1900: rows.append(cur);cur=[];w=0
    cur.append(t);w+=t.width+8
rows.append(cur)
for i in range(0,len(rows),2):
    o=Image.new('RGB',(1900,1128),(0,0,0))
    for j,r in enumerate(rows[i:i+2]):
        x=0
        for t in r:o.paste(t,(x,j*568));x+=t.width+8
    o.save(f'rl{i//2}.jpg',quality=92)
print(len(rows))
