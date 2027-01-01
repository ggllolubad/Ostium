# grades.py : the newest grade of every event picture, read from the tables of the reports (A the oldest). One line an event, the weakest first; the count at the end
import re,os,json,glob
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'../../../../art/process/handover/events_grades'); I=sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(H,'../places/*.json')))
G={}; V={'A':6,'A-':5,'B+':4,'B':3,'B-':2,'C+':1.5,'C':1}
def val(t): return re.findall(r'\b(A-|B\+|B-|C\+|[ABC])(?![\w+-])',t)
for f in sorted(glob.glob(D+'/report_?.md')):
    R=f[-4]
    for l in open(f):
        m=re.match(r'\|\s*`?([a-z_]+)`?\s*\|(.*)\|\s*$',l)
        if not m or m[1] not in I or 'not graded' in l: continue
        g=val(re.sub(r'\([^)]*\)','',m[2]))
        if g: G[m[1]]=(R,g,m[2].strip())
S=sorted(I,key=lambda i:(min(V[x] for x in G[i][1]),sum(V[x] for x in G[i][1])/len(G[i][1])) if i in G else (0,0))
c={}
for i in S:
    if i in G:
        for x in G[i][1]: c[x]=c.get(x,0)+1
    print(i.ljust(28),*( (G[i][0],G[i][2]) if i in G else ('-','no grade in the tables')))
print(len(G),'events',c)
