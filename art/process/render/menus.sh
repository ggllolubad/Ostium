#!/bin/bash
# menus.sh <opengl3|vulkan> <WxH>: the menus that are places (handover/immersive_menus.md), as the game shows them on that renderer; comes home as art/process/shots/menus/<driver>-<size>/
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
sudo apt-get update -qq || true
sudo apt-get install -y -qq xvfb ffmpeg libgl1-mesa-dri libglx-mesa0 mesa-vulkan-drivers > /tmp/apt.log 2>&1 || tail -5 /tmp/apt.log
$G --headless --path . --import > /tmp/import.log 2>&1 || true
export SIZE=$2; O=/tmp/shots/menus/$1-$2; mkdir -p $O
run() { t=$1; shift; timeout 900 xvfb-run -a -s "-screen 0 ${SIZE}x24" $G --path . --rendering-driver $D $FPS --script res://tests/$t.gd -- $O "$@" > $O/$t.log 2>&1 || true; grep -E "ERROR|FAIL|saved|PASS|clip" $O/$t.log | grep -v "leaked\|still in use\|RID" | tail -25; }
D=$1; run setting_out_shot prepare press_big packs; run pages_shot path talent hone_floor swap; FPS="--fixed-fps 60" run endless_shot; FPS="--fixed-fps 60" run end_shot home_loss fell cards_open; FPS="--fixed-fps 24" run great_door_shot 24
for f in $O/*.png; do [ -f "$f" ] && ffmpeg -loglevel error -y -i "$f" -q:v 2 "${f%.png}.jpg" && rm "$f"; done
ls -la $O
