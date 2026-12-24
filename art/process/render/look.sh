#!/bin/bash
# look.sh strips <foe>... | rooms <room[:encounter]>... | events <id>... | script <tests/x.gd> [args]: pictures out of the running game (OpenGL, software), on a GitHub machine.
#         gate <name> [list of files to take away first]: the whole release gate (tools/run_tests.sh) on a clean import; its log comes home.
# They come home as art/process/shots/<kind>/..., which git ignores.
set -e
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
sudo apt-get install -y -qq xvfb libgl1-mesa-dri libglx-mesa0 mesa-vulkan-drivers > /tmp/apt.log 2>&1 || tail -5 /tmp/apt.log
if [ "$1" = gate ] && [ -n "$3" ]; then while read -r f; do rm -f "$f" "$f.import"; done < "$3"; find assets data -type d -empty -delete; fi   # try the game without them
$G --headless --path . --import > /tmp/import.log 2>&1 || true
k=$1; shift; O=/tmp/shots/$k; mkdir -p $O
run() { SHOT_SIZE=${SHOT_SIZE:-1920x1200} xvfb-run -a -s "-screen 0 ${SHOT_SIZE:-1920x1200}x24" $G --path . --rendering-driver ${DRV:-opengl3} --script res://$1 -- "${@:2}" 2>&1 | grep -v -i "alsa\|conf.c\|pcm" | tail -60; }
case $k in
strips) run tests/foe_strip.gd $O "$@";;
rooms) for r in "$@"; do run tests/rooms_shot.gd $O $r; done; python3 -c "
import glob,os
from PIL import Image
for f in glob.glob('$O/*.png'): Image.open(f).convert('RGB').save(f[:-3]+'jpg',quality=90);os.remove(f)";;
events) for e in "$@"; do NOLESSONS=1 EVENT=$e SCR=event run tests/shot.gd scr $O/$e.png; done; python3 -c "
import glob,os
from PIL import Image
for f in glob.glob('$O/*.png'): Image.open(f).convert('RGB').save(f[:-3]+'jpg',quality=90);os.remove(f)";;
gate) grep -iE "error" /tmp/import.log | grep -v "main scene" | head -20 > $O/$1.log || true; GODOT=$G bash tools/run_tests.sh >> $O/$1.log 2>&1 && echo "GATE PASSED" >> $O/$1.log || echo "GATE FAILED" >> $O/$1.log
  for t in $(grep -oE "::error::[a-z0-9_]+ failed" $O/$1.log | sed 's/::error:://; s/ failed//'); do tail -60 /tmp/$t.log > $O/$1.$t.log; done; tail -20 $O/$1.log;;
script) s=$1; shift; run $s $O "$@";;
esac
ls $O
