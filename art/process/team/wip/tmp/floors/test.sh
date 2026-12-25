#!/bin/bash
# sync + import, then the test headless
exec 7>/home/claude/team/slots/godot; flock 7
cd /home/claude/ostium; for f in scripts/main.gd scripts/ui_unit.gd scripts/spoils_view.gd scripts/spoils_thing.gd scripts/spoils_hall.gd tests/spoils_test.gd tests/spoils_shot.gd; do cmp -s $f /home/claude/play/$f || cp $f /home/claude/play/$f; done
for k in assets/art/spoils; do cp -ru $k/. /home/claude/play/$k/; done
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; cd /home/claude/play
/home/claude/team/r --godot $G --headless --path . --import 2>&1 | grep -iE "error" | head -5
exec 7>&-
timeout 900 /home/claude/team/r --godot $G --headless --path . --script res://tests/spoils_test.gd > /home/claude/team/tmp/floors/test.log 2>&1; grep -v "^ok" /home/claude/team/tmp/floors/test.log | head -20; echo done
