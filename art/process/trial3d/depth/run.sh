#!/bin/bash
# run.sh <module> <key> <mode> [list]
set -e; cd /home/claude/team/tmp/depth3d; export NODE_PATH=$(npm root -g) D3=$3 D3_OUT=$PWD/work/$2/$3; mkdir -p $D3_OUT; [ -f patch_$2.js ] && export D3_PATCH=$PWD/patch_$2.js
cd $D3_OUT; node -r /home/claude/team/tmp/depth3d/hook.js /home/claude/ostium/art/party/render_rig.js $1 $2 $4
