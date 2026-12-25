import json,glob,os,subprocess,sys
from PIL import Image
os.chdir('/home/claude/ostium')
for k in sys.argv[1:]:
    d=json.load(open(f'data/rigs_li/{k}.json')); o=json.loads(subprocess.run(['git','show',f'7ea1e6eb2:data/rigs_li/{k}.json'],capture_output=True,text=True).stdout)
    n={l['name'] for l in d['layers']}; fs={os.path.basename(f)[:-5] for f in glob.glob(f'assets/art/rigs_li/{k}/*.webp')}; base={f for f in fs if f!='full' and not f.endswith('_s')}
    px=d.get('px',1); bad=[l['name'] for l in d['layers'] if l['name'] in base and any(abs(a/px-b)>1.5 for a,b in zip(Image.open(f'assets/art/rigs_li/{k}/{l["name"]}.webp').size,l['size']))]
    print(k,'px',px,o.get('px'),'missing',sorted(n-base),'extra',sorted(base-n),'size',bad,'differs',[a for a in set(o)|set(d) if a!='layers' and o.get(a)!=d.get(a)],'bones',set(o['bones'])^set(d['bones']),'layers',len(o['layers']),len(d['layers']))
