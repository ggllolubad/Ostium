# surf/try.sh <module> <key>: a figure before and after the surface pass, side by side (/tmp/surf_<key>.png)
cd "$(dirname "$0")/.."; T=/tmp/surf_$2; export NODE_PATH=$(npm root -g) RIG_SS=2; O=out/rig/$1_$2
[ -f /tmp/before_$2.png ] || { node render_rig.js $1 $2 >/dev/null; cp $O/check.png /tmp/before_$2.png; }
node surf/collect.js $1 $2 /tmp/$2.json && python3 -W ignore surf/surf.py /tmp/$2.json $T && FIG_SURF=$T node render_rig.js $1 $2 && cp $O/check.png /tmp/after_$2.png
python3 -c "
from PIL import Image
a,b=[Image.open('/tmp/%s_$2.png'%k).convert('RGBA') for k in ('before','after')]
a=a.crop(a.getbbox());b=b.crop(b.getbbox());S=Image.new('RGBA',(a.width+b.width+60,max(a.height,b.height)),(128,126,122,255));S.alpha_composite(a,(0,S.height-a.height));S.alpha_composite(b,(a.width+60,S.height-b.height));S.convert('RGB').save('/tmp/surf_$2.png')"
