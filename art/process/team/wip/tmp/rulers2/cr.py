import sys
from PIL import Image
# cr.py shot sheet idx -> z<idx>.jpg (thing only)
s,k,ii=sys.argv[1],sys.argv[2],sys.argv[3:]
q=Image.open(f'/home/claude/ostium/art/process/shots/{s}/{k}_full.jpg'); W,H=q.size; n=3; r=-(-int(6)//3)
w,h=2880,1560
for i in map(int,ii):
    c=q.crop((i%3*w+w//3,i//3*h,(i%3+1)*w,(i//3+1)*h)); c.save(f'/home/claude/team/tmp/rulers2/z{k}{i}.jpg',quality=90)
