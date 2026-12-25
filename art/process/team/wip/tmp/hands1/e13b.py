from ed import *
s=open(W+'gravedigger.js').read()
s=s.replace("WF = add(CF, [-35, 22])","WF0 = add(CF, [-40, 6]), WF = add(CF, [-35, 22])").replace("EF = B.ik(SF, WF, 86, 84, 1),","EF = B.ik(SF, WF, 86, 84, 1), EF0 = B.ik(SF, WF0, 86, 84, 1),")
s=s.replace("  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.26), [58, 54, 50, 50, 46], tnF, ['upperarm_f', 'forearm_f'], { full: 0.5 });\n  B.bare(f, EF, WF, [22, 25, 19, 14], skF, 'forearm_f', tnF, { cu: 0.24 });","  { const far = (EF, WF) => { F3.sleeve(f, SF, EF, lerp(EF, WF, 0.26), [58, 54, 50, 50, 46], tnF, ['upperarm_f', 'forearm_f'], { full: 0.5 });\n  B.bare(f, EF, WF, [22, 25, 19, 14], skF, 'forearm_f', tnF, { cu: 0.24 }); }; require('./kit_fist').aside(f, () => far(EF, WF), () => far(EF0, WF0)); }")
s=s.replace("clasp(f, CF, sa + Math.PI, WF, 48,","clasp(f, CF, sa + Math.PI, WF0, 48,"); assert s.count('WF0')==5,s.count('WF0'); open(W+'gravedigger.js','w').write(s)
s=open(W+'the_swollen.js').read(); s=s.replace("F2.grip(f, CF, 1.17 + Math.PI","F2.grip(f, [452, 534], 1.17 + Math.PI"); open(W+'the_swollen.js','w').write(s)
s=open(W+'barrow_king.js').read(); i=s.index("    G.form([q(53, -76)"); e=s.index("\n",i); new=s[i:e]
o=open('orig/barrow_king.js').read(); k=o.index("    G.form([q(46, -74)"); old=o[k:o.index("\n",k)]
assert old.count(';')<12
s=s[:i]+"    require('./kit_fist').aside(f, () => { "+new.strip()+" }, () => { "+old.strip()+" });"+s[e:]; open(W+'barrow_king.js','w').write(s)
