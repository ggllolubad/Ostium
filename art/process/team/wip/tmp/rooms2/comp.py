"""comp.py room out.jpg : room + live keeper + front, 3840 wide"""
import json,sys,os
import numpy as np
from PIL import Image
R=os.environ.get('OST','/home/claude/ostium')+'/assets/art/'
def rig(L):
    J=json.load(open(R+'../../data/rigs_li/'+L['rig']+'.json')); q=2; o=Image.new('RGBA',(J['canvas'][0]*q,J['canvas'][1]*q))
    for l in J['layers']:
        if l['name'] in L.get('hide',[]) or '_rim' in l['name']: continue
        im=Image.open(R+'rigs_li/'+L['rig']+'/'+l['name']+'.webp').convert('RGBA').resize((round(l['size'][0]*q),round(l['size'][1]*q)),Image.LANCZOS)
        x,y=round(l['pos'][0]*q),round(l['pos'][1]*q); t=Image.new('RGBA',o.size); t.paste(im,(x,y)); o.alpha_composite(t)
    return o
def comp(r,scale=2,R=R):
    d=R+os.environ.get('SET','hub/tables')+'/'+r+('/room/' if 'SET' not in os.environ else '/'); J=json.load(open(d+'room.json'))
    im=Image.open(d+'room.webp').convert('RGB'); L=J.get('live')
    if not L: return im
    s=im.width/1920
    b=L['box']; k=rig(L)
    if L['flip']: k=k.transpose(Image.FLIP_LEFT_RIGHT)
    k=k.resize((round(b[2]*s),round(b[3]*s)),Image.LANCZOS)
    a=np.asarray(k).astype(float); a[...,:3]*=.8; k=Image.fromarray(a.astype('uint8'),'RGBA')
    im=im.convert('RGBA'); im.alpha_composite(k,(round((b[0]+160)*s),round((b[1]+100)*s))) if b[0]+160>=0 else None
    f=L['front']; F=Image.open(d+'front.webp').convert('RGBA'); 
    im.alpha_composite(F.resize((round(f[2]*s),round(f[3]*s))),(round((f[0]+160)*s),round((f[1]+100)*s)))
    return im.convert('RGB')
if __name__=='__main__': comp(sys.argv[1]).save(sys.argv[2],quality=93)
