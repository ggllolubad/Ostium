import subprocess,io,json
from PIL import Image,ImageDraw,ImageFont
G='/home/claude/ostium'; A='assets/art/cards/'; d=json.load(open(G+'/data/cards.json'))
def show(rev,k): return Image.open(io.BytesIO(subprocess.run(['git','show',f'{rev}:{A}{k}.jpg'],cwd=G,capture_output=True,check=True).stdout)).convert('RGB').resize((560,306))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
S=[('1 Hanging and nooses','du_hanging_day du_condemned or_knot blood_on_the_poppets bw_martyrdom or_cut_the_cord'),
('2 Rope or cord at the neck, part 1','twofold_curse witchs_ladder lych_gate hedge_charm hags_finger'),
('3 Rope or cord at the neck, part 2','contagion dirge echoing_hex knell ring_the_bell'),
('4 Whip, chain and hauling','or_accelerate du_drag_them_up or_stall du_drag_to_the_block scapegoat'),
('5 Shot by a bolt','pv_execution_bolt pv_lined_up pv_through_and_through'),
('6 Branding, drowning, burning','pv_brand pv_ordeal_by_water pv_torch_the_rafters'),
('7 Crude shapes, not morbid','al_white_work bw_pine_and_iron'),
('8 Duelist cards toned down','du_final_judgment du_no_quarter du_serrated_rhythm du_weigh_the_wound du_drain_the_bowl du_full_letting')]
for t,ids in S:
    ids=ids.split(); im=Image.new('RGB',(1132,66+len(ids)*346),(22,20,20)); D=ImageDraw.Draw(im)
    D.text((8,4),t,font=F(26),fill=(240,220,170)); D.text((8,38),'BEFORE',font=F(20),fill=(220,140,120)); D.text((572,38),'AFTER (in the game now)',font=F(20),fill=(150,210,150))
    for i,k in enumerate(ids):
        y=66+i*346; D.text((8,y+5),d[k]['name'],font=F(22),fill=(255,255,255))
        im.paste(show('e3e0bfb2' if k=='bw_martyrdom' else 'c9ea4866',k),(4,y+34)); im.paste(show('HEAD',k),(568,y+34))
    im.save(t+'.png' if 0 else t.replace(',','')+'.jpg',quality=88); print(t,im.size)
