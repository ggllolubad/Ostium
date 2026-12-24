#!/bin/bash
# coop.sh [name] [times]: tests/coop_test.gd as it must be run, a host and its guest together, on a GitHub machine; both logs come home as art/process/shots/coop/<name>/
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
O=/tmp/shots/coop/${1:-coop}; mkdir -p $O
$G --headless --path . --import > /tmp/import.log 2>&1
for k in $(seq 1 ${2:-1}); do S=$([ $k = 1 ] || echo _$k)
timeout 1500 $G --headless --path . --script res://tests/coop_test.gd -- host > $O/host$S.log 2>&1 &
sleep 4; timeout 1500 $G --headless --path . --script res://tests/coop_test.gd -- client > $O/client$S.log 2>&1; wait; done
grep -h "FAIL" $O/*.log
