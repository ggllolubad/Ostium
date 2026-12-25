from PIL import Image, ImageDraw
S='/home/claude/ostium/assets/art/rigs_li/'
C={}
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
    o.save(f'rm{i//2}.jpg',quality=92)
print(len(rows))
