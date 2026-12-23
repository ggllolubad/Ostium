from PIL import Image,ImageDraw,ImageFont
import textwrap
A='/home/claude/ostium/assets/art/cards/'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
b=ImageFont.truetype(F%'-Bold',26);r=ImageFont.truetype(F%'',19)
S={'Open cards 1 Pursuivant':[
(1,'Under Oath','pv_under_oath','A foe\'s hand is held down in the fire.','Nobody holds it: it swears falsely on a writ, the page flares, it snatches its hand back.'),
(2,'Witness Against It','pv_witness_against_it','Three pointed hoods with empty faces around a dark figure can look like the Klan.','Townsfolk in caps with bare faces point at an armed foe.'),
(3,'Line Them Up','pv_line_them_up','The pale line runs neck to neck, as if the foes were tied by the neck.','The bolt goes through their chests, with no line between them.'),
(4,'Auto-da-Fé','pv_auto_da_fe','A rainbow fire on a card named after burning heretics.','Plain orange fire, with the colours only on the foes.'),
(5,'Cleansing Flame','pv_cleansing_flame','The Hexweaver holds her own fist in the flame.','Her arm rests beside the candle and black flakes are drawn into it.')],
'Open cards 2 Hexweaver and Oracle':[
(6,'Blood Offering','blood_offering','Self-harm.','She pours a bowl of blood on an old barrow stone and the roots drink it.'),
(7,'Blood Pact','bloodletting','Self-harm.','Two red thumbprints side by side on a contract, one of them not human.'),
(8,'Crow Skull','pact_of_bones','Self-harm.','The same skull with lit sockets and her hand on it, no cut and no blood.'),
(9,'Old Wounds','old_wounds','Self-harm.','A much mended sackcloth doll: many old stitched tears, one new.'),
(10,'Pricked Thumb','blood_price','Self-harm.','A spinning wheel\'s spindle with one red drop, the thread running red, no hand.'),
(11,'Blood Debt','blood_debt_token','Self-harm.','The notched tally stick nailed to a door, red running down the wood, no arm.'),
(12,'Blood Feather','or_wring_the_bird','Self-harm.','The feather stands in a stone cup with its tip red.')],
'Open cards 3 torture and leash':[
(13,'Clean Copy','el_clean_copy_fire','A foe crushed in a press.','The press prints a clean sheet; the old blots fly off it as sparks at an armed foe.'),
(14,'Censer','ve_censer','The chain runs from his fist to the foe\'s neck, like a leash.','The censer strikes down on the shoulder, chains free.'),
(15,'Borrowed Strength','borrowed_strength','A cord from her to the foe, like a leash.','A strand of light leaves the foe\'s chest, no cord.'),
(16,'Stolen Hour','or_stolen_hour','A chain from her hand to the foe\'s waist, like a lead.','A short broken chain on the watch, nothing on the foe.')]}
for t,L in S.items():
    W,H=760,416;CH=H+165;rows=(len(L)+1)//2
    im=Image.new('RGB',(2*W+60,rows*CH+20),(22,20,18));d=ImageDraw.Draw(im)
    for k,(n,name,i,c,p) in enumerate(L):
        x,y=20+k%2*(W+20),20+k//2*CH
        im.paste(Image.open(A+i+'.jpg').convert('RGB').resize((W,H),Image.LANCZOS),(x,y))
        d.text((x,y+H+8),f'{n}. {name}',font=b,fill=(240,215,150))
        yy=y+H+44
        for h,s,col in(('Concern: ',c,(225,170,150)),('Proposed: ',p,(190,215,180))):
            for l in textwrap.wrap(h+s,74): d.text((x,yy),l,font=r,fill=col);yy+=25
    im.save(f'sheets/ask/{t}.png');print(t,im.size)
