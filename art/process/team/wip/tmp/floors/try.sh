#!/bin/bash
# try.sh <name> '<shots>' [things]: my unshipped change of the view, tested and shot on GitHub
cd /home/claude/ostium; git fetch -q origin sharp-4k; F="scripts/main.gd scripts/spoils_hall.gd scripts/spoils_view.gd scripts/spoils_thing.gd tests/spoils_test.gd tests/spoils_shot.gd"
P=/home/claude/team/tmp/floors/v.patch; T=$(mktemp -d); for f in $F; do mkdir -p $T/a/$(dirname $f) $T/b/$(dirname $f); git show FETCH_HEAD:$f > $T/a/$f 2>/dev/null || rm -f $T/a/$f; cp $f $T/b/$f; done; (cd $T; diff -ruN a b) | grep -v "^diff " > $P
B=$(xz -9 -c $P | base64 -w0); [ -n "$3" ] && D="JOBS=4 python3 tools/art/spoils_things.py $3 && "
/home/claude/team/render "cmd $1 echo $B | base64 -d | xz -d | patch -p1 && ${D}SHOT_FEW=1 bash art/process/render/look.sh script tests/spoils_shot.gd --all-floors $2 > /tmp/s.log 2>&1; mkdir -p /tmp/shots/script; G=\$(ls ~/godot/Godot*64); timeout 900 \$G --headless --path . --script res://tests/spoils_test.gd > /tmp/t.log 2>&1 || true; (tail -80 /tmp/t.log; echo ------; grep -v "^ok" /tmp/s.log | tail -40) > /tmp/shots/script/$1.txt" "${@:4}" | tail -2 | cut -c1-160
