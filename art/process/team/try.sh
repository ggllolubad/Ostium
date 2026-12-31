# try.sh <test> <args>: sync, class cache, run on OpenGL
python3 /home/claude/ostium/art/process/team/sync_play.py; cd /home/claude/play; G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64
timeout 500 $G --headless --path . --import 2>&1 | grep -E "SCRIPT ERROR|Parse|res://(scripts|tests)" | head -12
T=$1; shift; W=${SIZE:-1600x1000}
timeout 560 xvfb-run -a -s "-screen 0 ${W}x24" $G --path . --rendering-driver opengl3 $FPS --script res://tests/$T.gd -- "$@" 2>&1 | grep -E "ERROR|saved|won|clip|at: .*\.gd|Parse|no button" | grep -v "status < 0\|RID alloc\|leaked\|never freed\|still in use" | head -${LINES_:-40}
