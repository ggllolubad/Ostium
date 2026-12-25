"""1:1 sheet: new ones (left three) beside three old neighbours, on the smithy's leather, at 4K table size"""
import sys; sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import shoot,kit,laid,sheet
from PIL import Image
R=[['w_hedge_bill','w_long_bill','w_gate_hook','w_templar_hammer','w_gatebreaker','w_ash_staff'],['w_worm_eaten_arbalest','w_horn_bow','w_witch_finders_bow','w_prism_rod','w_widowmaker','w_drowned_sceptre'],
['w_tin_ewer','w_chrism_jar','w_empty_monstrance','w_brass_alembic','w_philosophers_still','w_witch_skull'],['rl_boarding_grapnel','rl_eel_spear','rl_windlass_crank','rl_splintered_pavise','rl_butchers_hook','rl_iron_hinge']]
px=2.6; L=[[sheet.cell((i,px))[1] for i in r] for r in R]
s=L[0][0].height; S=Image.new('RGB',(6*s,4*s),(88,68,50))
for y,r in enumerate(L):
    for x,d in enumerate(r): S.paste(d.crop((d.width-s,0,d.width,s)),(x*s,y*s))
S.save('rv/neighbours_1to1.jpg',quality=93); print(S.size)
