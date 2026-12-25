O=/home/claude/team/tmp/shops2; bash $O/sync.sh; cp /home/claude/ostium/data/tutorial.json /home/claude/play/data/
cd /home/claude/play; for s in flow_test table_view_test feel_test; do timeout 600 /home/claude/team/r --godot /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --headless --path . --script res://tests/$s.gd > $O/$s.log 2>&1; done; touch $O/t2_done
