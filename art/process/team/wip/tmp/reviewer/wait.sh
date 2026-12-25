#!/bin/bash
# waits until the inbox grows past $1 bytes, STOP exists, or 9.5 minutes pass
for i in $(seq 19); do
 [ -e /home/claude/team/review/STOP ] && { echo STOP; exit; }
 s=$(stat -c %s /home/claude/team/review/inbox.md); [ "$s" -gt "$1" ] && { sleep 5; tail -c +$(($1+1)) /home/claude/team/review/inbox.md; break; }
 sleep 30
done
echo "size $(stat -c %s /home/claude/team/review/inbox.md)"; date
