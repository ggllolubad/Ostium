#!/bin/bash
# tests.sh <name> <seconds each> <test>...: some headless tests, two at a time, each with its own time limit; logs come home as art/process/shots/tests/<name>/
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
n=$1; T=$2; shift 2; O=/tmp/shots/tests/$n; mkdir -p $O
$G --headless --path . --import > /tmp/import.log 2>&1
one() { local s=$(date +%s); timeout $T $G --headless --path . --script res://tests/$1.gd > $O/$1.log 2>&1; echo "$1 exit $? $(($(date +%s)-s)) s, FAIL lines: $(grep -c 'FAIL ' $O/$1.log), script errors: $(grep -c 'SCRIPT ERROR\|Parse Error' $O/$1.log)" >> $O/_result.txt; tail -c 60000 $O/$1.log > $O/t && mv $O/t $O/$1.log; }
for t in "$@"; do one $t; done
cat $O/_result.txt
