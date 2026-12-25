from ed import *
s=open(W+'kit_fist.js').read()
a=s.index("B = [[-0.05, -0.1], [0.05, -0.17]"); b=s.index(", pw = H.F(P1)",a)
s=s[:a]+"tE = lerp(t1, t2, 0.6), eO = (t, u0, u1, r) => { const e = norm(sub(u1, u0)); return [t[0] + e[1] * r, t[1] - e[0] * r / Math.max(0.8, sq)]; }, wb = [0.3, -0.2], P1 = [[-0.05, -0.1], [0.05, -0.165], eO(t1, t0, t2, 0.096), eO(tE, t1, t2, 0.082), tE, eO(tE, t1, t2, -0.074), [(tE[0] + wb[0]) / 2 - 0.015, (tE[1] + 0.074 + wb[1]) / 2 + 0.005], wb, [0.27, -0.12], [0.18, -0.07], [0.04, -0.05]]"+s[b:]
a=s.index("{ p: H.F([[0.0, -0.06], t1, t2]), r: [0.12, 0.1, 0.075]"); s=s.replace("{ p: H.F([[0.0, -0.06], t1, t2]), r: [0.12, 0.1, 0.075]","{ p: H.F([[0.0, -0.06], t1, t2]), r: [0.12, 0.1, 0.08]")
a=s.index("return !(q[1] < -0.165 && q[0] > 0.03"); b=s.index("}, 1.2 * sk, 2.2 * sk); }",a)
s=s[:a]+"const outer = q[1] < -0.15 && q[0] > 0.02 && q[1] < t0[1] + (t1[1] - 0.05 - t0[1]) * Math.min(1, (q[0] - t0[0]) / (t1[0] - t0[0])) - 0.02, web = q[0] > 0.24 && q[1] > tE[1] + 0.05 && q[1] < -0.185; return !(outer || web) || E.len(sub(p, H.F([tE])[0])) < 0.09 * L; "+s[b:]
# longer thumb when webbed (openBack only)
i=s.index("function openBack("); j=s.index("t3 = go(t2, 0.12, ta + tb * 2)",i); s=s[:j]+"t3 = go(t2, o.web ? 0.165 : 0.12, ta + tb * 2)"+s[j+len("t3 = go(t2, 0.12, ta + tb * 2)"):]
s=s.replace("thumb: [-0.62, 0.24], web: true","thumb: [-0.74, 0.24], web: true"); open(W+'kit_fist.js','w').write(s)
s=open(W+'the_broadside.js').read(); i=s.index("openBack(f, W, -0.6, 84,"); e=s.index("})",i)+2; c=s[i:e]; print(c)
s=s[:i]+c.replace("fade: 0.1, ","")+", require('./kit_foefixD').seam(f, W, [0.8, -0.6], 20, [15.5, 12, 10], t, { step: 2.4 })"+s[e:]; k=s.rfind("nearHand: (W, t) => ",0,i); print(s[k:i][:80])
s=s[:k]+"nearHand: (W, t) => ("+s[k+len("nearHand: (W, t) => "):]
i=s.index("[15.5, 12, 10], t, { step: 2.4 })")+len("[15.5, 12, 10], t, { step: 2.4 })"); s=s[:i]+")"+s[i:]
open(W+'the_broadside.js','w').write(s)
