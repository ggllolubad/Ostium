#!/bin/bash
# For a working copy whose git fetch or push hangs, or that two chats write to at once: all git traffic goes through a second, light clone.
#   bash art/process/solid/sync.sh setup                          once: makes the light clone (no old versions of files) and notes where it stands
#   bash art/process/solid/sync.sh in                             brings others' new commits into this working copy; files changed on both sides are merged. "CONFLICT <file>": merge it by hand
#   bash art/process/solid/sync.sh out "message" <file or folder> ...   copies these to the light clone, commits with the trailers, pushes
# PUSH=<where the light clone lies> (~/ostium-push), BRANCH (art-3d), SESSION=<link of the chat, for the trailer>. Always with </dev/null in a background job.
# "gone there: <file>" also names files the light clone does not hold: look with git status and bring back what is missing by mistake (git checkout -- <file>).
R=$(cd "$(dirname "$0")/../../.." && pwd); P=${PUSH:-~/ostium-push}; B=${BRANCH:-art-3d}; B0=$P/.git/sync_base
if [ "$1" = setup ]; then git clone -q --filter=blob:none -b $B "$(git -C $R remote get-url origin)" $P && git -C $R rev-parse HEAD > $B0; echo "light clone in $P; this working copy stands at $(cat $B0)"; exit; fi
cd $P || { echo "first: sync.sh setup"; exit 1; }; b=$(cat $B0); T=$(mktemp -d); trap 'rm -rf $T' EXIT
in_() { timeout 200 git pull -q --rebase || { echo PULL FAILED; exit 1; }; n=$(git rev-parse HEAD); [ $n = $b ] && { echo nothing new; return; }
 git diff --name-only $b $n | while read -r f; do
  if [ ! -f "$f" ]; then echo "gone there: $f"; [ -f "$R/$f" ] && ! git cat-file -e "$n:$f" 2>/dev/null && rm "$R/$f"; continue; fi
  if [ -f "$R/$f" ] && git cat-file -e "$b:$f" 2>/dev/null; then git show "$b:$f" > $T/b
   if cmp -s $T/b "$R/$f"; then cp "$f" "$R/$f"; elif ! cmp -s "$f" "$R/$f"; then cp "$R/$f" $T/m; git merge-file -p $T/m $T/b "$f" > $T/o && { cp $T/o "$R/$f"; echo "merged $f"; } || echo "CONFLICT $f"; fi
  else mkdir -p "$R/$(dirname "$f")"; cp "$f" "$R/$f"; fi; done; echo $n > $B0; echo "now at $n"; }
case $1 in
in) in_;;
out) m=$2; shift 2; in_; for f in "$@"; do f=${f%/}; if [ -d "$R/$f" ]; then rm -rf "$P/$f"; mkdir -p "$P/$f"; cp -a "$R/$f/." "$P/$f/"; else mkdir -p "$(dirname "$f")"; cp "$R/$f" "$f"; fi; git add -A --sparse "$f"; done
 git commit -q -m "$m

Patch-Note: ${NOTE:-none}

Co-Authored-By: Claude <noreply@anthropic.com>${SESSION:+
Claude-Session: $SESSION}" && timeout 200 git push -q origin HEAD:$B && git rev-parse HEAD > $B0; git log --oneline -1; git status -sb | head -1;;
*) sed -n 2,8p "$R/art/process/solid/sync.sh";; esac
