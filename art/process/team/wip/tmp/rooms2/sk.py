import sys,os,json
from PIL import Image,ImageDraw
sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3'); import seats, numpy as np
D=sys.argv[1]; o=Image.new('RGB',(1800,1230),'#6a5a48')
P=seats.points()
for i,k in enumerate(sys.argv[3:]):
    im=Image.new('RGBA',(900,1230),'#7a6a58'); d=ImageDraw.Draw(im)
    e=np.array(P[k]['edge'])*1.5; # table area
    f=seats.canvas(k,[(0,.76,-.6),(1.0,.76,-.6),(1.0,.76,.8),(0,.76,.8)])*1.5
    for n in sorted(os.listdir(D+'/'+k)):
        L=Image.open(f'{D}/{k}/{n}'); L=L.resize((900,1230))
        im.alpha_composite(L)
        if 'legs' in n: d=ImageDraw.Draw(im); d.polygon([tuple(q) for q in f],fill='#8a6238',outline='black'); im.alpha_composite(Image.new('RGBA',im.size,(0,0,0,0)))
    d=ImageDraw.Draw(im)
    for n in('haN','haF','wrN','wrF'): x,y=np.array(P[k][n])*1.5; d.ellipse([x-6,y-6,x+6,y+6],outline='red' if 'N' in n else 'yellow',width=3)
    im=im.convert('RGB').crop((150,350,900,1230)); o.paste(im.resize((900,1056)) if 0 else im,((i%2)*760,0))
o.crop((0,0,1520,880)).save(sys.argv[2],quality=90)
