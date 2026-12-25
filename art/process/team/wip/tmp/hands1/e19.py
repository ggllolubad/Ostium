from ed import *
KF="require('./kit_fist')"
s=open(W+'kit_fist.js').read()
s=s.replace("module.exports = { openArm,","""// draw() may move joints: it gets the n chance numbers the old drawing used up (counted once in the old script) and own ones beyond that; afterwards the figure goes on where it did before.
function pin(f, n, draw) { const r = f.r, buf = Array.from({ length: n }, () => r()); let i = 0, s = 2463534242; f.r = () => { if (i < n) return buf[i++]; s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; try { return draw(); } finally { f.r = r; } }

module.exports = { pin, openArm,""",1)
# the web between thumb and hand
a="  f.out.push(...rest); if (o.fade) ending(f, m0, W, A[1], L, {"; assert s.count(a)==1
s=s.replace(a,"""  f.out.push(...rest);
  if (o.web) { // the ball of the thumb and the web to the first finger: one skin with the back of the hand, inked only from the web down and along its outer side
    const g = o.flip ? -1 : 1, Lc = p => { const d = sub(p, W), c = Math.cos(-ang), n = Math.sin(-ang); return [(d[0] * c - d[1] * n) / L, (d[0] * n + d[1] * c) / (L * sq) * g]; }, B = [[-0.05, -0.1], [0.05, -0.17], ...[t1, t2].map((t, i) => { const e = norm(sub(i ? t3 : t2, i ? t1 : t0)); return [t[0] + e[1] * [0.105, 0.088][i], t[1] - e[0] * [0.105, 0.088][i]]; })], w0 = lerp(t1, t2, 0.92), wb = [Math.max(w0[0] + 0.03, 0.37), -0.2], P1 = [...B, [t2[0] + 0.02, t2[1] + 0.02], [w0[0] + 0.03, (w0[1] + wb[1]) / 2 + 0.03], wb, [0.34, -0.12], [0.2, -0.07], [0.04, -0.05]], pw = H.F(P1), dw = f.part(pw, look());
    relief(f, dw, E.bbox(pw), [{ p: H.F([[0.0, -0.06], t1, t2]), r: [0.12, 0.1, 0.075].map(x => x * L), h: 0.9 }, { p: H.F([[0.05, 0], [0.4, -0.1]]), r: [0.16 * L, 0.16 * L], h: 0.62 }], [C.h, C.l, C.b, C.s, C.d], { step: Math.max(1.2, L / 100), soft: 5, th: [0.92, 0.73, 0.43, 0.17], hatch: Math.max(5, L / 26), hw: 1.3 * sk, hl: L / 14, noise: 0.03 });
    edges(f, dense(pw, 3), p => { const q = Lc(p); return !(q[1] < -0.165 && q[0] > 0.03 && (q[1] < t1[1] - 0.05 || q[0] > w0[0] + 0.0)) || E.len(sub(p, H.F([t2])[0])) < 0.085 * L; }, 1.2 * sk, 2.2 * sk); }
  if (o.fade) ending(f, m0, W, A[1], L, {""")
s=s.replace("thumb: [-0.8, 0.3], nails: '#4f4a68' }, o)); aside(f, () => require('./kit_foefixD').seam","thumb: [-0.62, 0.24], web: true, nails: '#4f4a68' }, o)); aside(f, () => require('./kit_foefixD').seam")
open(W+'kit_fist.js','w').write(s); assert "web: true" in s
s=open(W+'the_shrouds.js').read()
for m,n in [('m4',7572),('m5',7257),('m6',3665)]:
    a="sailor(f, '%s'"%m; assert s.count(a)==1; s=s.replace(a,"sailorP(f, '%s'"%m)
i=s.index("const { E, INK"); s=s[:i]+"const PINS = { m4: 7572, m5: 7257, m6: 3665 }, sailorP = (f, id, J, o) => "+KF+".pin(f, PINS[id], () => M.sailor(f, id, J, o));   // their arms were moved to the ropes (2026-12-24)\n"+s[i:]
open(W+'the_shrouds.js','w').write(s)
s=open(W+'the_broadside.js').read()
def one(a,b):
    global s; assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
one("const man = (id, at, o) =>","const man0 = (id, at, o) =>")
one("  const kerchief = (","  const PINS = { g4: 4737, g3: 4538, g2: 6471, g1: 6218 }, man = (id, at, o) => "+KF+".pin(f, PINS[id], () => man0(id, at, o));\n  const kerchief = (")
one("armb(SF, EF, WF, 'f', dim(J, 0.2));",KF+".pin(f, 977, () => armb(SF, EF, WF, 'f', dim(J, 0.2)));")
one("armb(SN, EN, WN, 'n', J);",KF+".pin(f, 774, () => armb(SN, EN, WN, 'n', J));")
# boy
one("EN: [-62, -98], WN: [-4, -176], EF: [118, -112]","EN: [-62, -98], WN: [22, -160], EF: [118, -112]")
one("openBack(f, W, -0.86, 84,","openBack(f, W, -0.6, 84,")
# rammer: far forearm comes from below, hand under the shaft
one("EF: [120, -96], WF: sub(add(g2, [-14, -38]), at)","EF: [62, 26], WF: sub(add(g2, [-25, 31]), at)")
i=s.index("add(g2, [-14, -38]), g2, a, 46,"); e=s.index("})",i)+2; print(s[i:e])
s=s[:i]+"add(g2, [-25, 31]), g2, a, 46, sk5(dim(T.skin, 0.15)), { side: 'r', view: 'palm', auto: true, el: add(at, [62, 26]), lk: 1.1, name: 'broadside g1 f' })"+s[e:]
open(W+'the_broadside.js','w').write(s)
