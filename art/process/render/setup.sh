#!/bin/bash
# what a render needs on a fresh GitHub machine. The art scripts know the repo as /home/claude/ostium, so it is linked there.
set -e
sudo mkdir -p /home/claude/team/tmp && sudo chmod -R 777 /home/claude && ln -sfn "$GITHUB_WORKSPACE" /home/claude/ostium
grep -m1 "model name" /proc/cpuinfo; nproc; df -h / | tail -1
pip install -q --break-system-packages "numpy>=2" "opencv-python-headless>=4.10" pillow scipy numba manifold3d embreex shapely mapbox_earcut scikit-image
if [ "$1" != room ] && [ "$1" != whole ] && [ "$1" != low ] && [ "$1" != event ] && [ "$1" != look ]; then npm i -g --silent playwright@1.63.0 && npx --yes playwright@1.63.0 install --with-deps chromium > /tmp/pw.log 2>&1 || { tail -20 /tmp/pw.log; exit 1; }; fi
