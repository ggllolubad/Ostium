#!/bin/bash
# One command from model to everything a maker and a grader look at.
#   OUT=<dir> bash art/process/solid/make.sh rough <figure> ...    small build, joints in every motion, black shapes. No files of the game are touched. Do this BEFORE any detail.
#   OUT=<dir> bash art/process/solid/make.sh full  <figure> ...    full size, export into the game's files, every check, every sheet
#   OUT=<dir> bash art/process/solid/make.sh fights <figure> ...   each figure in a fight in four rooms: green nave, pale nave, forge, ice-blue mound
# Figures by the names in their module's RIGS: base last_bastion thornguard ironwarden duelist bladedancer bloodletter executioner ...
set -e -o pipefail   # an export killed for memory must stop the run: hidden behind "| tail" it left old and new layers mixed in the game (2026-12-31)
H=$(cd "$(dirname "$0")/../../.." && pwd); K=$H/art/party/solid; L=$H/art/process/solid; export OUT=$(mkdir -p ${OUT:?set OUT to a scratch folder}; cd $OUT && pwd); w=$1; shift; cd $K; [ -f pen.so ] || bash mk.sh
of() { python3 $L/figs.py $1; }   # figure -> module, rig key, hero:path
for f in "$@"; do read m key pick < <(of $f)
  [ -f $OUT/ang_$key.json ] || bash $L/look.sh poses $OUT $key
  case $w in
  rough) python3 $m.py $f 1.2 | tail -1; python3 limbs.py $f; python3 zones.py $f;;
  full)  python3 $m.py $f 2 | tail -1; python3 rig_out.py $f .9 | tail -1; bash $L/look.sh poses $OUT $key; bash $L/look.sh motions $OUT $key; python3 zones.py $f; FINE=${FINE:-2.4} python3 gamezones.py $f; python3 preflight.py $f $OUT/$key.jpg; python3 ends.py $f; python3 limbs.py $f;;
  fights) o=bulwark; [ ${pick%%:*} = bulwark ] && o=duelist; for n in 53 162 76 3; do bash $L/look.sh fight $OUT/fights $pick,$o,hexweaver $n; done;;
  *) echo "rough, full or fights"; exit 1;; esac; done
[ $w = fights ] && python3 $L/sheet.py fights "$@" || python3 $L/sheet.py calling "$@"
echo "look at: $OUT/calling.png (large), black.png (outlines), game_<figure>/*.jpg (every joint in every motion as the GAME draws it: judge here; full only), zones_<figure>/*.jpg (the same from the bare solids, with lines at the joints that the game does not have), pre_<figure>.jpg (every motion), ends_<figure>.png, turn_<figure>.png (turned round, arm bones drawn in), fights.jpg"
