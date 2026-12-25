import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
F=lambda s:ImageFont.truetype('/home/claude/ostium/assets/fonts/IMFeENsc28P.ttf',s)
H={'duelist':(['duelist','duelist__bladedancer'],[('w_notched_rapier','Notched Rapier'),('w_stormglass_blade','Stormglass Blade'),('w_widowmaker','Widowmaker')],'90,30,650,810','370,300,620,560'),
'elementalist':(['elementalist','elementalist__accumulator','elementalist__prismatic'],[('w_ash_staff','Ash Staff'),('w_drowned_sceptre','Drowned Sceptre'),('w_prism_rod','Prism Rod')],'70,30,590,810','240,170,560,590'),
'alchemist':(['alchemist','alchemist__apothecary','alchemist__plaguewright','alchemist__transmuter'],[('w_cracked_retort','Cracked Retort'),('w_brass_alembic','Brass Alembic'),('w_philosophers_still',"Philosopher's Still")],'90,60,620,810','400,280,610,500'),
'oracle':(['oracle','oracle__augur','oracle__chronomancer','oracle__fatebinder'],[('w_bone_dice','Bone Dice'),('w_seers_lens',"Seer's Lens"),('w_astrolabe','Drowned Astrolabe')],'90,-30,620,810','280,170,540,620'),
'hexweaver':(['hexweaver','hexweaver__pactbound'],[('w_rag_poppet','Rag Poppet'),('w_coffin_nail','Coffin Nail'),('w_witch_skull',"Witch's Skull")],'100,200,640,810','390,290,610,570'),
'billman':(['billman','billman__breaker','billman__hookman','billman__shieldmate'],[('w_hedge_bill','Hedge Bill'),('w_long_bill','Long Bill'),('w_gate_hook','Gate Hook')],'90,20,760,820','430,30,740,430'),
'pursuivant':(['pursuivant','pursuivant__arbalester','pursuivant__inquisitor','pursuivant__pyrewarden'],[('w_worm_eaten_arbalest','Worm-Eaten Arbalest'),('w_horn_bow','Horn Bow'),('w_witch_finders_bow',"Witch-Finder's Bow")],'90,60,700,820','270,310,670,580'),
'vessel':(['vessel','vessel__hearth','vessel__mouth','vessel__whole'],[('w_tin_ewer','Tin Ewer'),('w_chrism_jar','Chrism Jar'),('w_empty_monstrance','Empty Monstrance')],'80,100,650,820','390,190,630,470')}
for h in sys.argv[1:]:
    rigs,W,full,close=H[h];os.makedirs('rv',exist_ok=True)
    subprocess.run(['python3','h.py','rv/a.jpg',h,'-c',full,'-s','1.12',rigs[0]+':own']+[rigs[0]+':'+w for w,_ in W],check=True)
    i=Image.open('rv/a.jpg').convert('RGB');o=Image.new('RGB',(i.width,i.height+80),(112,111,108));o.paste(i,(0,0));d=ImageDraw.Draw(o);w4=i.width/4
    for k,n in enumerate(['Open hands' if h=='vessel' else 'His own' if h!='oracle' and h!='hexweaver' else 'Her own']+[n for _,n in W]): t=d.textlength(n,font=F(46));d.text((w4*k+w4/2-t/2,i.height+10),n,font=F(46),fill=(240,228,204))
    o.save(f'rv/{h}_1_row.jpg',quality=90)
    e={**os.environ,'KEEP':'1'}
    subprocess.run(['python3','h.py',f'rv/{h}_2_close.jpg',h,'-c',close,'-s','2.4',rigs[0]+':own']+[rigs[0]+':'+w for w,_ in W],check=True,env=e)
    if len(rigs)>1: 
        R=[]
        for r in rigs[1:]:
            subprocess.run(['python3','h.py','rv/a.jpg',h,'-c',full,'-s','0.8',r+':own']+[r+':'+w for w,_ in W],check=True,env=e);R.append(Image.open('rv/a.jpg').convert('RGB'))
        o=Image.new('RGB',(R[0].width,sum(r.height for r in R)));y=0
        for r in R:o.paste(r,(0,y));y+=r.height
        o.save(f'rv/{h}_3_paths.jpg',quality=88);print(h,o.size)
