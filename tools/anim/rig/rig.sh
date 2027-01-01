#!/bin/bash
# A room's water, sea, fall or glow by itself, without the game: a frame in under a second, and it runs while the first import is still going. From the repository root:
#   bash tools/anim/rig/rig.sh sea  <coast room> <from, s> <step, s> <frames> [json of settings to try, as in tools/art/room_seas.json]
#   bash tools/anim/rig/rig.sh room <room>       <from, s> <step, s> <frames>
#   bash tools/anim/rig/rig.sh smoke <room>      <from, s> <step, s> <frames>      its smoke
#   bash tools/anim/rig/rig.sh fx   <plan.json> <background.png> <frames>      an effect's shader over a picture of a fight (fx.gd.txt says how the plan is written; pictures in it by full path)
# Pictures: $OUT/<room>/000.jpg ... (OUT: /tmp/ostium_rig). Look from second 20 on as well: some faults only show when a room has been open a while. It shows the whole painting; a fight shows x 280 to 1200 of it.
set -eu
REPO=$(git rev-parse --show-toplevel); RIG=${OUT:-/tmp/ostium_rig}; kind=$1; room=$2; [ "$kind" = fx ] && room=fx; mkdir -p "$RIG/$room"; rm -f "$RIG/$room"/*.jpg; ln -sfn "$REPO/shaders" "$RIG/shaders"
printf 'config_version=5\n[application]\nconfig/name="rig"\n[display]\nwindow/size/viewport_width=1600\nwindow/size/viewport_height=1000\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n' > "$RIG/project.godot"
if [ "$kind" = fx ]; then
  cp "$REPO/tools/anim/rig/fx.gd.txt" "$RIG/fx.gd"; D="$RIG/fx"; mkdir -p "$D"; rm -f "$D"/*.jpg
  xvfb-run -a -s "-screen 0 1600x1000x24" ${GODOT:-godot} --path "$RIG" --rendering-driver opengl3 --script res://fx.gd -- "$(realpath "$2")" "$4" "$(realpath "$3")" "$D" 2>&1 | grep -E "SHADER|SCRIPT|^:[0-9]+|rror|made" | head; exit 0
fi
cp "$REPO/scripts/room_foam.gd" "$REPO/scripts/room_mist.gd" "$RIG/"
for s in sea room smoke; do sed "s#@REPO@#$REPO#g; s#@RIG@#$RIG#g" "$REPO/tools/anim/rig/$s.gd.txt" > "$RIG/$s.gd"; done
python3 - "$REPO" "$RIG" "$room" <<'P'
import sys; from PIL import Image
a, r, m = sys.argv[1:]; im = Image.new("RGB", (1480, 624)); p = f"{a}/assets/art/rooms/{m}_"; im.paste(Image.open(p + "low.webp").convert("RGB").resize((1480, 156)), (0, 468)); im.paste(Image.open(p + "far.webp").convert("RGB").resize((1480, 480)), (0, 0)); im.save(f"{r}/{m}.png")
P
xvfb-run -a -s "-screen 0 1600x1000x24" ${GODOT:-godot} --path "$RIG" --rendering-driver opengl3 --script res://$kind.gd -- "$room" "$3" "$4" "$5" "$RIG/$room" "${6:-}" 2>&1 | grep -E "SHADER|SCRIPT|^:[0-9]+|error\(" | head || true
ls "$RIG/$room" | wc -l
