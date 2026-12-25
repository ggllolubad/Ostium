cd /home/claude/team/tmp/weapons; export SHOT_SIZE=1920x1200; O=/home/claude/team/tmp/weapons
for w in w_gatebreaker w_templar_hammer w_rusted_mace; do ./g.sh $O/fight fight $w - ossuary silence_tundra foundry_floor; done
./g.sh $O/poses poses bulwark__ironwarden,bulwark__last_bastion,bulwark__thornguard w_gatebreaker,w_templar_hammer
./g.sh $O/film film bulwark w_gatebreaker overhead
echo ALL
