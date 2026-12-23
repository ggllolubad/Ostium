#!/bin/bash
# save.sh "<message>": commits sources, tools and lists to cardart-workspace and pushes (never renders)
cd /home/claude/cardart_ws && git checkout -q -- cardart_cm/out/bw/_full/bw_pine_and_iron.png 2>/dev/null
git add -A cardart_cm && git commit -qm "$1" ; for i in 1 2 3; do git push -q origin HEAD:cardart-workspace 2>&1 | grep -v "^remote" ; [ ${PIPESTATUS[0]} = 0 ] && break; sleep 5; done; git status -sb | head -1; git log --oneline | head -1
