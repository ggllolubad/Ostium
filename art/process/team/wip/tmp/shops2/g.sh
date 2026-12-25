cd /home/claude/ostium/art/abbey_mock/ink3; O=/home/claude/team/tmp/shops2
for t in 0.0 0.72; do DEMO=1 /home/claude/team/r python3 table_guesthouse.py look $t $O/g_$t.jpg .5; done
DEMO=1 /home/claude/team/r python3 table_guesthouse.py look 1.0 $O/g1.jpg .8
