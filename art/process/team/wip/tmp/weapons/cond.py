import sys
from PIL import Image
# cond.py out cols file... : columns 0,3,5 of every motion, cut close, rows of `per`
out=sys.argv[1];per=int(sys.argv[2]);R=[]
for f in sys.argv[3:]:
    i=Image.open(f'poses2/{f}.jpg');n=i.height//420;T=[]
    for r in range(n):
        for c in (0,3,5): T.append(i.crop((c*430+30,r*420+20,c*430+380,r*420+415)))
    rows=-(-len(T)//per);o=Image.new('RGB',(per*350,rows*395),(60,60,60))
    for k,t in enumerate(T):o.paste(t,((k%per)*350,(k//per)*395))
    R.append(o)
o=Image.new('RGB',(per*350,sum(r.height for r in R)));y=0
for r in R:o.paste(r,(0,y));y+=r.height
s=min(1,2560/o.width,2560/o.height);o.resize((int(o.width*s),int(o.height*s)),Image.LANCZOS).save(out,quality=88);print(o.size,s)
