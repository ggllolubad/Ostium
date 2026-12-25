from ed import *
import re
ed('kit_fist',("() => Q.fist(f, was[0], was[1], was[2], was[3], C, was[4] || {})","() => Q.fist(f, was[0], was[1], was[2], was[3], C, Object.assign(o.over ? { over: o.over } : {}, was[4]))"))
s=open(W+'kit_fist.js').read(); assert s.count("() => Q.hand(f, W, ang, L, C, o)")==2
s=s.replace("() => Q.hand(f, W, ang, L, C, o)","() => o.was ? Q.hand(f, ...o.was) : Q.hand(f, W, ang, L, C, o)"); open(W+'kit_fist.js','w').write(s)
ed('horologist',("[[852, 414], [866, 368], -0.32, 52, {}]","[[852, 414], [866, 368], -0.32, 52, { over: (d, G) => burn(G([[-0.3, -0.3]])[0], 0.9, 54, 3.4, { dep: 1, in: null }) }]"),
 ("[[612, 784], [650, 756], 0.02, 58, {}]","[[612, 784], [650, 756], 0.02, 58, { over: (d, G) => burn(G([[0.2, -0.35]])[0], 2.2, 56, 3.4, { dep: 1, in: null }) }]"))
ed('steam_wraith',("add(WN, [3, 0]), -0.2, 88, C, { fade: 0.07,","add(WN, [3, 0]), -0.2, 88, C, { was: [WN, -0.2, 88, C, { relief: {}, palm: true, flip: false, spread: 0.2, curls: [0.34, 0.3, 0.26, 0.3], cdir: -1, thumb: [-0.9, 0.3], sq: 0.72 }], fade: 0.07,"))
s=open(W+'gravedigger.js').read()
s=s.replace("WF = add(CF, [-35, 22])","WF0 = add(CF, [-40, 6]), WF = add(CF, [-35, 22])").replace("EF = B.ik(SF, WF, 86, 84, 1),","EF = B.ik(SF, WF, 86, 84, 1), EF0 = B.ik(SF, WF0, 86, 84, 1),")
s=s.replace("  F3.sleeve(f, SF, EF, lerp(EF, WF, 0.26), [58, 54, 50, 50, 46], tnF, ['upperarm_f', 'forearm_f'], { full: 0.5 });\n  B.bare(f, EF, WF, [22, 25, 19, 14], skF, 'forearm_f', tnF, { cu: 0.24 });","  { const far = (EF, WF) => { F3.sleeve(f, SF, EF, lerp(EF, WF, 0.26), [58, 54, 50, 50, 46], tnF, ['upperarm_f', 'forearm_f'], { full: 0.5 });\n  B.bare(f, EF, WF, [22, 25, 19, 14], skF, 'forearm_f', tnF, { cu: 0.24 }); }; require('./kit_fist').aside(f, () => far(EF, WF), () => far(EF0, WF0)); }")
s=s.replace("clasp(f, CF, sa + Math.PI, WF, 48,","clasp(f, CF, sa + Math.PI, WF0, 48,"); assert s.count('WF0')==7,s.count('WF0'); open(W+'gravedigger.js','w').write(s)
s=open(W+'the_swollen.js').read(); s=s.replace("F2.grip(f, CF, 1.17 + Math.PI","F2.grip(f, [452, 534], 1.17 + Math.PI"); open(W+'the_swollen.js','w').write(s)
s=open(W+'barrow_king.js').read(); i=s.index("    G.form([q(53, -76)"); e=s.index("\n",i); new=s[i:e]
o=open('orig/barrow_king.js').read(); k=o.index("    G.form([q(46, -74)"); old=o[k:o.index("\n",k)]
assert old.count(';')<12
s=s[:i]+"    require('./kit_fist').aside(f, () => { "+new.strip()+" }, () => { "+old.strip()+" });"+s[e:]; open(W+'barrow_king.js','w').write(s)
