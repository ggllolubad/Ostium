#!/bin/bash
# Every other fight room on film, ten to a film, for a grader: half the pictures a second (FPS=15), six seconds a room. About 75 seconds of work a room. From the repository root, in the background:
#   setsid nohup bash tools/anim/film/rooms_all.sh <name> "<room,room>" "<room,room>" ... > /tmp/rooms_all.log 2>&1 &
# <name>_1.mp4, <name>_2.mp4 ... and a line for each: which room begins at which picture.
bad=$(${GODOT:-godot} --headless --path . --check-only --script res://scripts/main.gd 2>&1 | grep -A1 "Parse Error" | head -4); [ -n "$bad" ] && { echo "$bad"; echo "DOES NOT PARSE: no film"; exit 1; }
n=$1; shift; i=0; for r in "$@"; do i=$((i + 1)); echo "${n}_$i: $(FPS=15 bash tools/anim/film/film.sh room "${n}_$i" 6 "$r")"; done; echo ALL DONE
