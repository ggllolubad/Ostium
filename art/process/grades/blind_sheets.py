import json,os,random,sys
from PIL import Image,ImageDraw,ImageFont
R='/home/claude/ostium/'; O=R+'build/blind/'
E=json.load(open(R+'data/enemies.json')); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
SKIP={'simmering_matron','best_families','firstbreaker','cold_star','shock_eel','storm_petrels','thunder_whale','last_prize','stilt_hall','fen_lurker','court_fool','barrow_king','antlion','hive_queen'}
ANCH=['billman','pursuivant__inquisitor','bulwark__ironwarden']
random.seed(77)
foes=[k for k in E if E[k]['world'] not in ('pyre','garden','sky') and k not in SKIP]
heroes=[f[:-5] for f in os.listdir(R+'data/rigs_li') if f.split('__')[0].replace('.json','') in ('bulwark','duelist','elementalist','alchemist','hexweaver','oracle','vessel','pursuivant','billman')]
heroes=[h for h in heroes if h not in ANCH]
P=foes+heroes; random.shuffle(P); key={}; n=0; s=0
CW,CH=420,470
while P:
    g,P=P[:10],P[10:]; a=random.sample(ANCH,2); g=g+a; random.shuffle(g); s+=1
    S=Image.new('RGB',(CW*4,CH*3),(92,92,88)); D=ImageDraw.Draw(S)
    for i,k in enumerate(g):
        n+=1; key[n]=k; im=Image.open(R+f'assets/art/rigs_li/{k}/full.webp').convert('RGBA'); im=im.crop(im.getchannel('A').getbbox())
        q=min((CW-16)/im.width,(CH-20)/im.height); im=im.resize((max(1,int(im.width*q)),max(1,int(im.height*q))),Image.LANCZOS)
        x,y=i%4*CW,i//4*CH; S.paste(im,(x+(CW-im.width)//2,y+CH-6-im.height),im); D.rectangle([x,y,x+52,y+28],fill=(20,20,20)); D.text((x+5,y+2),str(n),font=F,fill=(255,255,255))
        D.rectangle([x,y,x+CW-1,y+CH-1],outline=(60,60,58))
    S.save(O+f'char_{s:02d}.png')
names={n:(E[k]['name']+' ('+E[k]['tier']+'): '+E[k].get('lore','')[:140]) if k in E else 'hero' for n,k in key.items()}
json.dump(key,open(O+'KEY_char.json','w')); json.dump(names,open(O+'names_char.json','w'),indent=0)
print(s,'sheets',n)
rooms=[r.strip() for r in open('/tmp/claude-0/s/052978298362/scratchpad/have')]; random.shuffle(rooms); rk={}; n=0; s=0
while rooms:
    g,rooms=rooms[:6],rooms[6:]; s+=1; S=Image.new('RGB',(1000*2,330*3),(0,0,0)); D=ImageDraw.Draw(S)
    for i,r in enumerate(g):
        n+=1; rk[n]=r; a=Image.open(R+f'assets/art/rooms/{r}_far.webp').convert('RGBA')
        for l in ('mid','fore'):
            b=Image.open(R+f'assets/art/rooms/{r}_{l}.webp').convert('RGBA'); a.alpha_composite(b if b.size==a.size else b.resize(a.size))
        x,y=i%2*1000,i//2*330; S.paste(a.convert('RGB').resize((996,323),Image.LANCZOS),(x,y)); D.rectangle([x,y,x+52,y+28],fill=(20,20,20)); D.text((x+5,y+2),str(n),font=F,fill=(255,255,255))
    S.save(O+f'room_{s:02d}.png')
json.dump(rk,open(O+'KEY_room.json','w')); json.dump({n:r.replace('_',' ') for n,r in rk.items()},open(O+'names_room.json','w'),indent=0)
C=['bm_long_reach','bm_hauled_to_judgement','bm_overswing','bm_hook_the_knee']; S=Image.new('RGB',(1130,620))
for i,c in enumerate(C): S.paste(Image.open(R+f'assets/art/cards/{c}.jpg').convert('RGB'),(i%2*565,i//2*310))
S.save(O+'room_anchor.png'); print(s,'room sheets',n)
