#!/bin/bash
# Every joint of a figure in the motions another branch is making (the animation chat's motion-revamp), before they come into the game.
#   OUT=<dir> bash art/process/solid/newset.sh <figure> ...      writes OUT/new/ang_<key>.json and OUT/new/game_<figure>/<zone>.jpg
#   ROOT=<dir>   take the rig's file and layers from there (a FINE bake of gamezones.py: OUT/fine), not from the repository
# BRANCH=<name> for another branch. Its scripts and data are fetched into ~/newset once a day (REFRESH=1: now). No file of the repository is touched.
set -e -o pipefail
R=$(cd "$(dirname "$0")/../../.." && pwd); B=${BRANCH:-motion-revamp}; N=~/newset; G=${GODOT:-~/godot/Godot_v4.3-stable_linux.x86_64}; export OUT=$(mkdir -p ${OUT:?set OUT}/new; cd $OUT && pwd); mkdir -p $N; exec 8>$N/lock; flock 8
if [ -n "$REFRESH" ] || [ -z "$(find $N/$B.stamp -mmin -1440 2>/dev/null)" ]; then
  [ -d $N/git ] || git clone -q --filter=blob:none --no-checkout --single-branch --branch $B "$(git -C $R remote get-url origin)" $N/git
  git -C $N/git fetch -q origin $B; rm -rf $N/game; mkdir -p $N/game; git -C $N/git archive FETCH_HEAD project.godot scripts data shaders | tar x -C $N/game; mkdir -p $N/game/tests; touch $N/$B.stamp; first=1
fi
cp $R/tests/pose_dump.gd $N/game/tests/; keys=""
for f in "$@"; do read m key pick < <(python3 $R/art/process/solid/figs.py $f); cp ${ROOT:-$R}/data/rigs_li/$key.json $N/game/data/rigs_li/; keys="$keys $key"; done
cd $N/game; [ -z "$first" ] || timeout 300 $G --headless --path . --import > $N/import.log 2>&1 || true
rm -f $(for k in $keys; do echo $OUT/new/ang_$k.json; done); $G --headless --path . --script res://tests/pose_dump.gd -- $OUT/new $keys 2>&1 | grep "^saved" || true
for k in $keys; do [ -s $OUT/new/ang_$k.json ] || { echo "NO POSES for $k: see $N/import.log"; exit 1; }; done
cd $R/art/party/solid; for f in "$@"; do OUT=$OUT/new python3 gamezones.py $f | tail -1; done
