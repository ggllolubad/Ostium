f='/home/claude/ostium/art/abbey_mock/ink3/table_infirmarium.py'; s=open(f).read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
# instruments a fifth larger
r("yc = y + 100; an = (91, 86, 93, 89, 87)\n","yc = y + 98; an = (91, 86, 93, 89, 87); pl = lambda m, sx, sy, a: (lambda c: m.scale(1.2).rot('y', a).move(c[0], TOP + .0145, c[1]))(at(sx, sy))\n")
r("wd = (.017, .015, .016, .030, .026)","wd = (.020, .017, .018, .036, .031)")
r("lift = lambda a, b: .0195 *","lift = lambda a, b: .0235 *")
# sinews: moulded into the arm itself, no bodies of their own
i=s.index("def cords(out):"); j=s.index("def veins(S, out):")
s=s[:i]+'''def sinews(m, out):
    """the sinews that stand out on a wrist that has held men down: they run up from the back of the hand into the muscle. The skin itself is raised along them"""
    n = np.zeros_like(m.V); fn = np.cross(m.V[m.F[:, 1]] - m.V[m.F[:, 0]], m.V[m.F[:, 2]] - m.V[m.F[:, 0]]); [np.add.at(n, m.F[:, k], fn) for k in range(3)]; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; h = np.zeros(len(m.V))
    for a0, a1, k in ((-.40, .9, 1.0), (.08, -.1, .9), (.52, -1.1, .8)):
        P = np.array([out(t, a0 + a1 * t) for t in np.linspace(-.02, .62, 60)]); d = np.linalg.norm(m.V[:, None] - P[None], axis=2); i = d.argmin(1); h = np.maximum(h, k * .0062 * np.exp(-(d.min(1) / .0080) ** 2) * np.sin(np.clip(i / 59, 0, 1) * np.pi) ** .7)
    m.V = m.V + n * h[:, None]; return m


'''+s[j:]
r("one_skin(S, h0, cords(out));","one_skin(S, h0, out);")
r("def one_skin(S, i, more=()):","def one_skin(S, i, out):")
r("(add([m, S.meshes.pop()[0], *more]).one(), o, sh, see)","(add([m, sinews(S.meshes.pop()[0], out)]).one(), o, sh, see)")
r("(.0330, .0600, .0640, .0720)","(.0325, .0610, .0660, .0740), res=.0042")
open(f,'w').write(s)
