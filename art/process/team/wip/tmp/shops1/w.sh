cd /home/claude/ostium/art/abbey_mock/ink3; D=/home/claude/team/tmp/shops1; K=$D/kw; mkdir -p $K
/home/claude/team/r python3 table_infirmarium.py keeper $K
/home/claude/team/look tests/keeper_still.gd $K table_infirmarium $K/her | tail -3
python3 -c "
from PIL import Image
im=Image.open('$K/her.png'); im.save('table_infirmarium_keeper.webp',quality=95,method=6)"; cp $K/her.json table_infirmarium_keeper.json
/home/claude/team/r python3 table_infirmarium.py look 0.0 $D/w0.jpg 1
DEMO=1 /home/claude/team/r python3 table_infirmarium.py look 1.0 $D/w1.jpg 2 300 680 1300 920
DEMO=1 /home/claude/team/r python3 table_infirmarium.py look 1.0 $D/w2.jpg 2 380 0 1180 640
