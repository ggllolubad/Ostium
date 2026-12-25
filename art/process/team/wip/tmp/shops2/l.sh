O=/home/claude/team/tmp/shops2
for s in guesthouse chapter; do SHOP=$s /home/claude/team/look tests/table_look.gd $O/l2/$s stills 1920x1200 > $O/l2_$s.log 2>&1; done
