import json,glob,os,sys
from PIL import Image,ImageDraw
F=json.load(open('/tmp/F.json'))
def room(r,Z,H=412):
    im=Image.new('RGB',(1600,H),(8,8,10)); w=1480*Z
    for l,y,h in (('low',468,156),('far',0,480),('mid',0,480)):
        p='/home/claude/ostium/assets/art/rooms/%s_%s.webp'%(r,l)
        if not os.path.exists(p): continue
        q=Image.open(p).convert('RGBA').resize((int(w),int(h*Z)),Image.BILINEAR); m=q.transpose(0)
        for sd in (-1,1,0): im.paste(m if sd else q,(int(800-w/2+sd*(w-1)),int(372-446*Z+y*Z)),m if sd else q)
    d=ImageDraw.Draw(im)
    for a,b in F: d.line([(a,356),(b,356)],fill=(255,50,50),width=5)
    return im
if __name__=='__main__':
    R=sorted(os.path.basename(p)[:-9] for p in glob.glob('/home/claude/ostium/assets/art/rooms/*_far.webp')); N=14; print(len(R))
    for s in range(0,len(R),N):
        im=Image.new('RGB',(1808,7*237))
        for i,r in enumerate(R[s:s+N]):
            a=room(r,1.10).resize((900,232),Image.LANCZOS); im.paste(a,((i%2)*908,(i//2)*237)); ImageDraw.Draw(im).text(((i%2)*908+5,(i//2)*237+3),r,fill='white')
        im.save('/home/claude/team/tmp/bag/rm%d.jpg'%(s//N),quality=88)
