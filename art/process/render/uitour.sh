#!/bin/bash
# uitour.sh <WxH> <opengl3|vulkan> [group...]: every screen of the interface (tests/ui_tour.gd) in one window shape, on a GitHub machine.
# Comes home as art/process/shots/ui/<WxH>-<driver>/..., wide ones at half size, with the script's log.
export SHOT_SIZE=$1 DRV=$2; shift 2
timeout 5400 bash art/process/render/look.sh script tests/ui_tour.gd "$@" > /tmp/tour.log 2>&1
O=/tmp/shots/ui/$SHOT_SIZE-$DRV; mkdir -p $O; mv /tmp/shots/script/* $O/; rmdir /tmp/shots/script; tail -200 /tmp/tour.log > $O/log.txt
python3 -c "
import glob
from PIL import Image
for f in glob.glob('$O/*.jpg'):
    i=Image.open(f).convert('RGB')
    if i.width>2000: i=i.resize((i.width//2,i.height//2),Image.LANCZOS)
    i.save(f,quality=84)"
ls $O | wc -l; tail -3 $O/log.txt
