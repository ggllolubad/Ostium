#!/bin/bash
# my pictures into my copy, import
cd /home/claude/ostium; P=/home/claude/team/tmp/items/play
python3 - > /tmp/items_files.txt <<'P'
import glob,os
I="w_hedge_bill w_long_bill w_gate_hook w_worm_eaten_arbalest w_horn_bow w_witch_finders_bow w_tin_ewer w_chrism_jar w_empty_monstrance rl_boarding_grapnel rl_eel_spear rl_windlass_crank rl_splintered_pavise".split()
L=[]
for i in I:
    L+=[f'assets/art/icons/{i}.png',f'assets/art/spoils/things/{i}.webp',f'assets/art/spoils/things/{i}_s.webp',f'assets/art/camp/set/far_{i}.webp',f'assets/art/camp/set/far_{i}_s.webp']
L+=['assets/art/spoils/things/things.json','assets/art/camp/set/set.json']
for t,ps in dict(smithy='rack_f rack_n gear_f gear_n anvil room_rack room_gear mid_rack mid_gear',almonry='good room_good mid_good arm room_arm mid_arm',guesthouse='gear room_gear mid_gear',sacristy='relic room_relic mid_relic').items():
    for p in ps.split(): L+=[f'assets/art/hub/tables/{t}/items/{p}{e}' for e in ('.json','.webp','_s.webp')]
for p in 'find room_find mid_find'.split(): L+=[f'assets/art/merchant/items/{p}{e}' for e in ('.json','.webp','_s.webp')]
print('\n'.join(L))
P
while read f; do [ -e $f ] || echo missing $f; mkdir -p $P/$(dirname $f); cp $f $P/$f; done < /tmp/items_files.txt
