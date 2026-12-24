#!/bin/bash
# film.sh stills <script.gd> <name> <WxH[:driver]>...   a test script's stills in each window shape (driver opengl3 or vulkan)
# film.sh film   <script.gd> <name> <WxH[:driver]>      the same script filmed at 60 frames a second, with sound
# The script gets "<outdir> stills|film <WxH>" (tests/table_film.gd is one). On a GitHub machine; comes home as art/process/shots/film/<name>/...
set -e
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
sudo apt-get update -qq || true
sudo apt-get install -y -qq xvfb ffmpeg libgl1-mesa-dri libglx-mesa0 mesa-vulkan-drivers > /tmp/apt.log 2>&1 || tail -5 /tmp/apt.log
$G --headless --path . --import > /tmp/import.log 2>&1 || true
k=$1; s=$2; n=$3; shift 3; O=/tmp/shots/film/$n; mkdir -p $O
for z in "$@"; do
  sz=${z%%:*}; drv=opengl3; [ "$z" != "$sz" ] && drv=${z#*:}
  X=(); [ $k = film ] && X=(--write-movie /tmp/$n.avi --fixed-fps 60)
  xvfb-run -a -s "-screen 0 ${sz}x24" $G --path . "${X[@]}" --rendering-driver $drv --script res://$s -- $O/$sz-$drv $k $sz > $O/$sz-$drv-$k.log 2>&1 || true
  grep -v -i "alsa\|conf.c\|pcm" $O/$sz-$drv-$k.log | tail -15
  for f in $O/$sz-$drv/*.png; do [ -f "$f" ] && ffmpeg -loglevel error -y -i "$f" -q:v 2 "${f%.png}.jpg" && rm "$f"; done
  [ $k = film ] && ffmpeg -loglevel error -y -i /tmp/$n.avi -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart $O/$n.mp4
done
ls -laR $O
