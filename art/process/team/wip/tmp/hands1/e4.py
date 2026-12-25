from ed import *
s=open(W+'firstbreaker.js').read()
a=s.index("H0 = require('./kit_rime2').hand(f"); b=s.index("snowOn(f, [add(w, [-58, -52])",a)
s=s[:a]+'''P = KF.grasp(f, add(w, [4, -74]), add(w, [2, 14]), Math.PI - 0.05, 146, sk, { side: 'r', el: EF, lk: 3, wr: 0.36, tuck: 2.15, thumb: 'up', nails: '#58606e', name: 'firstbreaker f' });
    [0.37, 0.125, -0.12, -0.352].forEach((x, i) => { const t = [0.86, 1.01, 0.945, 0.75][i]; f.part(P([[x - 0.075, t - 0.17], [x, t - 0.2], [x + 0.075, t - 0.17], [x + 0.07, t], [x, t + 0.055], [x - 0.07, t]]), { fill: '#58606e', shadow: '#252b38', light: '#a5afbb', shade: 0.4, inkW: 1.6, inkHeavy: 2.4, cast: false, hatch: false }); icicle(f, P([[x, t + 0.03]])[0], [34, 46, 28, 40][i], 5); }); '''+s[b:]
s=s.replace("""[x - 0.05, -0.1], [x + 0.03, -0.05], [x - 0.02, 0.0], [x + 0.045, 0.05]]).map(q => [...q, 1]), 3.4, '#4a2a30', { op: 0.85 })""","""[x - 0.045, -0.02 + x * 0.05], [x - 0.01, 0.005], [x + 0.015, -0.015], [x + 0.055, 0.02]]).map(q => [...q, 1]), 2.8, '#4a2a30', { op: 0.8 })""")
s=s.replace("[add(w, [-58, -52]), add(w, [-10, -80]), add(w, [46, -62])], 17","[add(w, [-56, -66]), add(w, [-8, -100]), add(w, [56, -72])], 17")
s=s.replace("C, pa + Math.PI, 148, sk","C, pa + Math.PI, 140, sk")
open(W+'firstbreaker.js','w').write(s)
ed('mead_bearer',("WN, [414, 507], -0.04, 45","WN, [420, 507], -0.04, 46"))
