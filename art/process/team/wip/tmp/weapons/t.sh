cd /home/claude/ostium; exec 7>/home/claude/team/slots/godot; flock 7
cp assets/art/held/* /home/claude/play/assets/art/held/; cp data/held_weapons.json /home/claude/play/data/; cp data/motions/hero_{bulwark,pursuivant}.json /home/claude/play/data/motions/; cp tests/held_weapon*.gd tests/motion_audit.gd /home/claude/play/tests/; cp scripts/{bone_rig,ui_unit,held_weapon,main,fight_load,motion_player,vfx}.gd /home/claude/play/scripts/
cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
/home/claude/team/r --godot $G --headless --path . --import >/dev/null 2>&1; exec 7>&-
for t in "$@"; do echo "== $t"; timeout 420 /home/claude/team/r --godot $G --headless --path . --script res://tests/$t.gd 2>&1 | grep -E "^ok|FAIL|ERROR|OK|passed|failed" | cut -c1-600 | tail -14; done
