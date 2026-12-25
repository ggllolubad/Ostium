cd /home/claude/team/tmp/weapons; export SHOT_SIZE=1920x1200; O=/home/claude/team/tmp/weapons; rm -f blow/*
FRAMES=70 /home/claude/team/look tests/held_weapon_shot.gd $O/blow blow w_gatebreaker - foundry_floor:75 overhead | grep rror
echo ALL3
