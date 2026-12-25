from ed import *
import re
s=open(W+'kit_fist.js').read()
s=s.replace("module.exports = { openBack,","""// the sleeve's rolled cuff drawn once more, over the wrist (kit_fleet2's cuff, on the forearm's bone): e its middle, d down the arm, r half its breadth, h its height.
function recuff(f, bone, e, d, r, h, t, o = {}) { aside(f, () => { const b = f.marks[f.marks.length - 1].bone; f.bone(bone); require('./kit_fleet2').cuff(f, e, norm(d), r, h, t, Object.assign({ tex: ['weave', 0.3], pen: 1.15, step: 3 }, o)); f.bone(b); }, 0, Math.round(e[0] + e[1])); }

module.exports = { recuff, openBack,""")
# open palms: a mouth too
s=s.replace("  if (o.fade) ending(f, m0, add(W, [0, 0]), A[1], L, {","  if (o.mouth) ending(f, m0, W, A[1], L * 0.5, { mouth: o.mouth, bow: o.bow, wr: 0.3 }); else if (o.fade) ending(f, m0, add(W, [0, 0]), A[1], L, {")
open(W+'kit_fist.js','w').write(s)
KF="require('./kit_fist')"
# mouth at the middle of the cuff, cuff over it
def m(E_,W_,ro,r): return "((e, d) => [[e[0] - d[1] * %s, e[1] + d[0] * %s], [e[0] + d[1] * %s, e[1] - d[0] * %s]])(lerp(%s, W, %s), norm(sub(W, %s)))"%(r,r,r,r,E_,ro,E_)
def setm(k,name,E_,ro,r):
    s=open(W+k+'.js').read(); i=s.index("name: '%s'"%name); j=s.index("mouth: [[",i); e=s.index("]]",j)+2; s=s[:j]+"bow: 0, mouth: "+m(E_,'W',ro,r)+s[e:]; open(W+k+'.js','w').write(s)
def cuffcall(bone,E_,ro,r,h,t): return " %s.recuff(f, '%s', lerp(%s, W, %s), sub(W, %s), %s, %s, %s);"%(KF,bone,E_,ro,E_,r,h,t)
# deck hand: roll .72, k 1.2, far t = dim(navy, .24); cuff r 29 k, h 16 k
s=open(W+'deck_hand.js').read()
i=s.index("hand_f: (f_, W, t) => require('./kit_fist').openPalm("); e=s.index("}), late",i)+2; call=s[i+len("hand_f: (f_, W, t) => "):e]
call=call.replace("{ relief: {},","{ bow: 0, mouth: "+m('J.EF','W',0.72,40)+", relief: {},").replace("[0.16, 0.2, 0.26, 0.4]","[0.12, 0.3, 0.2, 0.46]")
s=s[:i]+"hand_f: (f_, W, t) => { "+call+";"+cuffcall('forearm_f','J.EF',0.72,29*1.2,16*1.2,'dim(T.navy, 0.24)')+" }"+s[e:]; open(W+'deck_hand.js','w').write(s)
setm('deck_hand','deck_hand n','J.EN',0.72,40)
s=open(W+'deck_hand.js').read(); i=s.index("name: 'deck_hand n'"); j=s.index("});",i)+3; s=s[:j]+cuffcall('forearm_n','J.EN',0.72,29*1.2,16*1.2,'T.navy')+s[j:]; open(W+'deck_hand.js','w').write(s)
# whaler f: roll .86
s=open(W+'frozen_whaler.js').read()
i=s.index("hand_f: (f_, W, t) => require('./kit_fist').openPalm("); e=s.index("}), late",i)+2; call=s[i+len("hand_f: (f_, W, t) => "):e]
call=call.replace("-0.24, 92,","-0.2, 108,").replace("lk: 92 / 72","was: [W, -0.24, 92, sk5(t), { relief: {}, lk: 92 / 72, sq: 0.8, curls: [0.1, 0.16, 0.24, 0.36], cdir: 1, spread: 0.12, thumb: [-0.7, 0.25], nails: '#4f4a68' }], bow: 0, mouth: "+m('J.EF','W',0.86,40)+", lk: 1.3",1).replace("curls: [0.1, 0.16, 0.24, 0.36], cdir: 1, spread: 0.12, thumb: [-0.7, 0.25] })","curls: [0.08, 0.14, 0.62, 0.3], cdir: 1, spread: 0.17, thumb: [-0.86, 0.3] })")
s=s[:i]+"hand_f: (f_, W, t) => { "+call+";"+cuffcall('forearm_f','J.EF',0.86,25*1.22,16*1.22,'dim(WL, 0.24)')+" }"+s[e:]; open(W+'frozen_whaler.js','w').write(s)
# marine f: roll .86, cuff RD
s=open(W+'fleet_marine.js').read(); i=s.index("name: 'marine f'"); j=s.index("mouth: [[",i); e=s.index("]]",j)+2; s=s[:j]+"bow: 0, mouth: "+m('J.EF','W',0.86,40)+s[e:]
a=s.index("hand_f: (f_, W, t) => ",0); b=s.index("}), hand_n",a)+2; s=s[:a]+"hand_f: (f_, W, t) => { "+s[a+len("hand_f: (f_, W, t) => "):b]+";"+cuffcall('forearm_f','J.EF',0.86,25*1.2,16*1.2,'RD')+" }"+s[b:]; open(W+'fleet_marine.js','w').write(s)
# drummer n: roll .8, k 1.16 aw .8, cuffT slateD
setm('drowned_drummer','drummer n','J.EN',0.8,34)
s=open(W+'drowned_drummer.js').read(); i=s.index("name: 'drummer n'"); j=s.index("});",i)+3; s=s[:j]+cuffcall('forearm_n','J.EN',0.8,29*1.16*0.8,16*1.16,'T.slateD')+s[j:]; open(W+'drowned_drummer.js','w').write(s)
# maiden: up into the bracer
ed('obsidian_shieldmaiden',("mouth: [[267.7, 437.0], [236.1, 458.0]]","near: 0.95, mouth: [[263, 429.5], [230, 451.5]]"))
# jotun
ed('jotun_thane',("back: 0.4,","back: 0.4, arm: 0.95,"),("[934, 760], [934, 850], [868, 856], [854, 780]","[936, 760], [942, 852], [861, 858], [854, 780]"))
# refractor f: a black cuff as on the near arm
s=open(W+'great_refractor.js').read(); i=s.index("name: 'refractor f'"); j=s.index("mouth: [[",i); e=s.index("]]",j)+2; s=s[:j]+"bow: 0, mouth: [[292, 401], [252, 403]]"+s[e:]; j=s.index("});",i)+3
s=s[:j]+" f.bone('forearm_f'); require('./kit_fist').aside(f, () => man([[249, 393], [270, 389], [291, 391], [293, 408], [271, 413], [250, 410]], [{ p: [[250, 401], [292, 400]], r: [11, 11], h: 1 }], T.black.map(c => mix(c, '#141a24', 0.15)), null), 0); f.bone('hand_f');"+s[j:]; open(W+'great_refractor.js','w').write(s)
ed('ships_surgeon',("sub(W, J.EF), 36, [33, 31, 32], t, { step: 3 })","sub(W, J.EF), 36, [27, 25, 25], t, { step: 3 })"))
ed('wrecker',("grip = add(J.WN, [21, 11])","grip = add(J.WN, [24, 4])"),("J.WN, grip, 0.1, 46, sk5(C.skin)","J.WN, grip, -0.24, 46, sk5(C.skin)"))
s=open(W+'mead_bearer.js').read(); n=s.count("'#0f0a07', { op: 0.9 }"); s=s.replace("'#0f0a07', { op: 0.9 }","'#0f0a07', { op: 0.5 }"); print('mead',n); open(W+'mead_bearer.js','w').write(s)
ed('capstan_gang',("bA1 - 0.05, 46, { old: [[12, -26], bA1, 46], side: 'l', thumb: 'up' }","bA1 - 0.05, 46, { old: [[12, -26], bA1, 46], side: 'l' }"))
# clock jack: thumb over the haft
s=open(W+'clock_jack.js').read(); i=s.index("name: 'jack n'"); print(s[i-250:i+120])
# shrouds
s=open(W+'the_shrouds.js').read()
for a,b in [("EN: [790, 836], WN: [812, 752]","EN: [788, 826], WN: [810, 730]"),("EF: [1432, 1206], WF: [1414, 1120]","EF: [1430, 1176], WF: [1412, 1080]"),("EN: [1592, 1470], WN: [1618, 1388], EF: [1748, 1452], WF: [1716, 1376]","EN: [1590, 1452], WN: [1616, 1343], EF: [1748, 1452], WF: [1690, 1369]")]:
    assert s.count(a)==1; s=s.replace(a,b)
i=s.index("'m6'"); j=s.index("hand_f: require('./kit_fist').bar(",i); e=s.index("})",j)+2; print(s[j:e]); s=s[:j]+"hand_f: require('./kit_fist').bar([-6, -29], Math.atan2(-0.78, -0.62), 46, { old: [[4, -26], 0, 46], side: 'r', view: 'palm', lo: 0.2, near: 0.5 })"+s[e:]
open(W+'the_shrouds.js','w').write(s)
# the pen
s=open(W+'ephemeris_clerk.js').read()
s=s.replace("const a = [434, 380], b = [496, 238],","const a = [459, 365], b = [482, 212],")
a=s.index("  fin([[418, 366]"); b=s.index("  const W = [398, 372], q",a)
s=s[:a]+"""  fin([[418, 362], [440, 368], [455, 369]], [5.6, 5, 3.8], [[451, 366], [457, 366.4], [459, 369], [456, 371.6], [451, 371]]);   // the thumb's end, on the far side of the pen
  { const a = [455, 390], b = [462.4, 342], c = [456.6, 380]; f.line([c, b], 3.4, INK); f.line([c, b], 1.7, '#d8ceb0'); f.part([add(c, [-2, 0]), add(c, [2.2, 0.4]), [...a, 1]], { fill: '#2a2630', shade: 0.2, inkW: 1, inkHeavy: 1.4, hatch: false, cast: false }); }
  fin([[423, 347], [446, 343], [458, 360]], [5.4, 5, 3.6], [[455, 353], [459, 355], [461, 361], [458, 363], [455, 359]]); fin([[420, 352], [439, 353], [450, 370]], [5.5, 5, 3.7]); fin([[414, 358], [429, 363], [423, 377]], [5.4, 5, 4]); fin([[408, 364], [420, 371], [409, 381]], [5, 4.6, 3.8]);
"""+s[b:]
open(W+'ephemeris_clerk.js','w').write(s)
