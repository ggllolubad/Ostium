from ed import *
p=W+'firstbreaker.js'; L=open(p).read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith("  f.bone('hand_n'); { const C = lerp(PT, PH")][0]
old='\n'.join(L[i:i+3]); assert 'an old man' in L[i+1], L[i+1][:50]
oldbody=old.replace("  f.bone('hand_n'); {","{",1)
new='''  // the near hand, shut on the pick's haft; drawn before the cuff so that its wrist goes into the sleeve (2026-12-24)
  const KF = require('./kit_fist'), oldHandN = () => %s;
  f.bone('hand_n'); KF.aside(f, () => { const C = lerp(PT, PH, (WN[1] - 56 - PT[1]) / (PH[1] - PT[1])), sk = { h: '#f1f6f8', l: skin.l, b: skin.c, s: skin.d, d: skin.dd }; f.stroke([add(C, [70, -70]), add(C, [60, 0]), add(C, [50, 80])], 40, '#0b0709', { op: 0.5 });
    // an old man's hand after a winter in the ice: tendons, split knuckles gone black, rime in the creases
    KF.grasp(f, WN, C, pa + Math.PI, 148, sk, { side: 'l', el: EN, lk: 3, name: 'firstbreaker n', over: (d, P) => { for (const x of [0.36, 0.12, -0.13, -0.35]) { f.line(P([[x - 0.05, -0.1], [x + 0.03, -0.05], [x - 0.02, 0.0], [x + 0.045, 0.05]]).map(q => [...q, 1]), 3.4, '#4a2a30', { op: 0.85 }); f.stroke(P([[x * 0.5, -0.72], [x * 0.75, -0.44], [x * 0.95, -0.18]]), 4, skin.d, { op: 0.5 }); } } });
    frost([add(C, [-70, -84]), add(C, [-10, -92])], 12, 12, [0.2, 1]); }, 0, 23);''' % oldbody
# hand goes before the forearm block (the comment line above it)
j=[k for k,l in enumerate(L) if l.startswith("  // the forearm was drawn with the sleeve")][0]
L[i:i+3]=["  KF.aside(f, () => 0, oldHandN);   // the old hand's chance numbers, so that everything after it stays as it was"]
L.insert(j,new)
s='\n'.join(L)
a=s.index("  f.bone('hand_f'); { const w = WF;"); b=s.index("\n",a); oh=s[a:b]
s=s[:a]+'''  f.bone('hand_f'); KF.aside(f, () => { const w = WF, sk = { h: '#dfe8ee', l: FA.l, b: FA.c, s: FA.d, d: FA.dd }, H0 = require('./kit_rime2').hand(f, add(w, [2, -64]), Math.PI / 2 + 0.04, 226, sk, { flip: true, relief: {}, sq: 1.32, lk: 3, curls: [0.1, 0.06, 0.08, 0.14], spread: 0.06, thumb: [-0.62, 0.3], nails: '#58606e' });
    H0.tips.forEach((t, i) => icicle(f, add(t, [0, 4]), [34, 46, 28, 40][i], 5)); snowOn(f, [add(w, [-58, -52]), add(w, [-10, -80]), add(w, [46, -62])], 17); }, () => '''+oh.replace("  f.bone('hand_f'); ","",1)+", 29);"+s[b:]
open(p,'w').write(s)
ed('mead_bearer',("EN = [296, 426], WN = [386, 446],","EN = [296, 426], RF = (p, a = 0.36) => { const d = sub(p, [296, 426]); return [296 + d[0] * Math.cos(a) - d[1] * Math.sin(a), 426 + d[0] * Math.sin(a) + d[1] * Math.cos(a)]; }, WN = RF([386, 446]),"),
 ("[326, 404], [346, 420], [372, 428], [394, 432], [396, 460], [372, 470], [336, 466], [300, 458], [272, 446], [262, 420], [256, 384], [246, 356]]","...[[326, 404], [346, 420], [372, 428], [394, 432], [396, 460], [372, 470], [336, 466]].map(p => RF(p)), RF([300, 458], 0.12), [272, 446], [262, 420], [256, 384], [246, 356]]"),
 ("p: [EN, [346, 446], WN]","p: [EN, RF([346, 446]), WN]"),
 ("[[330, 464], [338, 446], [340, 426]], [[360, 468], [366, 450], [366, 432]]","[[330, 464], [338, 446], [340, 426]].map(p => RF(p)), [[360, 468], [366, 450], [366, 432]].map(p => RF(p))"),
 ("hoar([[318, 398], [344, 420], [386, 432]], 8)","hoar([[318, 398], [344, 420], [386, 432]].map(p => RF(p)), 8)"),
 ("[396, 462], [380, 464], [384, 446]]; cloth(cf, [{ p: [[388, 430], [390, 462]]","[396, 462], [380, 464], [384, 446]].map(p => RF(p)); cloth(cf, [{ p: [RF([388, 430]), RF([390, 462])]"),
 ("p => p[1] < 316 || p[0] > 388, { after","p => p[1] < 316 || E.len(sub(p, WN)) < 18, { after"),
 ("  // ---- the near arm over it all\n",'''  // the near hand under the tail of the horn, drawn before the sleeve so that the wrist goes into it (2026-12-24)
  f.bone('hand_n'); require('./kit_fist').aside(f, () => { f.flat([[384, 494], [420, 488], [448, 494], [450, 520], [420, 530], [388, 524]], '#0f0a07', { op: 0.5 });
    require('./kit_fist').grasp(f, WN, [414, 507], -0.04, 45, { h: SKN.h, l: SKN.l, b: SKN.b, s: SKN.s, d: SKN.d }, { side: 'l', el: EN, name: 'mead n', wr: 0.31, lk: 1, over: (d, P) => { f.flat(P([[-0.62, -0.74], [-0.5, -0.94], [-0.42, -0.86], [-0.54, -0.64]]), '#8f5f58', { op: 0.75 }); } }); }, 0);

  // ---- the near arm over it all
'''))
s=open(W+'mead_bearer.js').read()
a=s.index("  f.bone('hand_n');\n  { const w = [398, 448]"); b=s.index("  f.bone('root'); f.flat([[130, 790]")
o=s[a:b]; s=s[:a]+"  require('./kit_fist').aside(f, () => 0, () => "+o.split("\n",1)[1].strip()+");\n"+s[b:]
open(W+'mead_bearer.js','w').write(s)
