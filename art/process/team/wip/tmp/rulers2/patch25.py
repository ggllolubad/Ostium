import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
a=rp.s.index("    DP = []                               # what ran down"); e=rp.s.index("\n",rp.s.index("    b.add(low(add(DP)), 'glass'",a)); rp.s=rp.s[:a]+rp.s[e+1:]
rep("lin = Mesh(S(U * (end(V) - .012) + .006, V, .90, .0035).reshape(-1, 3), F, crease=.3);","lin = add([Mesh(S(U * .150 + .004, V, .90, .0035).reshape(-1, 3), F, crease=.3), Mesh(S(end(V) - .010 - U * .040, V, .84, .0020).reshape(-1, 3), F, crease=.3)]);")
rep("b.leather(lin, ('#8a745a', '#40332a'));","b.leather(lin, ('#7e6a52', '#3a2e26'), shine=.02);")
rep("- hgt(v) - .0012 -","- hgt(v) - .0012 -") if "- hgt(v) - .0012 -" in rp.s else rep("gro = lambda v: -hgt(v) - .0012","gro = lambda v: -hgt(v) - .0007")
rp.done()
