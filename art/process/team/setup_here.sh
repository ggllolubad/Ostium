#!/bin/bash
# setup_here.sh: makes a fresh chat's workspace ready for the art pass (about 10 minutes, most of it the first Godot import, which goes on in the background).
# Before it: the repo ggllolubad/ostium must be cloned with push access, branch sharp-4k. Every tool knows these places by name:
#   /home/claude/ostium  the shared work tree (this repo)     /home/claude/push  a clean clone that `ship` commits from
#   /home/claude/play    the Godot test copy                  /home/claude/team  tools, notes, sheets, scratch     /home/claude/godot
# usage: bash art/process/team/setup_here.sh        (run it from the clone, wherever that is)
set -e
R=$(git -C "$(dirname "$0")" rev-parse --show-toplevel); H=${OST_HOME:-/home/claude}; mkdir -p $H
[ "$(git -C "$R" branch --show-current)" = sharp-4k ] || { echo "switch the clone to sharp-4k first: git -C $R fetch origin sharp-4k && git -C $R checkout sharp-4k"; exit 1; }
[ "$R" = $H/ostium ] || { [ -e $H/ostium ] || ln -s "$R" $H/ostium; }
cd $H/ostium; U=$(git remote get-url origin); HEAD=$(git rev-parse HEAD)
git config status.renames false; git config diff.renames false
[ -d $H/push/.git ] || { git clone -q --filter=blob:none --single-branch -b sharp-4k "$U" $H/push && git -C $H/push config remote.origin.fetch '+refs/heads/*:refs/remotes/origin/*'; }      # from GitHub, whole history, no old pictures (a minute): cloned from a shallow clone it fetched the old history for half an hour or broke off
git -C $H/push config user.name Claude; git -C $H/push config user.email noreply@anthropic.com; git -C $H/push config diff.renames false; git -C $H/push fetch -q origin sharp-4k art-hand-over
T=$H/team; mkdir -p $T/{slots,sheets,shots,tmp,bank,notes}; cp -rn art/process/team/. $T/ ; rm -rf $T/__pycache__; mkdir -p $T/tmp/motionB && cp -rn art/process/team/motion_mini $T/tmp/motionB/mini; chmod +x $T/{ship,render,look,strip,r,poses} $T/*.py
echo $HEAD > $T/base; echo $HEAD > $T/base0; : > $T/synced; touch $T/shipped; echo 3 > $T/slots/n
[ -s $T/fetched.txt ] || { git -C $H/push rev-list origin/art-hand-over; git ls-remote --heads origin "art-renders/*" | cut -f1; } > $T/fetched.txt     # pictures already brought home by earlier chats: do not fetch them again
pip install -q --break-system-packages "numpy>=2" "opencv-python-headless>=4.10" pillow scipy numba manifold3d embreex shapely mapbox_earcut scikit-image trimesh soundfile fonttools cairocffi
G=$H/godot/Godot_v4.3-stable_linux.x86_64; mkdir -p $H/godot
[ -x $G ] || { curl -sSL -o $H/godot/g.zip https://github.com/godotengine/godot/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip && unzip -oq $H/godot/g.zip -d $H/godot && chmod +x $G && rm $H/godot/g.zip; }
which xvfb-run ffmpeg node >/dev/null || echo "missing: xvfb-run, ffmpeg or node (apt)"
[ -f /opt/lavapipe/lvp_icd.json ] && echo "Vulkan: export XDG_RUNTIME_DIR=/tmp/xdg VK_DRIVER_FILES=/opt/lavapipe/lvp_icd.json, then --rendering-driver vulkan"
if [ ! -d $H/play ]; then mkdir $H/play; tar -C $H/ostium --exclude=.git --exclude=node_modules -cf - . | tar -C $H/play -xf -; fi
cd $H/play; nohup $G --headless --path . --import > $T/import.log 2>&1 &
echo "ready. The test copy imports in the background (log $T/import.log); draw and ship meanwhile. gh must be signed in for render/fetch.py: gh auth status"
