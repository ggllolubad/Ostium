#!/bin/bash
# clean.sh B:id ... : appends to night_clean.txt what is not on it yet
for i in "$@"; do grep -qx "$i" /home/claude/cardart_cm/sheets/night_clean.txt || echo "$i" >> /home/claude/cardart_cm/sheets/night_clean.txt; done
