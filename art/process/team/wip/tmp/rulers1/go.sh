# go.sh "<msg>" NAME:ids...   ship the scripts, queue one line a name
M="$1"; shift; cd /home/claude/ostium
/home/claude/team/ship -m "$M

Patch-Note: none

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" tools/art/items3d/rulers_a.py tools/art/items3d/rulers.py tools/art/items3d/four.py $EXTRA 2>&1 | tail -2
A=(); for x in "$@"; do n=${x%%:*}; A+=("cmd $n python3 tools/art/items3d/four.py /tmp/shots/$n --px ${PX:-2.6} ${x#*:}"); done
/home/claude/team/render "${A[@]}" 2>&1 | tail -2
