#!/bin/bash
# batch.sh <tag> "<message>" <id> ... : ships the event scripts and this work's handover to sharp-4k and starts the game's pictures of these events on GitHub (3 to 20 minutes). A new tag for every batch (place22, ...).
# Then: python3 art/process/render/fetch.py   until nothing is to go; look at them with full.py; ship assets/art/events/places/<id> with a player's Patch-Note.
[ $# -ge 3 ] || { echo "usage: batch.sh <tag> \"<message>\" <id> ..."; exit 1; }      # nothing is shipped or drawn without all three
H=${OST_HOME:-/home/claude}; T=$1; M=$2; shift 2; cd $H/ostium
$H/team/ship -m "$M

Patch-Note: none

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" tools/art/events art/process/handover/events_as_places.md art/process/handover/events_grades | grep -v '^ *$'
L=(); for i in "$@"; do L+=("cmd ${T}_$i bash -c 'cd tools/art/events && python3 kit2/place.py $i 2.4'"); done; $H/team/render "${L[@]}" | grep -v '^ *$' | cut -c1-120
