#!/bin/bash
# audit_next.sh <set>...: build the blind sheets of the next audit sets (20 cards each) from audit_order.txt and keep their keys
cd /home/claude/cardart_cm; for n in "$@"; do python3 sheets/audit/blind.py q$n $(sed -n "$((n*20+1)),$((n*20+20))p" sheets/audit_order.txt | sed 's/^/G:/') | wc -w; python3 -c "
import json;json.dump({a:b.split(':')[1] for a,b in json.load(open('/tmp/bl_key_q$n.json')).items()},open('sheets/audit_q${n}_key.json','w'),indent=0)"; done
