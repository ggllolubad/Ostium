O=/home/claude/team/tmp/shops2; rm -f $O/t3_done
cd /home/claude/ostium; cp tests/table_shops_test.gd /home/claude/play/tests/; cp scripts/table_*.gd /home/claude/play/scripts/
for s in $(ls assets/art/hub/tables); do cp -r assets/art/hub/tables/$s /home/claude/play/assets/art/hub/tables/; done
/home/claude/team/look tests/none.gd $O/none > $O/imp.log 2>&1
cd /home/claude/play; timeout 900 /home/claude/team/r --godot /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --headless --path . --script res://tests/table_shops_test.gd > $O/t_all.log 2>&1; touch $O/t3_done
