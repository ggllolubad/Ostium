from ed import *
ed('horologist',("f.line([[638, 789], [656, 790]], 8, INK); f.line([[639, 789], [655, 790]], 4.4, BR[1])","f.line([[640, 788], [655, 788]], 7, INK); f.line([[641, 788], [654, 788]], 3.8, BR[1])"))
ed('frost_selkie',("sk5(dim(SK, 0.06)), { side: 'r'","sk5(dim(SK, 0.12)), { side: 'r'"))
ed('mead_bearer',("[[384, 494], [420, 488], [448, 494], [450, 520], [420, 530], [388, 524]]","[[384, 494], [420, 490], [448, 494], [449, 512], [420, 517], [388, 514]]"))
s=open(W+'stopped_pilgrim.js').read(); i=s.index("hand(f, WF"); print(s[i-30:i+260])
s=open(W+'icewed_captain.js').read(); i=s.index("name: 'captain f' });"); 
s=s.replace("name: 'captain f' });","name: 'captain f' }); require('./kit_fist').aside(f, () => { f.bone('forearm_f'); M.F2.cuff ? 0 : 0; M.cuff(f, add(W, mul(norm(sub(W, J.EF)), -26)), norm(sub(W, J.EF)), 47, 30, dim(BL, 0.24), { tex: ['weave', 0.18], pen: 1.4, step: 3.2 }); f.bone('hand_f'); }, 0);").replace("M.F2.cuff ? 0 : 0; ","")
open(W+'icewed_captain.js','w').write(s)
s=open(W+'firstbreaker.js').read()
a=s.index("KF.grasp(f, add(w, [4, -74])"); 
s=s.replace("KF.grasp(f, add(w, [4, -74]), add(w, [2, 14]), Math.PI - 0.05, 146, sk, { side: 'r', el: EF,","KF.grasp(f, add(w, [-8, -66]), add(w, [2, 14]), Math.PI - 0.05, 146, sk, { side: 'r', near: 0.5, el: EF,")
a=s.index("snowOn(f, [add(w, [-60, -92])"); b=s.index("], 22);",a)+7
s=s[:a]+"""{ const d = E.norm(sub(WF, EF)), n = [-d[1], d[0]], at = (t, v) => add(add(w, [6, 6]), add(mul(d, t), mul(n, v))), ft = D.pal('#4b505e', { d: '#2b3040', dd: '#161a26', l: '#838d9c' }); f.bone('forearm_f'); f.part([at(-146, 74), at(-132, 80), at(-98, 74), at(-90, 66), at(-88, 0), at(-92, -66), at(-100, -74), at(-134, -78), at(-146, -72)], D.cloth(f, ft, { inkW: 2.2, inkHeavy: 4, maxShade: 24 })); for (const v of [-44, -6, 34]) T2.fold(f, [at(-138, v), at(-116, v + 7), at(-94, v - 2)], 13, ft.c); snowOn(f, [at(-104, 76), at(-130, 80), at(-146, 40), at(-146, 0)].sort((p, q) => p[0] - q[0]), 15); f.bone('hand_f'); }"""+s[b:]
open(W+'firstbreaker.js','w').write(s)
