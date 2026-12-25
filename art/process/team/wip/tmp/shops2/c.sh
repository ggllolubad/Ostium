cd /home/claude/ostium/art/abbey_mock/ink3; O=/home/claude/team/tmp/shops2
DEMO=1 /home/claude/team/r python3 table_chapter.py look 1.0 $O/c1.jpg .8
/home/claude/team/r python3 table_chapter.py keeper $O/kc
cp /home/claude/ostium/data/stage/table_chapter.json /home/claude/play/data/stage/
cd /home/claude/play; timeout 300 /home/claude/team/r --godot xvfb-run -a -s "-screen 0 1920x1200x24" /home/claude/godot/Godot_v4.3-stable_linux.x86_64 --path . --rendering-driver opengl3 --script res://tests/keeper_still.gd -- $O/kc table_chapter $O/kc/her 2>&1 | tail -4
cd /home/claude/ostium/art/abbey_mock/ink3
python3 -c "
from PIL import Image
Image.open('$O/kc/her.png').save('table_chapter_keeper.webp',quality=92,method=6)"; cp $O/kc/her.json table_chapter_keeper.json
/home/claude/team/r python3 table_chapter.py look 0.0 $O/c0.jpg .7
/home/claude/team/r python3 table_chapter.py look 0.64 $O/c64.jpg .5
/home/claude/team/r python3 table_chapter.py look 0.72 $O/c72.jpg .5
