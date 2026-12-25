import sys,shutil,os
# in.py "<title>" name:piece=desc ...
P='/home/claude/team/review/pics/'; o=['','## rulers1, '+sys.argv[1]+' (kind: things, mark B+)','Each picture: the thing on the floor of the fight beside its ruler, below it the same thing as a trophy from four sides (drawn at 2.6 a point; 1:1).']
for a in sys.argv[2:]:
    k,d=a.split('=',1); n,p=k.split(':'); s=f'/home/claude/ostium/art/process/shots/{n}/{p}.jpg'; t=f'{P}rulers1_{p}.jpg'; shutil.copy(s,t); o.append(f'- {t} : {d}')
open('/home/claude/team/review/inbox.md','a').write('\n'.join(o)+'\n')
