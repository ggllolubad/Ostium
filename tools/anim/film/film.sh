#!/bin/bash
# Films of the animations, one job at a time (two at once run a small machine out of memory). From the repository root; OUT=<folder> says where they go.
#   film.sh close    <name> <cols> <how far, px> <rig=clip,clip,...> ...     large, on grey: hands, feet, faces, cloth. "idle*6" waits six seconds, "shift*-200" steps back
#   film.sh fight    <name> <foes csv> "<rounds>" <party csv> [room] [seconds of waiting first]     a real fight; rounds.txt is one that shows every kind of cast
#   film.sh elements <name> <six|conj|name,name> [room] [godot args, e.g. "--rendering-driver vulkan"]
#   film.sh walk     <name> <rig,rig,...> <how far>
#   film.sh room     <name> <seconds a room> <room,room,...> [foes csv] [godot args]      the rooms' own movement: water, fire, cloth. FPS=15: half the pictures for the same seconds (the log counts pictures), for many rooms at once
#   film.sh abbey    <name> <seconds each> <smithy,infirmarium,yard:165,...>      the Abbey's people, in their rooms and the yard (tests/abbey_film.gd)
#   film.sh foes     <name> <foe,foe+mate,...> [room] [part of a move's name]     every move of each foe in turn; then tools/anim/film/moves.py for the sheets
#   film.sh heroes   <name> <rank 1,2,3,4> <all | hero=clip+clip,...> [room] [seconds of waiting first] [foes csv]      every motion of each hero in a fight, a card for each; a path is "billman__breaker"; moves.py cuts it
#   film.sh effects  <name> "<step;step>" <party csv> [foes csv] [room] [godot args]      EYE=380,230: twice as large from there; spells, wards, powers and hits as a fight plays them (tests/effects_film.gd); moves.py for the sheets
#   film.sh check    <script.gd>            does it parse
# Then look:  python3 tools/anim/film/grid.py film.mp4 out.png <cols> x0 y0 x1 y1 <scale> <frame> <frame> ...      (frames 2 apart at every blow)
set -u
OUT=${OUT:-/tmp/ostium_films}; mkdir -p "$OUT"; what=$1; shift
G=${GODOT:-godot}; [ -n "${SMALL:-}" ] && G="$G --resolution 960x600";      # SMALL=1 PLAIN=1 OSTIUM_FLAT=1: a first look, in a fraction of the time
 X='xvfb-run -a -s "-screen 0 1600x1000x24"'
say() { grep -E "SCRIPT|gd:[0-9]" "$1" | sort | uniq -c | head -8; }
pack() { ffmpeg -loglevel error -y -i "$1.avi" -c:v libx264 -crf 18 -pix_fmt yuv420p -an "$1.mp4" && rm -f "$1.avi"; }
jpgs() { ffmpeg -loglevel error -y -framerate 30 -i "$1/%04d.jpg" -c:v libx264 -crf 18 -pix_fmt yuv420p "$2.mp4"; ls "$1" | wc -l; rm -rf "$1"; }
case $what in
  close) n=$1; shift; D=$(mktemp -d); OUT_=$OUT; eval "OUT=$D timeout 3000 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/close_film.gd -- \"\$@\"" > "$OUT_/$n.log" 2>&1; say "$OUT_/$n.log"; jpgs "$D" "$OUT_/$n";;
  walk) n=$1; D=$(mktemp -d); eval "OUT=$D timeout 600 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/walk_film.gd -- $2 $3" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; jpgs "$D" "$OUT/$n";;
  fight) n=$1; eval "PARTY=$4 timeout 6000 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/revamp_film.gd -- ${6:-0.2} '$3' $2 ${5:-nave}" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n";;
  foes) n=$1; eval "timeout 9000 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/foes_film.gd -- $2 ${3:-nave} '${4:-}'" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep -c "^move" "$OUT/$n.log";;
  heroes) n=$1; eval "PARTY=$2 timeout 9000 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/heroes_film.gd -- $3 ${4:-nave} ${5:-1} ${6:-barnacle_knight,thrall}" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep -E "^no card" "$OUT/$n.log"; grep -c "^move" "$OUT/$n.log";;
  elements) n=$1; eval "timeout 6000 $X $G --path . ${4:---rendering-driver opengl3} --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/elements_film.gd -- $2 ${3:-nave}" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep -E "^[a-z+]+ [0-9]+$" "$OUT/$n.log" | tr '\n' ' ';;
  effects) n=$1; eval "timeout 6000 $X $G --path . ${6:---rendering-driver opengl3} --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/effects_film.gd -- '$2' $3 '${4:-}' ${5:-nave}" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep -cE "^move" "$OUT/$n.log"; grep -E "^(fizz|no card)" "$OUT/$n.log";;
  room) n=$1; eval "timeout 7000 $X $G --path . ${5:---rendering-driver opengl3} --fixed-fps ${FPS:-30} --write-movie $OUT/$n.avi --script res://tests/room_film.gd -- $2 $3 '${4:-}'" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep "^room" "$OUT/$n.log" | tr '\n' ' ';;
  abbey) n=$1; eval "timeout 6000 $X $G --path . --rendering-driver opengl3 --fixed-fps 30 --write-movie $OUT/$n.avi --script res://tests/abbey_film.gd -- $2 $3" > "$OUT/$n.log" 2>&1; say "$OUT/$n.log"; pack "$OUT/$n"; grep -E "^[a-z:0-9]+ [0-9]+$" "$OUT/$n.log" | tr '\n' ' ';;
  check) timeout 90 $G --headless --path . --check-only --script "res://$1" 2>&1 | grep -E "Parse|SCRIPT ERROR|error" | head;;
esac
