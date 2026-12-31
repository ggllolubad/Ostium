#!/bin/bash
# Makes a fresh machine or a fresh chat ready to build, draw, check and photograph solid figures. Run from any clone, wherever it lies:
#   bash art/process/solid/setup.sh          about 10 minutes, most of it the test copy's first import (NOGAME=1 leaves that out)
# Nothing here writes to the repository.
set -e
cd "$(dirname "$0")/../../.."; export PLAY=${PLAY:-~/play}
pip install -q --break-system-packages --root-user-action=ignore --disable-pip-version-check -r art/process/solid/requirements.txt
python3 -c "import numpy,cv2,scipy,skimage,trimesh,embreex,PIL;print('python: numpy',numpy.__version__,'opencv',cv2.__version__)"
bash art/party/solid/mk.sh; echo "pen: built"
for q in gcc xvfb-run git; do which $q >/dev/null || echo "MISSING: $q (apt-get install gcc xvfb git)"; done
[ -f /opt/lavapipe/lvp_icd.json ] && echo "Vulkan for the Forward+ check: VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json art/process/solid/look.sh fight <dir> <party> <n> vulkan" || echo "no lavapipe here: apt-get install mesa-vulkan-drivers, or leave the Vulkan check to another machine and say so"
[ -n "$NOGAME" ] || { bash art/process/solid/look.sh setup; echo "test copy of the game: $PLAY"; }
echo ready
