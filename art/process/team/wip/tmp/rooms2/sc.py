import sys; sys.path.insert(0,'/home/claude/ostium/art/abbey_mock/ink3')
import table_shop as ts, runpy
o=ts.touch
ts.touch=lambda S,M,im,*a,**k: o(S,M,im,*a,**k) if hasattr(M,'TOP') else im
n=sys.argv.pop(1); import importlib; M=importlib.import_module('table_'+n); ts.main(M,sys.argv[1:])
