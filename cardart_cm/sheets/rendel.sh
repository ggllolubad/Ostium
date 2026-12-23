#!/bin/bash
# rendel.sh <skip regex>: renders every element version that has no present picture (elvers.py), 6 a browser
cd /home/claude/cardart_cm; python3 sheets/elvers.py | tail -1 | tr ' ' '\n' | sed 's/^el://' | grep -Ev "$1" | xargs -n 6 ./sheets/rend.sh el; echo DONE
