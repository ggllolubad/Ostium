#!/bin/bash
# A frozen copy of the game to film from, so that the code can be worked on while a long film runs (2027-01-01). From the repository root:
#   bash tools/anim/film/frozen.sh <folder>        then run film.sh from inside that folder
# Code, data and the effect pictures are copied; the other pictures and the import are links, so it takes seconds. Run it again to bring it up to date.
set -eu
R=$(git rev-parse --show-toplevel); D=$1; mkdir -p "$D"
for f in $(ls -A "$R"); do
  case $f in
    .git|.godot|assets) ;;
    scripts|shaders|data|scenes|tests|tools|project.godot) rm -rf "${D:?}/$f"; cp -r "$R/$f" "$D/$f";;
    *) ln -sfn "$R/$f" "$D/$f";;
  esac
done
rm -rf "$D/.godot"; mkdir -p "$D/.godot/imported" "$D/assets"      # the import as links too, but the effects' pictures as copies: a new import in the work folder must not reach a film that is running
for f in $(ls -A "$R/.godot"); do [ "$f" = imported ] || cp -r "$R/.godot/$f" "$D/.godot/$f"; done
cp -rs "$R/.godot/imported/." "$D/.godot/imported/"
for f in $(ls "$R/assets/fx" | grep -v import); do for g in "$R/.godot/imported/$f"-*; do rm -f "$D/.godot/imported/$(basename "$g")"; cp "$g" "$D/.godot/imported/"; done; done
for f in $(ls -A "$R/assets"); do [ "$f" = fx ] && continue; ln -sfn "$R/assets/$f" "$D/assets/$f"; done
rm -rf "$D/assets/fx"; cp -r "$R/assets/fx" "$D/assets/fx"
