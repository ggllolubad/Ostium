#!/bin/bash
# queue.sh <tag> <id> ... : puts the game's pictures of these events (place.py <id> 2.4) into the render queue and starts them on GitHub. It takes the queue as it stands on the branch and changes only its job lines:
# each run draws from its own commit, so a run another chat started goes on untouched. (team/render stops when another chat has used the queue since this one began.) Ship the scripts first. Bring home: python3 art/process/render/fetch.py <tag>
# queue.sh --poke <tag> <id> ... : no pictures, only what shows through what in every state (poke_states.sh)
C="python3 kit2/place.py @ 2.4 && bash kit2/poke_states.sh @"; [ "$1" = --poke ] && { C="bash kit2/poke_states.sh @"; shift; }
[ $# -ge 2 ] || { echo "usage: queue.sh <tag> <id> ..."; exit 1; }
H=${OST_HOME:-/home/claude}; T=$1; shift; cd $H/push; Q=art/process/render/queue.txt
exec 9>$H/team/slots/push; flock 9; git checkout -q sharp-4k && git pull -q --rebase origin sharp-4k || exit 1
for i in "$@"; do [ -f tools/art/events/places/$i.json ] || { echo "no such event: $i"; exit 1; }; done
{ grep '^#' $Q; for i in "$@"; do echo "cmd ${T}_$i bash -c 'cd tools/art/events && ${C//@/$i}'"; done; } > /tmp/queue.$$ && cp /tmp/queue.$$ $Q; rm /tmp/queue.$$; python3 art/process/render/matrix.py > /dev/null || { git checkout -q $Q; exit 1; }
git add $Q; git commit -q -m "Art renders: $T, events $*

Patch-Note: none

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; git push -q origin HEAD:sharp-4k && echo "queued: $(git log -1 --format=%h) $T $*" || { echo "PUSH FAILED"; exit 3; }
