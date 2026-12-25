cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
timeout 400 $G --headless --path . --script res://tests/shrine_coop_test.gd -- host > /tmp/sc_h.log 2>&1 & sleep 6
timeout 400 $G --headless --path . --script res://tests/shrine_coop_test.gd -- client > /tmp/sc_c.log 2>&1; wait; grep -hE "^\[|FAIL|SCRIPT|^ok" /tmp/sc_h.log /tmp/sc_c.log | cut -c1-200
