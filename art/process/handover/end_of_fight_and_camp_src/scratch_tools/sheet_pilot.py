import sys; sys.path.insert(0,'/home/claude/team/tmp/spoils')
from comp import *
Q='/home/claude/team/shots/spoils/'; S='/home/claude/team/sheets/'
one=[('belfry_plain_a','1_belfry'),('barrow_mound_elite_a','2_snow'),('brine_grotto_four_a','3_grotto_four_heroes'),('throne_ruler_a','4_drowned_king_level_up'),('belfry_plain_hover','5_card_pointed_at'),('throne_ruler_c','6_drowned_king_loot')]
for a,b in one: Image.open(Q+a+'.jpg').convert('RGB').resize((1920,1200),Image.LANCZOS).save(f'{S}spoils_pilot_{b}.jpg',quality=93)
W=2480; P=1220; H=int(P*.625); im=Image.new('RGB',(W,4400),(24,18,15)); d=ImageDraw.Draw(im)
def t(x,y,s,k='sc',z=34,c=(243,232,203)): d.text((x,y),s,font=font(k,z),fill=c)
t(14,20,'The end of a fight, on the floor of its room: built, four rooms','sc',50); t(14,80,'Pictures out of the game. Names, wounds and loot are set up for the pictures; cards are what the game dealt.','it',25,(200,182,146)); y=128
fw=(W-28-3*10)//4; fh=int(fw*.625)
for i,n in enumerate(['belfry_plain_fall1','belfry_plain_fall2','belfry_plain_fall3','belfry_plain_a']): im.paste(Image.open(Q+n+'.jpg').convert('RGB').resize((fw,fh),Image.LANCZOS),(14+i*(fw+10),y))
t(14,y+fh+6,'The way down: 0.8 seconds, from the fight’s last picture. Any key ends it.','it',24); y+=fh+52
C=[('The belfry, dark stone',['Cards in the middle, this fight’s gear and rune right under them, purse and packs outside.']),('The Mound Road, bright snow',['The room’s own light falls on cards and things.']),('The grotto, wet rock, four heroes',['The next heroes’ packs wait face down at the right.']),('The Drowned King',['Of him only the crown, modelled in 3D. No parchment: portraits and ampoules on the floor.']),('The card you point at',['It alone comes up, square and at full brightness.']),('Nothing left to choose',['What is not given to a hero goes into the pack with Press on.'])]
for i,((a,b),(h,l)) in enumerate(zip(one,C)):
    x=14 if i%2==0 else W-P-14; yy=y+(i//2)*(H+100); im.paste(Image.open(Q+a+'.jpg').convert('RGB').resize((P,H),Image.LANCZOS),(x,yy)); t(x,yy+H+6,h,'sc',32,(236,190,98)); t(x,yy+H+46,l[0],'it',23)
im.crop((0,0,W,y+3*(H+100))).save(S+'spoils_pilot.jpg',quality=90)
