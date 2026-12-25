import sys,json
from PIL import Image
D='/home/claude/team/tmp/camp/set/'
def sheet(out,ids,k=1.0,bg=(92,72,52)):
    ims=[]
    for i in ids:
        im=Image.open(D+i+'.webp').convert('RGBA'); s=Image.open(D+i+'_s.webp').split()[0]; J=json.load(open(D+'set.json')).get(i) if 1 else None
        c=Image.new('RGB',(max(im.width,s.width)+20,max(im.height,s.height)+20),bg); 
        if J:
            z=im.width/J['w'][0]; s=s.resize((int(J['sw'][0]*z),int(J['sw'][1]*z))); ox,oy=min(J['o'][0],J['so'][0]),min(J['o'][1],J['so'][1]); c=Image.new('RGB',(s.width+20,s.height+40),bg)
            b=Image.new('RGB',s.size,(0,0,0)); c.paste(b,(int((J['so'][0]-ox)*z),int((J['so'][1]-oy)*z)),s.point(lambda v:255-v)); c.paste(im,(int((J['o'][0]-ox)*z),int((J['o'][1]-oy)*z)),im)
        else: c.paste(im,(10,10),im)
        ims.append(c)
    W=1500; x=y=h=0; pos=[]
    for c in ims:
        if x+c.width>W: x=0; y+=h; h=0
        pos.append((x,y)); x+=c.width; h=max(h,c.height)
    o=Image.new('RGB',(W,y+h),(60,60,60))
    for c,p in zip(ims,pos): o.paste(c,p)
    o.save(out,quality=92)
if __name__=='__main__': sheet(sys.argv[1],sys.argv[2:])
