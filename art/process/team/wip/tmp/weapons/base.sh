cd /home/claude/ostium/art/party; export NODE_PATH=$(npm root -g)
python3 - <<'P' > /home/claude/team/tmp/weapons/jobs.txt
import json
m=json.load(open('/home/claude/team/tmp/weapons/map.json'))
for k in ['duelist','duelist__bladedancer','elementalist','elementalist__accumulator','elementalist__prismatic','alchemist','alchemist__apothecary','alchemist__plaguewright','alchemist__transmuter','oracle','oracle__augur','oracle__chronomancer','oracle__fatebinder','hexweaver','hexweaver__pactbound','bulwark']:
    s=json.load(open('/home/claude/ostium/data/rigs_li/%s.json'%k))['source'].replace('rig/','',1) if True else 0
    a=m[s];print(a[0],a[2],a[1])
P
while read a b c; do ls out/rig/${a}_$b/rig.json >/dev/null 2>&1 || /home/claude/team/r node render_rig.js $a $b $c | tail -1; done < /home/claude/team/tmp/weapons/jobs.txt
echo BASES
