#!/bin/bash
# The ring a ward runs round a friend in (shaders/fx_band.gdshader), by itself, in two seconds: one row a course (0 water, 1 venom, 2 void, 3 fire, 4 lightning), one column a moment. From the repository root:
#   bash tools/anim/rig/band.sh <kinds csv> <columns, at most 10> <out.png> <from, 0 to 1> <to, 0 to 1>        e.g. 0,1,2,3,4 10 /tmp/band.png 0.8 0.99
set -eu
REPO=$(git rev-parse --show-toplevel); RIG=${OUT:-/tmp/ostium_rig}; mkdir -p "$RIG"; ln -sfn "$REPO/shaders" "$RIG/shaders"; cp "$REPO/tools/anim/rig/band.gd.txt" "$RIG/band.gd"
printf 'config_version=5\n[application]\nconfig/name="rig"\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n' > "$RIG/project.godot"
k=$(echo "$1" | tr ',' '\n' | wc -l); xvfb-run -a -s "-screen 0 3400x1600x24" ${GODOT:-godot} --path "$RIG" --resolution $((330 * $2))x$((240 * k)) --rendering-driver opengl3 --script res://band.gd -- "$@" 2>&1 | grep -E "SHADER|SCRIPT|^:[0-9]+|error\(" | head || true
