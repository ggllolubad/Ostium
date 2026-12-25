import subprocess,os
from PIL import Image,ImageDraw,ImageFont
F=lambda s:ImageFont.truetype('/home/claude/ostium/assets/fonts/IMFeENsc28P.ttf',s)
H=[('bulwark','Bulwark',['w_rusted_mace','w_templar_hammer','w_gatebreaker'],['Rusted Mace',"Templar's Hammer",'Gatebreaker'],82),
('duelist','Duelist',['w_notched_rapier','w_stormglass_blade','w_widowmaker'],['Notched Rapier','Stormglass Blade','Widowmaker'],110),
('elementalist','Elementalist',['w_ash_staff','w_drowned_sceptre','w_prism_rod'],['Ash Staff','Drowned Sceptre','Prism Rod'],70),
('alchemist','Alchemist',['w_cracked_retort','w_brass_alembic','w_philosophers_still'],['Cracked Retort','Brass Alembic',"Philosopher's Still"],100),
('oracle','Oracle',['w_bone_dice','w_seers_lens','w_astrolabe'],['Bone Dice',"Seer's Lens",'Drowned Astrolabe'],70),
('hexweaver','Hexweaver',['w_rag_poppet','w_coffin_nail','w_witch_skull'],['Rag Poppet','Coffin Nail',"Witch's Skull"],110)]
e={**os.environ}
W=500;hh=700;o=Image.new('RGB',(W*3,6*(hh+70)),(112,111,108));d=ImageDraw.Draw(o)
for r,(c,n,ws,ns,x0) in enumerate(H):
    k={**e} if c=='bulwark' else {**e,'KEEP':'1'}
    subprocess.run(['python3','h.py','_s.jpg',c,'-c',f'{x0},105,{x0+W},805',*[f'{c}:{w}' for w in ws]],check=True,env=k,stdout=subprocess.DEVNULL)
    i=Image.open('_s.jpg').convert('RGB');y=r*(hh+70);o.paste(i,(0,y))
    for j,t in enumerate(ns): w=d.textlength(t,font=F(42));d.text((j*W+W/2-w/2,y+hh+4),t,font=F(42),fill=(240,228,204))
o.save('all18.jpg',quality=90);print(o.size)
