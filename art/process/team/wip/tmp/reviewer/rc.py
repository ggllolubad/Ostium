from PIL import Image, ImageDraw
S='/home/claude/ostium/assets/art/rigs_li/'
C={'bulwark':[(1290,590,1420,780)],'bulwark__ironwarden':[(1220,570,1530,770)],'bulwark__last_bastion':[(1100,980,1270,1070),(1210,850,1330,980)],'bulwark__thornguard':[(1320,740,1500,850)],
'duelist':[(1270,740,1410,900),(880,970,1020,1070)],'duelist__bladedancer':[(1230,870,1430,1020)],'duelist__bloodletter':[(1330,690,1510,830)],'duelist__executioner':[(1290,530,1460,710)],
'elementalist':[(1330,660,1500,830)],'elementalist__accumulator':[(940,690,1080,870),(1290,870,1420,980)],'elementalist__catalyst':[(1340,790,1520,970)],'elementalist__prismatic':[(1310,370,1440,520)],
'hexweaver':[(1260,800,1480,950)],'hexweaver__doomsayer':[(1260,780,1430,960)],'hexweaver__mirrorhex':[(1320,730,1430,850),(1180,910,1330,1010)],'hexweaver__pactbound':[(1280,770,1460,930)],
'vessel':[(1200,870,1430,1000)],'vessel__hearth':[(1380,640,1490,730),(1130,870,1350,1010)],'vessel__mouth':[(1190,900,1400,1020)],'vessel__whole':[(1270,640,1380,780),(1130,790,1350,890)]}
tiles=[]
for k,v in C.items():
    b=Image.open(S+k+'/full.webp'); a=Image.open(S+'rest_'+k+'/full.webp').convert('RGBA'); o=round(b.width*1100/b.height)+10; q=a.height/1100
    bg=Image.new('RGBA',a.size,(150,148,142,255)); bg.alpha_composite(a)
    for x0,y0,x1,y1 in v:
        c=bg.crop((int((x0-o)*q),int(y0*q),int((x1-o)*q),int(y1*q))); h=560; c=c.resize((round(c.width*h/c.height),h),Image.LANCZOS).convert('RGB'); ImageDraw.Draw(c).text((4,4),k,fill=(255,255,0)); tiles.append(c)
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
    o.save(f'rh{i//2}.jpg',quality=92)
print(len(rows))
