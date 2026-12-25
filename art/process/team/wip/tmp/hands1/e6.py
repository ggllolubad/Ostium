from ed import *
ed('kit_fist',("function grasp(f, W, c, ha, s, C, o = {}) {\n  const palm = o.view === 'palm', u = [Math.cos(ha), Math.sin(ha)],","""// a hand for a man of kit_fleet_men / kit_coast2 (hand_n: bar(...)): c the middle of the grip from the wrist, a the bar's angle either way round (the thumb's end is found from o.side and o.view)
function bar(c, a, s, o = {}) { return (f, W, t) => regrasp(f, [W, add(W, c), a, s, { thumb: o.was ?? true }], W, add(W, c), a, s * (o.k || 0.94), { h: t[0], l: t[1], b: t[2], s: t[3], d: t[4] }, Object.assign({ auto: true, lk: s / 44 }, o)); }

function grasp(f, W, c, ha, s, C, o = {}) {
  if (o.auto) { const u0 = [Math.cos(ha), Math.sin(ha)], g = o.el ? sub(W, o.el) : sub(c, W); let v0 = [-u0[1], u0[0]]; const off = dot(sub(c, W), v0) / s; if ((o.out ? dot(o.out, v0) : Math.abs(off) > 0.12 ? off : dot(g, v0)) < 0) v0 = mul(v0, -1); const left = (u0[0] * v0[1] - u0[1] * v0[0] < 0) !== (o.view === 'palm') !== (o.flip !== false); if (left !== (o.side === 'l')) ha += Math.PI; }
  const palm = o.view === 'palm', u = [Math.cos(ha), Math.sin(ha)],"""),
 ("module.exports = { grasp, regrasp,","module.exports = { grasp, regrasp, bar,"),
 ("//   o.thumb: 'over'","//   o.auto: with o.side and o.view given, ha may point either way; the thumb goes to the right end.\n//   o.thumb: 'over'"))
N=lambda el,nm,x='': "{ side: 'l', el: %s, name: '%s'%s }"%(el,nm,x)
F=lambda el,nm,x='': "{ side: 'r', view: 'palm', el: %s, name: '%s'%s }"%(el,nm,x)
G="require('./kit_fist').regrasp"
ed('cragsman',("C.fist(f, W, gF, aP, 52, sk5(t), { lk: 1.15, thumb: true })",G+"(f, [W, gF, aP, 52, { lk: 1.15, thumb: true }], W, gF, aP, 50, sk5(t), "+F('J.EF','cragsman f',', auto: true, lk: 1.15')+")"),
 ("C.fist(f, W, gN, aR, 54, sk5(t), { lk: 1.2, thumb: true })",G+"(f, [W, gN, aR, 54, { lk: 1.2, thumb: true }], W, gN, aR + Math.PI, 50, sk5(t), "+N('J.EN','cragsman n',', lo: 0.2, near: 0.5, lk: 1.2')+")"),
 ("gN = add(J.WN, [-12, -26])","gN = add(J.WN, [-1, -33])"))
ed('drowned_drummer',("C.fist(f, W, gN, aN, 52, sk5(t), { lk: 1.2, thumb: true })",G+"(f, [W, gN, aN, 52, { lk: 1.2, thumb: true }], W, gN, aN, 50, sk5(t), "+N('J.EN','drummer n',', lk: 1.2')+")"),
 ("C.fist(f, W, gF, aF, 50, sk5(t), { lk: 1.2, thumb: true })",G+"(f, [W, gF, aF, 50, { lk: 1.2, thumb: true }], W, gF, aF, 48, sk5(t), "+F('J.EF','drummer f',', lk: 1.2')+")"))
ed('strand_wife',("C.fist(f, W, gF, aH, 88, sk5(t), { lk: 1.9, thumb: true })",G+"(f, [W, gF, aH, 88, { lk: 1.9, thumb: true }], W, gF, aH, 80, sk5(t), "+F('J.EF','strand_wife f',', lo: 0.2, near: 0.5, lk: 1.9')+")"))
ed('wrecker',("A.fist(f, J.WN, grip, 0.1, 47, sk5(C.skin), { lk: 1.12, thumb: false })",G+"(f, [J.WN, grip, 0.1, 47, { lk: 1.12, thumb: false }], J.WN, grip, 0.1, 46, sk5(C.skin), "+N('J.EN','wrecker n',', lo: 0.2, near: 0.5, lk: 1.12')+")"),
 ("A.fist(f, J.WF, add(J.WF, [-3, -17]), cA + Math.PI, 45, sk5(dim(C.skin, 0.16)), { lk: 1.08, thumb: false })",G+"(f, [J.WF, add(J.WF, [-3, -17]), cA + Math.PI, 45, { lk: 1.08, thumb: false }], J.WF, add(J.WF, [-3, -17]), cA, 44, sk5(dim(C.skin, 0.16)), "+F('J.EF','wrecker f',', lk: 1.08')+")"),
 ("grip = add(J.WN, [20, 6])","grip = add(J.WN, [21, 11])"))
s=open(W+'frozen_whaler.js').read(); import re
m=re.search(r"M\.fist\(f, W, (\w+), ([^,]+), 58, sk5\(t\), \{[^}]*\}\)",s); print(m.group(0))
ed('frozen_whaler',(m.group(0),G+"(f, [W, %s, %s, 58, { lk: 1.3, thumb: true }], W, %s, %s, 55, sk5(t), "%(m.group(1),m.group(2),m.group(1),m.group(2))+N('J.EN','whaler n',', auto: true, lk: 1.3')+")"),("palm: false, curls: [0.1, 0.16, 0.24, 0.36]","palm: true, curls: [0.1, 0.16, 0.24, 0.36]"))
ed('deck_hand',("M.fist(f, W, c, a, 56, sk5(t), { lk: 1.25, thumb: true })",G+"(f, [W, c, a, 56, { lk: 1.25, thumb: true }], W, c, a, 53, sk5(t), "+N('J.EN','deck_hand n',', lk: 1.25')+")"),("open(-0.42, 92, { sq: 0.84,","open(-0.42, 92, { sq: 0.84, palm: true,"))
ed('fleet_marine',("M.fist(f, W, gF, A, 54, sk5(t), { lk: 1.2, thumb: true })",G+"(f, [W, gF, A, 54, { lk: 1.2, thumb: true }], W, gF, A, 50, sk5(t), { side: 'r', auto: true, el: J.EF, lk: 1.2, name: 'marine f' })"),
 ("M.fist(f, W, gN, A, 56, sk5(t), { lk: 1.25, thumb: true })",G+"(f, [W, gN, A, 56, { lk: 1.25, thumb: true }], W, gN, A, 52, sk5(t), "+N('J.EN','marine n',', lk: 1.25')+")"))
ed('sailmaker',("M.fist(f, W, [604, 430], 1.5, 54, sk5(t), { lk: 1.2, flip: false, thumb: true })",G+"(f, [W, [604, 430], 1.5, 54, { lk: 1.2, flip: false, thumb: true }], W, [606, 430], 1.5, 51, sk5(t), "+N('J.EN','sailmaker n',', auto: true, lk: 1.2')+")"))
ed('ships_surgeon',("M.fist(f, J.WN, [388, 128], -0.07, 100, sk5(T.skin), { lk: 2.1, flip: false, over: (d, G) => { f.flat(G([[-0.5, -0.5], [0.2, -0.6], [0.5, -0.1], [0.2, 0.1], [-0.4, 0.0]])",G+"(f, [J.WN, [388, 128], -0.07, 100, { lk: 2.1, flip: false }], J.WN, [388, 128], -0.07, 94, sk5(T.skin), { side: 'l', auto: true, el: J.EN, lk: 2.1, name: 'surgeon n', over: (d, G) => { f.flat(G([[-0.5, -0.5], [0.2, -0.6], [0.5, -0.1], [0.2, 0.1], [-0.4, 0.0]])"),
 ("M.hand(f, W, 0.16, 170, sk5(t), { relief: {},","M.hand(f, W, 0.16, 170, sk5(t), { relief: {}, palm: true,"))
ed('obsidian_shieldmaiden',("fist(f, WN, c, Math.atan2(-d[1], -d[0]), 42, SC, { lk: 1.2,",G+"(f, [WN, c, Math.atan2(-d[1], -d[0]), 42, { lk: 1.2 }], WN, c, Math.atan2(-d[1], -d[0]), 41, SC, { side: 'l', auto: true, el: EN, name: 'maiden n', lk: 1.2,"))
ed('rime_thrall',("t = 0.13, c = lerp(A, B, t); fist(f, [352, 370], c, Math.atan2(A[1] - B[1], A[0] - B[0]), 46, SC, { lk: 1.3,","t = 0.215, c = lerp(A, B, t); "+G+"(f, [[352, 370], lerp(A, B, 0.13), Math.atan2(A[1] - B[1], A[0] - B[0]), 46, { lk: 1.3 }], [352, 370], c, Math.atan2(A[1] - B[1], A[0] - B[0]), 44, SC, { side: 'l', auto: true, el: EN, name: 'thrall n', lk: 1.3,"))
ed('the_berserker',("fist(f, WF, [812, 930], 0.2, 78, CC, { lk: 1.9,",G+"(f, [WF, [812, 930], 0.2, 78, { lk: 1.9 }], WF, [812, 930], 0.2, 74, CC, { side: 'r', view: 'palm', el: EF, name: 'berserker f', lk: 1.9,"),
 ("fist(f, WN, [448, 936], -0.12, 82, CI, { lk: 1.95,",G+"(f, [WN, [448, 936], -0.12, 82, { lk: 1.95 }], WN, [448, 936], -0.12, 78, CI, { side: 'l', el: EN, name: 'berserker n', lk: 1.95,"))
ed('the_fire_setter',("fist(f, WF, add(WF, [-5, 12]), Math.PI + 0.42, 38, CI, { lk: 1.1, thumb: true, flip: false })",G+"(f, [WF, add(WF, [-5, 12]), Math.PI + 0.42, 38, { lk: 1.1, thumb: true, flip: false }], WF, add(WF, [-5, 12]), 0.42, 37, CI, "+F('EF','setter f',', lk: 1.1')+")"),
 ("fist(f, WN, c, -0.2 + Math.PI, 40, CH, { lk: 1.1,",G+"(f, [WN, c, -0.2 + Math.PI, 40, { lk: 1.1 }], WN, c, -0.2 + Math.PI, 39, CH, { side: 'l', auto: true, el: EN, name: 'setter n', lk: 1.1,"))
ed('barrow_king',("fist(f, add(WN, [-2, -4]), q(0, 0), sA + Math.PI, 124, { h: SK[0], l: SK[1], b: SK[2], s: SK[3], d: SK[4] }, { lk: 2.8,",G+"(f, [add(WN, [-2, -4]), q(0, 0), sA + Math.PI, 124, { lk: 2.8 }], add(WN, [-2, -4]), q(0, 0), sA, 114, { h: SK[0], l: SK[1], b: SK[2], s: SK[3], d: SK[4] }, { side: 'l', auto: true, el: EN, name: 'king n', lk: 2.8,"))
ed('barrow_draugr',("fist(f, WF, [404, 149], Math.atan2(-38, -256), 41, SC, { lk: 1.1,",G+"(f, [WF, [404, 149], Math.atan2(-38, -256), 41, { lk: 1.1 }], WF, [404, 149], Math.atan2(-38, -256), 39, SC, { side: 'r', view: 'palm', auto: true, el: EF, name: 'draugr f', lk: 1.1,"))
ed('rime_colossus',("fist(f, [956, 592], [990, 612], 1.43, 92, { h: ID[0], l: ID[1], b: ID[2], s: ID[3], d: ID[4] })",G+"(f, [[956, 592], [990, 612], 1.43, 92], [956, 592], [994, 610], 1.43, 94, { h: ID[0], l: ID[1], b: ID[2], s: ID[3], d: ID[4] }, "+F('EF','colossus f',', auto: true, lo: 0.5, near: 0.7')+")"),
 ("fist(f, W, [562, 930], Math.PI, 132, G4, {",G+"(f, [W, [562, 930], Math.PI, 132], W, [562, 930], 0, 126, G4, { side: 'l', el: EN, name: 'colossus n',"))
ed('clock_jack',("Q.fist(f, [206, 266], [228, 254], Math.atan2(-162, -160), 34, {",G+"(f, [[206, 266], [228, 254], Math.atan2(-162, -160), 34], [206, 266], [228, 254], Math.atan2(-162, -160), 36, {"),
 ("b: FL[2], s: FL[3], d: FL[4] });\n","b: FL[2], s: FL[3], d: FL[4] });\n")) if False else None
s=open(W+'clock_jack.js').read()
a="Q.fist(f, [366, 488], [340, 508], 0.25, 30, { h: FL[0], l: FL[1], b: FL[2], s: FL[3], d: FL[4] })"; b="Q.fist(f, [206, 266], [228, 254], Math.atan2(-162, -160), 34, { h: FL[0], l: FL[1], b: FL[2], s: FL[3], d: FL[4] })"
assert a in s and b in s
s=s.replace(a,G+"(f, [[366, 488], [340, 508], 0.25, 30], [362, 484], [342, 507], 0.25, 32, { h: FL[0], l: FL[1], b: FL[2], s: FL[3], d: FL[4] }, { side: 'r', auto: true, el: EF, name: 'jack f' })")
s=s.replace(b,G+"(f, [[206, 266], [228, 254], Math.atan2(-162, -160), 34], [206, 266], [228, 254], Math.atan2(-162, -160), 36, { h: FL[0], l: FL[1], b: FL[2], s: FL[3], d: FL[4] }, "+N('EN','jack n',', auto: true')+")"); open(W+'clock_jack.js','w').write(s)
ed('speculum_bearer',("fist(f, WF, [816, 644], 0.5, 58, SK)",G+"(f, [WF, [816, 644], 0.5, 58], WF, [816, 644], 0.5, 56, SK, "+F('EF','bearer f',', auto: true')+")"),
 ("fist(f, WN, [772, 668], 1.42, 62, SK)",G+"(f, [WN, [772, 668], 1.42, 62], WN, [772, 668], 1.42, 60, SK, "+N('EN','bearer n',', auto: true')+")"))
ed('great_refractor',("fist(f, [268, 394], [262, 366], -1.35, 32, SK, { thumb: true })",G+"(f, [[268, 394], [262, 366], -1.35, 32, { thumb: true }], [268, 394], [262, 366], -0.15, 32, SK, "+F('EF','refractor f',', auto: true')+")"),
 ("fist(f, [268, 494], [290, 494], 0.15 + Math.PI / 2, 33, SK)",G+"(f, [[268, 494], [290, 494], 0.15 + Math.PI / 2, 33], [268, 494], [292, 494], 0.15 + Math.PI / 2, 33, SK, "+N('EN','refractor n',', auto: true')+")"))
ed('hearth_grandmother',("fist(f, J.WN, NC, a, 50, sk5(SK), { lk: 0.9,",G+"(f, [J.WN, NC, a, 50, { lk: 0.9 }], J.WN, NC, a, 47, sk5(SK), { side: 'l', el: J.EN, name: 'grandmother n', lk: 0.9,"))
ed('sledge_hauler',("fist(f, J.WN, c, ha, 42, sk5(SK), { lk: 0.95 })",G+"(f, [J.WN, c, ha, 42, { lk: 0.95 }], J.WN, c, ha, 41, sk5(SK), "+N('J.EN','hauler n',', auto: true, nails: null, lk: 0.95')+")"))
# crowds
B="require('./kit_fist').bar"
def bars(k,*prs): ed(k,*prs)
L=lambda x='': "{ side: 'l'%s }"%x; Rp=lambda x='': "{ side: 'r', view: 'palm'%s }"%x
ed('capstan_gang',("hand_f: onBar([-6, -22], 0.02, 40), hand_n: onBar([-6, -26], 0.02, 42)","hand_f: %s([-6, -22], 0.02, 40, { side: 'l', view: 'palm', was: undefined }), hand_n: %s([-6, -26], 0.06, 42, { side: 'r' })"%(B,B)),
 ("hand_f: onBar([-6, -25], 0.0, 40), hand_n: onBar([-6, -28], 0.0, 42)","hand_f: %s([-7, -24], -0.05, 40, { side: 'l', view: 'palm', tuck: 1.1 }), hand_n: %s([-4, -27], 0.0, 42, { side: 'r', thumb: 'up' })"%(B,B)),
 ("hand_f: onBar([14, -8], -0.42, 40, { thumb: true })","hand_f: %s([14, -8], -0.42, 40, { side: 'r', view: 'palm' })"%B),
 ("M.fist(f, W, F([[-34, 2]])[0], -0.5, 40, sk5(t), { lk: 1 })","require('./kit_fist').regrasp(f, [W, F([[-34, 2]])[0], -0.5, 40, { lk: 1 }], W, F([[-34, 2]])[0], -0.5, 38, sk5(t), { side: 'l', auto: true, name: 'capstan fd n', lk: 1 })"),
 ("hand_f: onBar([4, -26], bA2 + Math.PI, 44), hand_n: onBar([16, -26], bA2 + Math.PI, 46)","hand_f: %s([4, -26], bA2 + Math.PI, 44, { side: 'r', view: 'palm', tuck: 1.08 }), hand_n: %s([16, -26], bA2 + Math.PI, 46, { side: 'l' })"%(B,B)),
 ("hand_f: onBar([2, -22], bA1, 44), hand_n: onBar([12, -26], bA1, 46)","hand_f: %s([2, -22], bA1 + 0.05, 44, { side: 'r', view: 'palm' }), hand_n: %s([12, -26], bA1 - 0.05, 46, { side: 'l', thumb: 'up' })"%(B,B)))
s=open(W+'the_shrouds.js').read()
var=iter([", thumb: 'up'","",", tuck: 1.1","",", thumb: 'up'",""])
s=re.sub(r"hand_n: onBar\((\[[^\]]*\], [\d.]+, \d+)\)",lambda m:"hand_n: %s(%s, { side: 'l'%s })"%(B,m.group(1),next(var)),s)
var2=iter(["",", tuck: 1.1","",", tuck: 0.94","",""])
s=re.sub(r"hand_f: onBar\((\[[^\]]*\], [\d.]+, \d+)\)",lambda m:"hand_f: %s(%s, { side: 'r', view: 'palm'%s })"%(B,m.group(1),next(var2)),s)
m=re.search(r"M\.fist\(f, W, c, -0\.25, 48, sk5\(t\), \{[^}]*\}\)",s); print(m and m.group(0))
if m: s=s.replace(m.group(0),"require('./kit_fist').regrasp(f, [W, c, -0.25, 48, { lk: 1.08, thumb: true }], W, c, -0.25, 46, sk5(t), { side: 'l', auto: true, name: 'shrouds m7 n', lk: 1.08 })")
print('left',s.count('onBar('))
open(W+'the_shrouds.js','w').write(s)
s=open(W+'the_broadside.js').read()
s=s.replace("Q.fist(f, W, c, a, s, sk5(t), Object.assign({ lk: 1.1 }, o));","require('./kit_fist').regrasp(f, [W, c, a, s, { lk: 1.1 }], W, c, a, s * 0.94, sk5(t), Object.assign({ side: 'l', auto: true, lk: 1.1 }, o));")
for a in re.findall(r"Q\.fist\(f, .*?\{ lk: 1\.1[^}]*\}\)",s): print(a)
open(W+'the_broadside.js','w').write(s)
ed('last_prize',("C.onBar([10, 22], 0.05, 44, { thumb: true })",B+"([10, 22], 0.05, 44, { side: 'r', view: 'palm' })"),
 ("C.fist(f, c, g, a, 44, sk5(SD), { lk: 1, thumb: true })","require('./kit_fist').regrasp(f, [c, g, a, 44, { lk: 1, thumb: true }], c, g, a, 42, sk5(SD), { side: 'l', auto: true, el: B, name: 'prize sailor', lk: 1 })"))
