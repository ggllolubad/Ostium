import sys; sys.path.insert(0,'/home/claude/team/tmp/spoils')
from comp import *
S='/home/claude/team/sheets/'; N=['arrival_field','arrival_waypoint','tend','arms_runes','hone','way_back']
for i,n in enumerate(N): Image.open(f'{T}/camp_{i+1}.jpg').convert('RGB').save(f'{S}spoils_camp_{i+1}_{n}.jpg',quality=93)
W=2480; P=1220; H=int(P*.625); im=Image.new('RGB',(W,4200),(24,18,15)); d=ImageDraw.Draw(im)
def t(x,y,s,k='sc',z=34,c=(243,232,203)): d.text((x,y),s,font=font(k,z),fill=c)
t(14,20,'The camp, round one fire and one blanket','sc',50); t(14,80,'Mockups, nothing built. Real rooms, cards, things and lettering. Rough: the company stands in its fighting poses; names and numbers are examples.','it',25,(200,182,146)); y=132
C=[('1. The field camp: you arrive',['Four things on the blanket are the four ways to spend the night. One press does it.','The food it costs lies at the edge, with what is left.']),
('2. The camp behind the guardian: you arrive',['The same blanket, other things: Tend the Wounded in the middle, because it is used most.','My proposal: Forge and The Company become one thing, Arms and Runes.']),
('3. Lean in: Tend the Wounded',['You choose the hero at the foot, then the linen, the salts or the splint.','What it does to this hero and what it costs stand under each.']),
('4. Lean in: Arms and Runes',['One hero’s four places, the runes held right beneath, spare gear and the deck at the sides.','Lost: all heroes at once. That overview stays on the parchment Company sheet.']),
('5. Hone, Strike, Mend: the deck laid out',['Up to 20 cards lie on the blanket; the one you point at comes up beside its better self.','Beyond about 20 cards they overlap, and a page is simply better.']),
('6. Back to the fire',['The view leans back, 0.5 s. What changed is seen at once: Isaut’s ampoule is full, her wound is gone.','Nothing else moved, so the next thing is where you left it.'])]
for i,(h,l) in enumerate(C):
    x=14 if i%2==0 else W-P-14; yy=y+(i//2)*(H+136); im.paste(Image.open(f'{T}/camp_{i+1}.jpg').convert('RGB').resize((P,H),Image.LANCZOS),(x,yy)); t(x,yy+H+8,h,'sc',32,(236,190,98))
    for k,s in enumerate(l): t(x,yy+H+50+k*29,s,'it',23)
im.crop((0,0,W,y+3*(H+136))).save(S+'spoils_camp_mockups.jpg',quality=90)
