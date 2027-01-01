#!/bin/bash
# screens.sh <out dir> [NAME=value ...] : pictures of what is read over a fight (Paths, a deck, the Chronicle, Tips), 1920 x 1200, from the Godot test copy. WHAT="deck record" picks some.
#   WHAT=deck bash kit2/screens.sh /tmp/long LONG=30          the deck of a whole descent, first leaf;  LEAF=1 its second;  HOVER=3 a card pointed at
# It first copies scripts/ and tests/ into the test copy. Changed pictures need an import there:  <godot> --headless --path $OST_HOME/play --import
H=${OST_HOME:-/home/claude}; O=$(realpath -m "$1"); shift; cp $H/ostium/scripts/*.gd $H/play/scripts/; cp $H/ostium/tests/*.gd $H/play/tests/; cd $H/play; G=$(ls $H/godot/Godot* | head -1)
env SHOT_SIZE=1920x1200 "$@" timeout 280 xvfb-run -a -s "-screen 0 1920x1200x24" $G --path . --rendering-driver opengl3 --script res://tests/fight_sheets_shot.gd -- $O ${WHAT:-paths deck record tips} 2>&1 | grep -E "SCRIPT ERROR|Parse Error|^saved"
