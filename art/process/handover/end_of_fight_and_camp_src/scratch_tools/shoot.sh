# shoot.sh <case...>: copies my scripts, shoots; no import
cd /home/claude/ostium; for f in scripts/spoils_*.gd scripts/card_lie.gd shaders/card_lie*.gdshader tests/spoils_*.gd; do mkdir -p /home/claude/play/$(dirname $f); cmp -s $f /home/claude/play/$f || cp -p $f /home/claude/play/$f; done
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; cd /home/claude/play
timeout ${T:-560} /home/claude/team/r --godot xvfb-run -a -s "-screen 0 2560x1600x24" $G --path . --rendering-driver ${DRV:-opengl3} --script res://tests/${S:-spoils_shot.gd} -- /home/claude/team/shots/spoils "$@" 2>&1 | grep -vE "^$|ALSA|WARNING|ERR_CANT_OPEN|Godot Engine|OpenGL API" | head -${N:-40}
