#!/bin/bash
# Pictures out of the running game, from a small test copy (~/play: figures of the heroes and a few foes, no card pictures: blank cards and missing foes there are normal).
#   look.sh fight <out dir> <party: hero[:path],hero[:path],hero[:path]> <encounter number> [driver]     one fight, 1920x1200 (<out>/<party>_<n>.png)
#   look.sh rooms <out dir> <party: hero,hero,hero> <room> ...        the same party in real fights in those rooms (base looks only)
#   look.sh walk  <out dir> <room> <x> ...     the first hero of PARTY alone at several places of a room (stage x 100..1500)
#   look.sh motions <out dir> <rig key> ...    every motion of a hero's set, one sheet a figure
#   look.sh loose <out dir> <rig key> ...      what swings on a figure in the game's physics, and how far (printed)
#   look.sh poses <out dir> <rig key> ...      where every bone is in every motion (ang_<key>.json), for zones.py and pose.py; once a figure, and again when motions change
# One at a time: a lock keeps two callers apart. First use: `look.sh setup` (engine and first import, some ten minutes).
R=$(cd "$(dirname "$0")/../../.." && pwd); export PLAY=${PLAY:-~/play}; G=${GODOT:-~/godot/Godot_v4.3-stable_linux.x86_64}; exec 9>/tmp/look.lock; flock 9; cd $R
if [ ! -x $G ]; then mkdir -p "$(dirname $G)"; (cd "$(dirname $G)"; curl -sL -o g.zip https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip; unzip -qo g.zip); fi
bash art/process/solid/play_copy.sh >/dev/null; cd $PLAY; $G --headless --path . --import > /tmp/look_import.log 2>&1
# new pictures get their import settings here; the repository keeps them
for f in $(cd assets/art/rigs_li; ls */*_n.webp.import */*_v.webp.import 2>/dev/null | sed "p;s/_[nv].webp/.webp/" | sort -u); do [ -f $R/assets/art/rigs_li/${f%.import} ] && ! grep -qs '^uid=' $R/assets/art/rigs_li/$f && cp assets/art/rigs_li/$f $R/assets/art/rigs_li/$f; done
[ "$1" = setup ] && exit
k=$1; o=$(mkdir -p $2; cd $2 && pwd); shift 2; export SHOT_SIZE=1920x1200
run() { timeout 400 xvfb-run -a -s "-screen 0 1920x1200x24" $G --path . --resolution 1920x1200 --rendering-driver ${D:-opengl3} --script res://tests/$1 -- "${@:2}" 2>&1 | grep -i "script err\|shader err\|saved\|NO MOTION" | grep -v gfx_simple | head -12; }
case $k in
fight) D=${3:-opengl3} run path_fight_shot.gd $o/$(echo $1 | tr ':,' '-_')_$2.png $1 $2;;
rooms) p=$1; shift; PARTY=$p run rooms_shot.gd $o "$@";;
walk) ALONE=1 r=$1; shift; ALONE=1 run solid_shot.gd $o $r 0 "$@";;
motions) SIDE=hero run foe_strip.gd $o "$@";;
poses) run pose_dump.gd $o "$@";;
loose) for k in "$@"; do run loose_check.gd $k | sed 's/^saved //'; done;;
esac
