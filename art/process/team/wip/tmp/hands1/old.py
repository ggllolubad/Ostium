# old.py out.jpg cell key[:x,y,w,h] ... : hands cut from the game's full.webp round every logged hand (script units)
import json,sys
from PIL import Image,ImageDraw
R='/home/claude/ostium/assets/art/rigs_li/';L={}
for l in open('/home/claude/team/tmp/hands1/log.jsonl'): d=json.loads(l);L[d['key']]=d
def crop(k,x,y,w,h,root=R):
    d=L[k];i=Image.open(root+k+'/full.webp').convert('RGBA');g=Image.new('RGBA',i.size,'#96948e');g.alpha_composite(i);s=i.width/d['W'];X=d['W']-x-w if d['flip'] else x
    return g.convert('RGB').crop([int(v*s) for v in (X,y,X+w,y+h)])
if __name__=='__main__':
    out,c=sys.argv[1],int(sys.argv[2]);I=[]
    for a in sys.argv[3:]:
        k,_,b=a.partition(':')
        if b: I.append((k,crop(k,*map(float,b.split(',')))))
        else:
            for h in L[k]['hands']:
                if not h['W']: continue
                z=(h['a'] if h['n']=='hand' else h['s'])*(1.3 if h['n']=='hand' else 2);I.append((f"{k} {h['b']} {h['n']}",crop(k,h['W'][0]-z,h['W'][1]-z,2*z,2*z)))
    n=min(len(I),max(1,1800//c));r=-(-len(I)//n);S=Image.new('RGB',(n*c,r*(c+16)),'#222');D=ImageDraw.Draw(S)
    for i,(t,im) in enumerate(I):
        q=c/max(im.size);im=im.resize((max(1,int(im.width*q)),max(1,int(im.height*q))),Image.LANCZOS);x,y=i%n*c,i//n*(c+16);S.paste(im,(x,y+16));D.text((x+4,y+2),t,fill='white')
    S.save(out,quality=88);print(S.size)
