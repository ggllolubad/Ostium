import hashlib,sys,os
R='/home/claude/ostium/'
I="w_hedge_bill w_long_bill w_gate_hook w_worm_eaten_arbalest w_horn_bow w_witch_finders_bow w_tin_ewer w_chrism_jar w_empty_monstrance rl_boarding_grapnel rl_eel_spear rl_windlass_crank rl_splintered_pavise".split()
n=0
for i in I:
    old='w_gatebreaker' if i[0]=='w' else 'rl_alms_dish'
    for d,a,b in (('assets/art/icons/',i+'.png',old+'.png'),('assets/art/spoils/things/',i+'.webp',old+'.webp'),('assets/art/spoils/things/',i+'_s.webp',old+'_s.webp'),('assets/art/camp/set/','far_'+i+'.webp','far_'+old+'.webp'),('assets/art/camp/set/','far_'+i+'_s.webp','far_'+old+'_s.webp')):
        h=lambda f: hashlib.md5(('res://'+d+f).encode()).hexdigest()
        t=open(R+d+b+'.import').read(); assert h(b) in t,(d,b)
        t=t.replace(h(b),h(a)).replace(b,a); t='\n'.join(l for l in t.split('\n') if not l.startswith('uid='))
        f=R+d+a+'.import'; open(f,'w').write(t); os.system(f'cp {f} /home/claude/team/tmp/items/play/{d}'); n+=1
print(n)
