R='/home/claude/ostium/tools/art/items3d/'
s=open(R+'rulers_a.py').read()
def r(a,b):
    global s; assert s.count(a)>=1,a[:90]; s=s.replace(a,b)
# Matron: what hung on her chain was the Tooth: its mount is prised open and empty
i=s.index("    k0 = len(b.parts); T_ = smooth_path([(0, .017, 0), (-.040, .017, -.004)"); j=s.index("    # the band from her arm, sprung open")
s=s[:i]+'''    k0 = len(b.parts); g2 = ('#e0b04a', '#80591f'); cu_ = pot([(.0070, 0), (.0150, .003), (.0215, .012), (.0235, .024), (.0245, .026), (.0245, .031), (.0215, .032), (.0205, .028), (.0190, .018), (.0001, .015)], .0010, 4, 40); b.brass(cu_.scale(1, 1, .74).rot('z', 78).move(0, .0185, 0), 0, g2, shine=.8)      # the mount of what hung on it: a cup with four claws, prised open, nothing in it (it was the Tooth)
    for a_, k_, l_ in ((.5, 1.0, .040), (1.9, .55, .034), (3.4, 1.25, .044), (4.9, .8, .030)):
        o_ = A((-.029, .0185 + np.cos(a_) * .0225 + .004, np.sin(a_) * .0165)); u_ = A((0, np.cos(a_), np.sin(a_) * .8)); C_ = smooth_path([o_ + (.016, 0, 0), o_, o_ + (-l_ * .45, 0, 0) + u_ * .009 * k_, o_ + (-l_ * .72, 0, 0) + u_ * .024 * k_], 6); b.brass(low(sweep(C_, [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.linspace(.0052, .0022, len(C_)), np.linspace(.0026, .0014, len(C_))], 1), up=(0, 1, 0), crease=.8)), 0, g2, shine=.8)
    b.brass(ringy((.012, .012, 0), .0095, .0030, 'y', 18), 0, g); laid(b, k0, lambda m_: m_.scale(1.15).rot('y', -10).move(-.140, 0, -.218)); laid(b, k0, low)
'''+s[j:]
r("her neck chain has slid over it to the floor, the ivory tusk on its end","her neck chain has slid over it to the floor, the mount at its end prised open and empty")
# Leviathan: his fangs are clear ice (the only one of pale stone is the Tooth)
i=s.index("    FP = smooth_path([(-.150, .034, -.150)"); j=s.index("    gf = lambda p: (np.abs(np.linalg.norm((p - A((0, .034, -.150)))")
s=s[:i]+'''    def fang(P, r0, seed):                # clear ice: flat-faced, the floor seen through it, cracks and bubbles in it
        q3 = rng(seed); F_ = smooth_path(P, 10); n_ = len(F_); t_ = np.linspace(0, 1, n_); w_ = np.interp(t_, [0, .15, .5, .85, 1], [.94, 1, .68, .27, .03]) * r0 * (1 + .05 * np.sin(t_ * 21 + seed)); F_[:, 1] = np.maximum(w_ * .92, .0015); se = np.linspace(0, TAU, 8)[:-1] + q3.uniform(-.18, .18, 7); glassice(b, sweep(F_, [(np.cos(c), np.sin(c)) for c in se], np.stack([w_, w_], 1), up=(0, 1, 0), twist=2.2, crease=.95), '#a6d8f2', .34, own=.12, shine=2.2); si = np.gradient(F_, axis=0); si /= np.linalg.norm(si, axis=1)[:, None]; si = np.stack([-si[:, 2], 0 * t_, si[:, 0]], 1)
        IN = []
        for u in (.16, .27, .41, .55, .70): i_ = int(u * n_); e_ = q3.uniform(-.6, .6); IN.append(tube([F_[i_] + si[i_] * w_[i_] * .75 + (0, -w_[i_] * .2, 0), F_[i_ + 1] + (0, w_[i_] * .5, 0), F_[min(i_ + 3, n_ - 1)] - si[i_] * w_[i_] * .6 + (0, w_[i_] * e_ * .4, 0)], [.0003, r0 * .034, .0003], 5))
        b.paint(add(IN), '#f4fcff', ink=0); b.paint(add([ball(r0 * k, n=8).move(*(F_[int(u * n_)] + si[int(u * n_)] * r0 * v)) for u, v, k in ((.10, .3, .07), (.14, -.2, .05), (.22, .1, .06), (.34, -.25, .045), (.48, .1, .04))]), '#eaf8ff', ink=0)
        b.paint(tube(F_[3:int(n_ * .62)] + (0, 1, 0) * w_[3:int(n_ * .62), None] * .92 + si[3:int(n_ * .62)] * w_[3:int(n_ * .62), None] * .34, np.sin(np.linspace(.1, 3.04, int(n_ * .62) - 3)) * r0 * .075, 6), '#ffffff', ink=0)
    fang([(-.150, .034, -.150), (-.040, .034, -.166), (.080, .026, -.158), (.200, .012, -.124)], .0340, 4); fang([(.020, .018, -.095), (.090, .018, -.088), (.150, .012, -.060), (.196, .004, -.020)], .0180, 9)
'''+s[j:]
i=s.index("; F2 = smooth_path([(.020, .018, -.095)"); j=s.index("; hoar(b, [PW[24:44]",i); s=s[:i]+s[j:]
# the crown: its front setting prised open, no stone in it
r("BZ, GM = [], []\n    for k in range(10): a = TAU * k / 10;","BZ, GM = [], []; tv = np.radians(-212); KE = int(np.argmax([(lambda n_: (np.cos(tv) * n_[0] + np.sin(tv) * n_[2]) * -.10 + n_[1] * .62 - (-np.sin(tv) * n_[0] + np.cos(tv) * n_[2]) * .78)(CU * np.cos(TAU * k / 10) + CW * np.sin(TAU * k / 10)) for k in range(10)]))\n    for k in range(10):\n        a = TAU * k / 10;")
r("g = rbox(.0186, .0206, .0120, .0045, (3, 3, 2), crease=.9); GM.append(g.place(o + n_ * .0040, t_, CA, np.cross(t_, CA)))","""g = rbox(.0186, .0206, .0120, .0045, (3, 3, 2), crease=.9)
        if k != KE: GM.append(g.place(o + n_ * .0040, t_, CA, np.cross(t_, CA))); continue
        BZ.pop(); PL = lambda m: m.place(o, t_, CA, n_); b.brass(PL(add([rbox(.0340, .0050, .0100, .0016, crease=.8).move(0, y_, .002) for y_ in (-.0170, .0170)] + [rbox(.0050, .0340, .0100, .0016, crease=.8).move(x_, 0, .002) for x_ in (-.0160, .0160)])), 0, ('#d8ac4c', '#6e5220'), shine=.8); b.brass(PL(rbox(.0300, .0320, .0030, .0010).move(0, 0, -.0005)), .3, ('#8a6c32', '#4a3818'), shine=.2)      # the larger setting at the front: the Tooth sat there
        b.brass(add([PL(sweep(smooth_path([(sx * .0125, sy * .0135, .004), (sx * .0150, sy * .0165, .012), (sx * (.0165 + dk), sy * (.0190 + dk), .0190), (sx * (.0215 + dk * 1.6), sy * (.0235 + dk), .0215)], 5), [(-1, -1), (1, -1), (1, 1), (-1, 1)], np.stack([np.linspace(.0030, .0013, 16), np.linspace(.0016, .0010, 16)], 1), up=(0, 0, 1), crease=.8)) for sx, sy, dk in ((-1, -1, .002), (1, -1, .007), (1, 1, .000), (-1, 1, .005))]), 0, ('#d8ac4c', '#6e5220'), shine=.8)""")
open(R+'rulers_a.py','w').write(s)
