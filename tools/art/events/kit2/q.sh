#!/bin/bash
# q.sh "<pv args>" ... : queue previews, one after another
for a in "$@"; do echo "$a" >> /tmp/pvq; done
exec 9>/tmp/pvq.lock; flock -n 9 || exit 0
cd /home/claude/ostium/tools/art/events
while [ -s /tmp/pvq ]; do l=$(head -1 /tmp/pvq); sed -i 1d /tmp/pvq; eval "python3 kit2/pv.py $l" >> /tmp/pvq.log 2>&1; echo "done $l" >> /tmp/pvq.log; done
