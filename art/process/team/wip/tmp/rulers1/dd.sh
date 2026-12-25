D=/home/claude/team/tmp/rulers1; for k in "$@"; do /home/claude/team/r python3 $D/d.py $D/$k.jpg rx_$k ${PX:-1.3} ${T:-0,180} 2>&1 | tail -4 | cut -c1-600; done
