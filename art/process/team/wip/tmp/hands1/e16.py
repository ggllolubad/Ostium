from ed import *
KF="require('./kit_fist')"
# shared: an open hand for a sailor
ed('kit_fist',("module.exports = { recuff,","// the open hand of kit_fleet_men (hand_n: open(...)), its thumb out of the wrist and the wrist running into the arm\nconst openArm = (a, l = 78, o = {}) => (f, W, t) => openBack(f, W, a, l, { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ was: [W, a, l, { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ relief: {}, lk: l / 72, sq: 0.8, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.8, 0.3], nails: '#4f4a68' }, o.old)], relief: {}, lk: l / 72, sq: 0.8, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.8, 0.3], nails: '#4f4a68', fade: 0.14 }, o));\n\nmodule.exports = { openArm, recuff,"))
ed('the_shrouds',("hand_n: open(1.35, 74)","hand_n: "+KF+".openArm(1.35, 74, { flip: true })"),("hand_f: open(1.2, 72, { flip: true })","hand_f: "+KF+".openArm(1.2, 72, { old: { flip: true }, curls: [0.2, 0.28, 0.4, 0.5] })"),
 ("hand_n: open(1.25, 76)","hand_n: "+KF+".openArm(1.25, 76)"),("hand_f: open(1.3, 74)","hand_f: "+KF+".openArm(1.3, 74, { flip: true, curls: [0.25, 0.32, 0.36, 0.42] })"),("hand_n: open(1.45, 76)","hand_n: "+KF+".openArm(1.45, 76, { curls: [0.45, 0.5, 0.5, 0.62] })"))
# gang
s=open(W+'capstan_gang.js').read()
a="hand_f: "+KF+".bar([14, -8], -0.42, 40, { side: 'r', view: 'palm' })"; assert a in s
s=s.replace(a,"hand_f: (f_, W, t) => "+KF+".regrasp(f, [W, add(W, [14, -8]), -0.42, 40, { thumb: true, lk: 40 / 44 }], [989, 398], [1001, 371], -0.42, 38, sk5(t), { side: 'r', view: 'palm', auto: true, el: [972, 462], lk: 0.9, name: 'fiddler f', near: 0.5, fade: 0 })")
i=s.index("hand_f: "+KF+".bar([2, -22], bA1 + 0.05, 44,"); e=s.index("})",i)+2; c=s[i+len("hand_f: "):e]
s=s[:i]+"hand_f: (f_, W, t) => { "+c+"(f, W, t); "+KF+".recuff(f, 'g4_forearm_f', [1171, 814], [-14, -50], 30, 17, dim(T.navy, 0.24)); }"+s[e:]
open(W+'capstan_gang.js','w').write(s)
# climber
ed('the_broadside',("    const armb = (S, El, W_, s, t) => {","    // the spreader he hangs from is longer than the others: both hands lie on it (2026-12-24)\n    "+KF+".aside(f, () => { f.bone('ladder'); const a = [1590, 653], e = [1428, 766]; f.flat(Zp([add(a, [-3, 9]), add(e, [-3, 9]), add(e, [-6, 24]), add(a, [-6, 24])]), '#06070b', { op: 0.5 }); f.part(Zp([a, e, add(e, [-1, 15]), add(a, [-1, 15])]), { fill: T.oak[2], shadow: T.oak[4], light: T.oak[0], shade: 0.35, maxShade: 4, inkW: 1.8, inkHeavy: 3.6, hatch: false, cast: false }); for (const t of [0.12, 0.5, 0.8]) f.line([add(lerp(a, e, t), [0, 5]), add(lerp(a, e, t + 0.14), [0, 7])], 1.4, T.oak[4], { op: 0.7 }); }, 0);\n    const armb = (S, El, W_, s, t) => {"),
 ("W_, add(W_, [6, -28]), 0.02, 47, sk5(SK), {","W_, s === 'n' ? [1465, 748] : [1553, 687], -0.609, 45, sk5(SK), {"),
 ("EN = X(-62, -118), WN = X(-26, -186), EF = X(108, -132), WF = X(66, -206)","EN = X(-62, -116), WN = X(-30, -166), EF = X(108, -134), WF = X(78, -220)"))
