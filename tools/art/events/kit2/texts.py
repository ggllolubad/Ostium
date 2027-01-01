# texts.py <dir> : writes TEXTS.txt beside the pictures of tiles.py: every event's title and words, and the words of each choice. The reviewer needs them
import json,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../'); E={e['id']:e for e in json.load(open(R+'data/run.json'))['events']}; D=sys.argv[1]; o=''
for i in sorted({f.split('__')[0] for f in os.listdir(D) if '__' in f}):
    e=E[i]; C=json.load(open(R+f'tools/art/events/places/{i}.json')); o+=f"{i}: {e['title']}. {e['text']}\n"+''.join(f"   after {n}: {e['options'][k]['label']} -> {e['options'][k]['after']}\n" for n,k in C['things'].items())
open(os.path.join(D,'TEXTS.txt'),'w').write(o)
