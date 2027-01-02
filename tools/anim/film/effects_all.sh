#!/bin/bash
# Every spell and hit effect in scope, in thirteen films (2027-01-01), for the grader: about an hour and a half. From the repository root or a frozen copy (frozen.sh):
#   OUT=<folder> bash tools/anim/film/effects_all.sh [name ...]       without a name: all, one after another
# Then the sheets: python3 tools/anim/film/strips.py <folder>/<name>      (one picture an effect, a frame in every three, cut to where it happens)
set -u
here=$(dirname "$0"); E="bulwark,elementalist,duelist"
each() { local s=""; for c in fire frost lightning water toxin void; do s="$s;card=elementalist:$1:$2:$c"; done; echo "${s#;}"; }
one() {
  case $1 in
    courses)  EYE=380,230 bash "$here/film.sh" effects courses  "$(each el_ink_bolt 0)" $E;;
    conj)     EYE=560,200 bash "$here/film.sh" effects conj     "conj=all" $E;;
    billman|hexweaver|oracle|pursuivant|alchemist|vessel|duelist)      # he stands behind a friend, in the middle of the picture
              EYE=300,190,1.35 bash "$here/film.sh" effects "$1" "auto=$1$([ "$1" = alchemist ] && echo ';card=alchemist:al_powder_pot:0')" "bulwark,$1";;
    wards)    EYE=280,230 bash "$here/film.sh" effects wards    "$(each el_ward_sigil 0);$(each el_read_the_colours 0);$(each el_perpetual_working 0)" $E;;
    bulwark)  EYE=300,190,1.35 bash "$here/film.sh" effects bulwark "auto=bulwark;say=wound,heal,stress,block,death" elementalist,bulwark;;
    big)      EYE=380,230 bash "$here/film.sh" effects big      "$(each el_weight_and_measure 1);card=elementalist:el_flung_ink:0:fire;card=elementalist:el_flung_ink:0:water;card=elementalist:el_open_palm:1:frost;card=elementalist:el_open_palm:1:toxin" $E;;
    warm)     EYE=380,230 bash "$here/film.sh" effects warm     "$(each el_ink_bolt 1);conj=fire+water,frost+water,fire+void,toxin+water,lightning+void" $E "" foundry_floor;;
  esac
}
for n in ${@:-courses conj wards big bulwark duelist billman hexweaver oracle pursuivant alchemist vessel warm}; do echo "== $n $(date +%T)"; one "$n"; done; echo "== done $(date +%T)"
