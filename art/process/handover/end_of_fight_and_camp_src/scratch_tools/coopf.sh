# coop.sh [extra arg]: the two-player test, both sides
cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
timeout 520 $G --headless --path . --script res://tests/coop_floor_test.gd -- host $1 > /tmp/ch.log 2>&1 & H=$!
sleep 2; timeout 520 $G --headless --path . --script res://tests/coop_floor_test.gd -- client $1 > /tmp/cc.log 2>&1; wait $H
grep -hE "FAIL|SCRIPT ERROR" /tmp/ch.log /tmp/cc.log | sort | uniq -c | head; echo "host $(grep -c 'ok  ' /tmp/ch.log) client $(grep -c 'ok  ' /tmp/cc.log)"
