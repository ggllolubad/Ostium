#!/bin/bash
# Usage study (2026-12-02): how often each calling sits out a round, for three bot skill tiers.
# Parties: every pair of the seven callings together once (Fano plane), plus the reference company and two 4-hero companies.
cd "$(dirname "$0")/.."
G=${GODOT:-/tmp/godot/Godot_v4.3-stable_linux.x86_64}
N=${N:-10}; O=${OUTDIR:-balance/runs_usage}; mkdir -p $O
PARTIES="bulwark,duelist,alchemist duelist,elementalist,oracle alchemist,elementalist,hexweaver vessel,alchemist,oracle bulwark,hexweaver,oracle vessel,duelist,hexweaver bulwark,vessel,elementalist bulwark,duelist,elementalist"
jobs=()
for p in $PARTIES; do for d in 1 7; do
  jobs+=("casual simple $p $d" "look simple $p $d" "look plan $p $d")
done; done
for p in bulwark,duelist,elementalist,oracle vessel,alchemist,elementalist,hexweaver; do for d in 1 7; do jobs+=("look plan $p $d"); done; done
printf '%s\n' "${jobs[@]}" | xargs -P 2 -L 1 bash -c '
  tag="$0_$1_$(echo $2 | tr , -)_d$3"
  $GODOT_BIN --headless --path . --script res://balance/usage.gd -- door=$3 runs='$N' seed=$(( $3*1000 + 41 )) party=$2 planner=$0 draft=$1 out='$O'/$tag.jsonl >/dev/null 2>&1
  echo "$tag done"'
echo ALL DONE
