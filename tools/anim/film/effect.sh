#!/bin/bash
# One film of effects while the code is being worked on (2027-01-01): first asks every effects script whether it loads (a script that does not once cost eighteen minutes of an empty film), then films, then says what went wrong in it.
#   OUT=<folder> EYE=280,230 bash tools/anim/film/effect.sh <name> "<step;step>" [party csv]      steps and EYE as in film.sh effects. At the end there is <folder>/<name>.done
set -u
OUT=${OUT:-/tmp/ostium_films}; mkdir -p "$OUT"; n=$1; rm -f "$OUT/$n.done"; here=$(dirname "$0")
if pgrep -f "write-movie $OUT/$n.avi" > /dev/null; then echo "that film is being made already"; exit 1; fi
bad=$(for f in scripts/{elements,power_fx,spell_fx,blow_fx,elem_fx,vfx,hand_course,light_threads,ui_unit,main}.gd tests/effects_film.gd; do bash "$here/film.sh" check $f | head -2; done | sort -u)
if [ -n "$bad" ]; then echo "$bad"; echo BROKEN > "$OUT/$n.done"; exit 1; fi
OUT=$OUT EYE=${EYE:-280,230} bash "$here/film.sh" effects "$n" "$2" "${3:-bulwark,elementalist,duelist}"
grep -hE "SCRIPT|SHADER|ERROR: " "$OUT/$n.log" | sort | uniq -c | head -5; echo ok > "$OUT/$n.done"
