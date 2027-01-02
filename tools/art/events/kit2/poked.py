# poked.py [smallest px, 60] : what poke_states.sh found in all events (poked/*.txt), one line an event: state:px@x,y what>through what. Hair in hair and straw in straw are left out.
import glob,re,sys,os
def found(small=60,d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../poked/')):
    R={}
    for f in sorted(glob.glob(d+'*.txt')):
        st='';seen=set();o=[]
        for l in open(f):
            if l.startswith('=='): st=l[3:].strip();continue
            m=re.match(r'\s+(\d+) px at (\d+),(\d+): thing \d+ \((\w+), .*through thing \d+ \((\w+),',l)
            if m and int(m[1])>=small and not (m[4]==m[5] in ('HAIR','STRAW')):
                k=(int(m[2])//12,int(m[3])//12,m[4],m[5])
                if k not in seen: seen.add(k);o.append((st,int(m[1]),int(m[2]),int(m[3]),m[4].lower(),m[5].lower()))
        R[os.path.basename(f)[:-4]]=o
    return R
if __name__=='__main__':
    for i,o in found(int(sys.argv[1]) if len(sys.argv)>1 else 60).items():
        if o: print(i,' | '.join(f'{s}:{n}@{x},{y} {a}>{b}' for s,n,x,y,a,b in o))
