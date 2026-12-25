#!/bin/bash
# everything unshipped in the work tree + the team's notes, as one commit on branch art-wip-2026-12-24 (never merged, a safety copy)
set -e
cd /home/claude/push; git fetch -q origin sharp-4k; export GIT_INDEX_FILE=/tmp/c/wip.index; rm -f $GIT_INDEX_FILE; git read-tree origin/sharp-4k
W=/home/claude/ostium
( cd $W; env -u GIT_INDEX_FILE git status --porcelain -z -uall ) | python3 -c "
import sys,os,filecmp
W='/home/claude/ostium/'
for l in sys.stdin.read().split('\0'):
    f=l[3:]
    if f and 'process/shots' not in f and os.path.isfile(W+f) and not (os.path.isfile('/home/claude/push/'+f) and filecmp.cmp(W+f,'/home/claude/push/'+f,False)): print(f)" > /tmp/c/wip.list
while read -r f; do [ -f "$W/$f" ] || continue; case "$f" in */.new*) continue;; esac; h=$(git hash-object -w "$W/$f"); git update-index --add --cacheinfo 100644,$h,"$f"; done < /tmp/c/wip.list
cd /home/claude/team; find . -maxdepth 1 -type f -size -2M > /tmp/c/team.list; (find review -name "*.md"; find notes bank sheets -type f -size -6M) >> /tmp/c/team.list; find tmp -type f \( -name "*.sh" -o -name "*.py" -o -name "*.gd" -o -name "*.js" \) -size -300k -not -path "*/play/*" -not -path "*/node_modules/*" | head -1500 >> /tmp/c/team.list
while read -r f; do h=$(git -C /home/claude/push hash-object -w "/home/claude/team/$f"); echo "100644 $h 0	art/process/team/wip/${f#./}"; done < /tmp/c/team.list > /tmp/c/idx
cd /home/claude/push; git update-index --add --index-info < /tmp/c/idx
T=$(git write-tree); P=$(git rev-parse -q --verify origin/art-wip-2026-12-24 || git rev-parse origin/sharp-4k)
C=$(printf 'Safety copy of unfinished work and the team notes, not for merging\n\nPatch-Note: none\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n' | git commit-tree $T -p $P)
git push -q origin $C:refs/heads/art-wip-2026-12-24; git update-ref refs/remotes/origin/art-wip-2026-12-24 $C
echo "saved $C: $(wc -l < /tmp/c/wip.list) work files, $(wc -l < /tmp/c/team.list) team files"
