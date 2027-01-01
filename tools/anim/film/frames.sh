#!/bin/bash
# Frames of a close film (calling.sh: four figures side by side) on one sheet: bash tools/anim/film/frames.sh <film.mp4> <out.png> <columns> <width of one> <frame> <frame> ...
# The .txt beside the film says at which frame each clip begins: death at 1385 and "1391 1405 1420 1430 1436 1455" shows the whole fall.
f=$1; o=$2; c=$3; w=$4; shift 4; s=""; for n in "$@"; do s="$s+eq(n,$n)"; done; r=$(( ($# + c - 1) / c ))
ffmpeg -v error -y -i "$f" -vf "select='${s:1}',crop=iw:520:0:120,scale=$w:-1,tile=${c}x${r}" -frames:v 1 "$o"
