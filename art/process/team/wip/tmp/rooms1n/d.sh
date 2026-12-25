#!/bin/bash
# d.sh <keeper key> <scale> : draft of the figure
export NODE_PATH=$(npm root -g); cd /home/claude/ostium/art/party
case $1 in fenn*) F=keeper_fenn; O=arm_f,arm_n,hand_n,hand_f; H=;; godric*) F=keeper_godric; O=; H=;; wenna*) F=keeper_wenna; O=${OV:-hand_n,forearm_n,hand_f,forearm_f}; H=table;; esac
HIDE=$H OVER=$O /home/claude/team/r --quick node /home/claude/team/tmp/rooms1n/dr.js worlds/$F.js $1 $2 /home/claude/team/tmp/rooms1n/$1.png
