#!/bin/bash
# queue.sh game|close : works through $DESK/queue_game.txt or $DESK/queue_close.txt, a line at a time, until a line says "stop". One of each may run side by side on two CPUs and 8 GB; no test gate beside them.
#   a line for close:   g_1 antlion root_horror shock_eel
#   a line for game:    r_confessor confessor,last_hour [room] [part of a move's name]      (about four minutes a ruler)
# Start it in the background with the longest time limit there is (two hours) and start it again when it ends: the lines not yet done are still in the file.
source "$(dirname "$0")/desk.sh"; q=$DESK/queue_$1.txt; touch $q; export OUT=$DESK/films SMALL=1 PLAIN=1 OSTIUM_FLAT=1
while true; do
  l=$(head -1 $q); if [ -z "$l" ]; then sleep 4; continue; fi
  sed -i 1d $q; [ "$l" = stop ] && break
  if [ "$1" = close ]; then bash tools/anim/desk/close.sh $l; else echo "$(date +%T) $l"; set -- "$1" $l; bash tools/anim/film/film.sh foes "$2" "$3" "${4:-nave}" "${5:-}"; fi
done >> $DESK/queue_$1.log 2>&1
