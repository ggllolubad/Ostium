cd /home/claude/team/tmp/weapons; export SHOT_SIZE=1920x1200; O=/home/claude/team/tmp/weapons
/home/claude/team/look tests/held_weapon_shot.gd $O/poses poses bulwark w_rusted_mace,w_templar_hammer,w_gatebreaker | grep -E "^bulwark |rror"
./g.sh $O/blow blow w_gatebreaker - foundry_floor:75 overhead
for w in w_gatebreaker w_templar_hammer w_rusted_mace; do ./g.sh $O/fight fight $w - ossuary:49 silence_tundra:181 foundry_floor:75; done
./g.sh $O/poses poses bulwark__ironwarden,bulwark__last_bastion,bulwark__thornguard w_gatebreaker,w_templar_hammer
./g.sh $O/fight fight w_templar_hammer thornguard ossuary:49
./g.sh $O/fight fight own - ossuary:49
echo ALL
