#!/bin/bash
# Usage study, round 3 (2026-12-02): tactical bot with the corrected evaluator (held stacks, Delay), draw 4.
cd "$(dirname "$0")/.."
N=${N:-10}; O=${OUTDIR:-balance/runs_usage5}; mkdir -p $O
PARTIES="bulwark,duelist,alchemist duelist,elementalist,oracle alchemist,elementalist,hexweaver vessel,alchemist,oracle bulwark,hexweaver,oracle vessel,duelist,hexweaver bulwark,vessel,elementalist bulwark,duelist,elementalist"
jobs=()
for dr in 4; do for p in $PARTIES; do for d in 1 7; do jobs+=("$dr $p $d"); done; done; done
printf '%s\n' "${jobs[@]}" | xargs -P 2 -L 1 bash -c '
  tag="draw$0_$(echo $1 | tr , -)_d$2"
  $GODOT_BIN --headless --path . --script res://balance/usage.gd -- door=$2 runs='$N' seed=$(( $2*1000 + 41 )) party=$1 planner=look2 evalfix=2 rules="{\"draw\":$0}" out='$O'/$tag.jsonl >/dev/null 2>&1
  echo "$tag done"'
echo ALL DONE
