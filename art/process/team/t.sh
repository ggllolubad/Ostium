python3 /home/claude/ostium/art/process/team/sync_play.py >/dev/null; cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
[ -n "$IMP" ] && timeout 500 $G --headless --path . --import >/dev/null 2>&1
for t in "$@"; do timeout -k 5 240 $G --headless --path . --script res://tests/$t.gd > /tmp/t_$t.txt 2>&1; echo "$t exit $? fails $(grep -c 'FAIL' /tmp/t_$t.txt) errs $(grep -c 'SCRIPT ERROR' /tmp/t_$t.txt) : $(grep -E 'PASS|passed|failed|all ok' /tmp/t_$t.txt | tail -1)"; grep -E "FAIL|SCRIPT ERROR" -A2 /tmp/t_$t.txt | head -8; done
