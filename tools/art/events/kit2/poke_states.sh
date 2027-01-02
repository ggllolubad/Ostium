#!/bin/bash
# poke_states.sh <id> ... : poke.py on EVERY state of an event (before, and after each choice), into poked/<id>.txt. Meant for GitHub, where it takes 2 to 6 minutes an event:
#   bash kit2/queue.sh --poke <tag> <id> ...      then python3 art/process/render/fetch.py, and read tools/art/events/poked/*.txt or python3 kit2/poked.py. A pictures' batch makes them by itself, after the pictures.
K=$(cd "$(dirname "$0")" && pwd); cd "$K/.."; mkdir -p poked
for i in "$@"; do : > poked/$i.txt; for s in before $(python3 -c "import json;print(*json.load(open('places/$i.json'))['things'])"); do echo "== $s" >> poked/$i.txt; EV_GONE=${s/#before/} python3 kit2/poke.py $i 1.6 2>&1 | tail -16 >> poked/$i.txt; done; done
