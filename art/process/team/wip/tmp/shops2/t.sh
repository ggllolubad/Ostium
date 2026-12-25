O=/home/claude/team/tmp/shops2; bash $O/sync.sh
cd /home/claude/play; for s in guesthouse chapter; do timeout 600 /home/claude/team/r --godot /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --headless --path . --script res://tests/table_shops_test.gd -- $s > $O/t_$s.log 2>&1; done; echo done >> $O/t_done
