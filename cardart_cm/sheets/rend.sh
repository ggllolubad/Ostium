#!/bin/bash
# rend.sh <B> <id>[@element]... : render into out/<B>, no contact sheet, svg removed
export NODE_PATH=$(npm root -g); B=$1; shift; CM=/home/claude/cardart_cm; mkdir -p $CM/out/$B/_full
cd $CM/party/cards/rd && RD_HAND_DIR=cards_$B RD_OUT=$CM/out/$B node render_all.js "$@" 2>&1 | grep -v '^  HY' | grep -i 'fail\|error'
for a in "$@"; do rm -f "$CM/out/$B/_full/${a/@/_}.svg"; done; true
