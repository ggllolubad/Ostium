#!/bin/bash
# The films a round of the rooms is graded by, one after the other, in the background. From the repository root:
#   setsid nohup bash tools/anim/film/rooms.sh <name> "<room,room,...>" [vk] [wards] [card] [vkw] > /tmp/rooms.log 2>&1 &
# <name>.mp4: six seconds a room (the log says at which frame each begins); <name>_vk.mp4: two seconds of each on Vulkan (lavapipe); <name>_wards.mp4: the six wards given to a friend; <name>_card.mp4: a card played; <name>_vkw.mp4: three wards on Vulkan.
bad=$(${GODOT:-godot} --headless --path . --check-only --script res://scripts/main.gd 2>&1 | grep -A1 "Parse Error" | head -4); [ -n "$bad" ] && { echo "$bad"; echo "DOES NOT PARSE: no film"; exit 1; }      # (a film of a game that does not start runs for half an hour and shows nothing)
F="bash tools/anim/film/film.sh"; n=$1; r=$2; shift 2
[ -n "$r" ] && $F room "$n" 6 "$r" && echo " $n"
for w in "$@"; do case $w in
  wards) $F elements "${n}_wards" wards nave; grep "^ward" "${OUT:-/tmp/ostium_films}/${n}_wards.log" | tr '\n' ' ';;
  card) D=${FILMS:-/tmp/ostium_films}; T=$(mktemp -d); OUT=$T xvfb-run -a -s "-screen 0 1600x1000x24" ${GODOT:-godot} --path . --rendering-driver opengl3 --fixed-fps 30 --script res://tests/card_film.gd > "$D/${n}_card.log" 2>&1; ffmpeg -loglevel error -y -framerate 30 -i "$T/%03d.jpg" -c:v libx264 -crf 16 -pix_fmt yuv420p "$D/${n}_card.mp4"; rm -rf "$T";;
  vk) VK_ICD_FILENAMES=${VK_ICD:-/opt/lavapipe/lvp_icd.json} $F room "${n}_vk" 2 "$r" "" "--rendering-driver vulkan"; grep -i "shader.*error\|error.*shader" "${OUT:-/tmp/ostium_films}/${n}_vk.log" | sort | uniq -c | head;;
  vkw) VK_ICD_FILENAMES=${VK_ICD:-/opt/lavapipe/lvp_icd.json} $F elements "${n}_vkw" ward-fire,ward-lightning,ward-water nave "--rendering-driver vulkan"; grep -i "shader.*error\|error.*shader" "${OUT:-/tmp/ostium_films}/${n}_vkw.log" | sort | uniq -c | head;;
esac; echo " $w done"; done; echo ALL DONE
