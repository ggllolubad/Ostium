#!/bin/bash
# A fresh machine made ready for animation work (up to an hour, nearly all of it the first import: let it finish, stopped it begins again). Run it from the clone, on branch motion-revamp.
set -e
cd "$(git rev-parse --show-toplevel)"
[ "$(git branch --show-current)" = motion-revamp ] || { echo "git fetch origin motion-revamp && git checkout motion-revamp"; exit 1; }
git config user.name Claude; git config user.email noreply@anthropic.com
pip install -q --break-system-packages "numpy>=2" "opencv-python-headless>=4.10" pillow scipy numba
if ! command -v godot >/dev/null; then
  d=$(mktemp -d); curl -sSL -o $d/g.zip https://github.com/godotengine/godot/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip; unzip -oq $d/g.zip -d $d
  install -m 755 $d/Godot_v4.3-stable_linux.x86_64 /usr/local/bin/godot; rm -rf $d
fi
which xvfb-run ffmpeg >/dev/null || echo "missing: xvfb-run or ffmpeg (apt)"
[ -d .godot/imported ] || godot --headless --path . --import > /tmp/import.log 2>&1 || true
godot --headless --path . --script res://tests/anim_check.gd -- siren clock_sentry 2>&1 | grep -E "figures|PASS|FAIL|SCRIPT"
echo "ready. Importing rewrites many *.import files: never commit those (git add by name; new ones under assets/fx are wanted)."
