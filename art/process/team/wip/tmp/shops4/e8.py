f='/home/claude/ostium/art/abbey_mock/ink3/table_infirmarium.py'; s=open(f).read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("((e_, .017, .72), (n_, .012, .40))","((e_, .034, .95), (n_, .030, .80), (m_, .024, .35))")
r("S.stains.append((*v, .017, .65, '#4c5450'))","S.stains.append((*v, .036, .95, '#5b625c'))")
r("S.stains.append((*v, rr, g, '#4c5450'))","S.stains.append((*v, rr, g, '#5b625c'))")
r("SK = ('#a26c57', '#7c4b3b')","SK = ('#a0705f', '#784c40')")
i=s.index("    for x, y, r_, g in ((-.06, .92, .050, .75)"); j=s.index("\n",i)
s=s[:i]+'''    apn = len(S.obj) - 1; S.grp = {**getattr(S, 'grp', {}), apn: 2}; q_ = rng(23)      # old blood, washed and washed: the same weave, dyed
    def blot(x, y, r_, c, sq=1.0):
        w = q_.random(3) * 6.28
        def g_(u, v):
            t = u * TAU2; k = v * r_ * (1 + .18 * np.sin(2 * t + w[0]) + .12 * np.sin(3 * t + w[1]) + .08 * np.sin(5 * t + w[2])); X_, Y_ = x + np.cos(t) * k, y + np.sin(t) * k * sq
            v_ = (1.46 - Y_) / 1.16; a = .5 + np.arcsin(np.clip(X_ / (R_(Y_) + .018), -.98, .98)) / (1.55 + .25 * v_); p = ap(a, v_); return p[0], p[1], p[2] - .0065
        S.add(grid(g_, 26, 5), 'cloth', *c, (0, 240, 0, .3), ink=0, shine=.02, shadow=False); S.grp[len(S.obj) - 1] = 2
    B1, B2 = ('#74503f', '#51362b'), ('#806650', '#594737')
    for q in ((-.075, .74, .044, B1, 1.3), (-.060, .62, .017, B1), (-.095, .655, .009, B1), (-.040, .69, .007, B1), (.085, .60, .052, B2, .8), (.125, .72, .014, B1), (.108, .675, .008, B1), (.02, .52, .030, B1, 1.4), (-.115, .84, .020, B2), (.045, .775, .010, B1)): blot(*q)'''+s[j:]
r("def one_skin(S, i):","TAU2 = 2 * np.pi\n\n\ndef one_skin(S, i):")
open(f,'w').write(s)
