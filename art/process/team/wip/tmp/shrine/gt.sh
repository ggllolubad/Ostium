#!/bin/bash
# copies my files into the test copy and imports; then "$@" is run in it
exec 7>/home/claude/team/slots/godot; flock 7
cd /home/claude/ostium; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
rm -rf /home/claude/play/assets/art/hub/rooms/church_table; cp -r assets/art/hub/rooms/church_table /home/claude/play/assets/art/hub/rooms/; cp -r assets/art/hub/rooms/church/. /home/claude/play/assets/art/hub/rooms/church/
for f in scripts/trophies.gd scripts/shrine.gd scripts/shrine_view.gd scripts/run_ui.gd scripts/abbey.gd shaders/shrine.gdshader shaders/shrine_light.gdshader shaders/shrine_move.gdshader tests/shrine_test.gd tests/shrine_coop_test.gd tests/shrine_shot.gd tools/run_tests.sh; do [ -e $f ] && ! cmp -s $f /home/claude/play/$f && cp $f /home/claude/play/$f; done
mkdir -p /home/claude/play/assets/art/hub/tables/church; cp -ru assets/art/hub/tables/church/. /home/claude/play/assets/art/hub/tables/church/; [ -n "$ROOM" ] && cp -ru assets/art/hub/rooms/church/. /home/claude/play/assets/art/hub/rooms/church/
cd /home/claude/play; [ -n "$NOIMP" ] || /home/claude/team/r --godot $G --headless --path . --import 2>&1 | grep -E "SCRIPT ERROR|Parse Error|shrine|troph" | head -20
exec 7>&-; "$@"
