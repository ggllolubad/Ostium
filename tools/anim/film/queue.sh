#!/bin/bash
# Films one after another, never two at once: each line of the file is a command; lines may be added at its end while it runs. "stop" ends it.
#   setsid nohup bash tools/anim/film/queue.sh jobs.txt > jobs.log 2>&1 &
i=1; while true; do l=$(sed -n "${i}p" "$1"); [ "$l" = stop ] && break; if [ -z "$l" ]; then sleep 4; continue; fi; echo "== $i $l"; eval "$l" < /dev/null 2>&1 | grep -v godot-cpu; echo "-- $i done $(date +%H:%M)"; i=$((i+1)); done
