#!/bin/bash
# look <test script> <outdir> [args...]: syncs the work tree's changed files into the test copy, imports them, runs a Godot shot script.
# e.g.  look tests/hub_shot.gd /home/claude/team/shots/me panels
exec 7>/home/claude/team/slots/godot; flock 7
cd /home/claude/ostium
base=$(cat /home/claude/team/base0)
{ git diff --name-only --diff-filter=ACMR $base; git ls-files -o --exclude-standard; } | sort -u | grep -v '^project.godot$' | grep -vxFf /home/claude/team/synced | while read -r f; do [ "$f" -nt "/home/claude/play/$f" ] || [ ! -e "/home/claude/play/$f" ] && { mkdir -p "/home/claude/play/$(dirname "$f")"; cp -p "$f" "/home/claude/play/$f"; }; done
G=/home/claude/godot/Godot_v4.3-stable_linux.x86_64; cd /home/claude/play
/home/claude/team/r --godot $G --headless --path . --import 2>&1 | grep -iE "error" | grep -v "main scene" | head -5
exec 7>&-
[ -n "$1" ] && timeout 500 $G --headless --path . --script res://$1 2>&1 | grep -vE "^$|at: |WARNING" | tail -25
