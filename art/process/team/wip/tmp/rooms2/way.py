"""way.py out.jpg table t t t ...: the moments of the way in, small"""
import sys; sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3')
import importlib; from PIL import Image
o,n,*T=sys.argv[1:]; M=importlib.import_module('table_'+n); import table_shop as ts; ts.hidden(M); I=[]
for t in T: S,im=ts.shot(M,float(t),.4,(0,0,1600,1000),True,.15); I.append(Image.fromarray(ts.with_keeper(M,S,im) if float(t)<=M.SWAP else im)); print(t,flush=True)
w,h=I[0].size; a=Image.new('RGB',(w*2,h*((len(I)+1)//2)))
for i,x in enumerate(I): a.paste(x,((i%2)*w,i//2*h))
a.save(o,quality=88)
