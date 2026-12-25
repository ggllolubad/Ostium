#!/bin/bash
# d.sh file key out scale crop : quick draft
cd /home/claude/ostium/art/party/rest; export NODE_PATH=$(npm root -g)
node --check $1.js && /home/claude/team/r --quick node kit_draft.js ./$1.js $2 /home/claude/team/tmp/rest2/$3.jpg $4 $5
