O=${OUT:-/tmp/claude-0/s/675732575513/scratchpad}; for w in ${1:-base last_bastion}; do OUT=$O python3 bulwark.py $w ${2:-1.4} 2>&1 | tail -6; done; python3 -c "
from PIL import Image
a=Image.open('$O/base_g.png');b=Image.open('$O/last_bastion_g.png');h=max(a.height,b.height);s=Image.new('RGB',(a.width+b.width,h));s.paste(a,(0,0));s.paste(b,(a.width,0));s.save('$O/two.png')"
