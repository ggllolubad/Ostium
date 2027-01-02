#!/usr/bin/env python3
"""sheet.py <out.jpg> <folder> <picture> ...: pictures of a run, two in a row, for a first look (W=980 is one picture's width; <picture> without .jpg)"""
import sys
from PIL import Image
o=sys.argv[1]; B=sys.argv[2]; F=sys.argv[3:]; w=int(__import__("os").environ.get("W","980"))
S=[Image.open(B+'/'+f+'.jpg').convert('RGB') for f in F]; S=[i.resize((w,round(i.height*w/i.width))) for i in S]; h=S[0].height
R=Image.new('RGB',(w*2+6,(h+6)*((len(S)+1)//2)))
for i,x in enumerate(S): R.paste(x,((i%2)*(w+6),(i//2)*(h+6)))
R.save(o,quality=90)
