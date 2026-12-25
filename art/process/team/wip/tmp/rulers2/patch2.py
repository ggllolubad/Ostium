import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
# soft drifts instead of heaps of cubes
rep("def on_path(P, s):",'''def snow(b, at, r, h=.010, seed=1, n=26):
    """a little drift: one soft low body with a scalloped foot, a few crumbs"""
    q = rng(seed); k = 7; t = np.linspace(-1, 1, k); P = np.stack([at[0] + t * r[0] * .86, np.full(k, -.002), at[1] + q.normal(size=k) * r[1] * .28], 1); w = np.sqrt(1 - (t * .86) ** 2) * r[1] * q.uniform(.75, 1.15, k)
    def f(p):
        d = np.full(p.shape[:-1], 9.)
        for c, a in zip(P, w): d = smin(d, (np.linalg.norm((p - c) / A((1.35 * a, h * 1.5, a)), axis=-1) - 1) * h, h * .7)
        return d + h * .16 * noise(p * A((60, 0, 60)), seed)
    X = (r[0] + r[1] * 1.6, 0, r[1] * 2.2); b.nofit.append(len(b.parts)); b.add(body(f, (at[0] - X[0], 0, at[1] - X[2]), (at[0] + X[0], h * 2.4, at[1] + X[2]), .0026), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, gloss=12, ink=.55)
    e = q.uniform(0, TAU, 9); b.nofit.append(len(b.parts)); b.add(add([low(ball(a, a * .7, a * .9, 7).move(at[0] + np.cos(x) * r[0] * g, a * .5, at[1] + np.sin(x) * r[1] * g * 1.3)) for x, a, g in zip(e, q.uniform(.0018, .0042, 9), q.uniform(1.1, 1.5, 9))]), 'sheet', *SNOW, (0, 0, 0, .1), shine=.15, ink=.5)
def on_path(P, s):''')
rep("def ribbon(P, w, th=.0022, side=(1, 0, 0), wave=0.0, seed=1, n=9):","def ribbon(P, w, th=.0022, side=(1, 0, 0), wave=0.0, seed=1, n=9, off=0., up_=0.):")
rep("V = P[:, None] + S[:, None] * (v[None, :, None] * w) + N[:, None] * (wave * np.sin(v[None] * 7 + t[:, None] * 9 + seed))[..., None]","N *= np.where(N[:, 1] < 0, -1, 1)[:, None]; v2 = v + off / w; V = P[:, None] + S[:, None] * ((v * w + off)[None, :, None]) + N[:, None] * ((wave * np.sin((v * w + off)[None] / .056 * 7 + t[:, None] * 9 + seed)) + up_)[..., None]")
# cold star: frost stays on the ice
rep("L_ = np.stack([p[0] + (u[0] + s[0] * t) * l * t, np.full(6, H + .0004), p[1] + (u[1] + s[1] * t) * l * t], 1);","L_ = np.stack([p[0] + (u[0] + s[0] * t) * l * t, np.full(6, H + .0004), p[1] + (u[1] + s[1] * t) * l * t], 1)\n            if not g.buffer(-.003).contains(sg.LineString(L_[1:, [0, 2]])): continue\n           ")
# bear
rep("f = lambda p: np.maximum(f0(p) + .0014 * noise(p * 40, 3), bite(p))","f = lambda p: np.maximum(f0(p) + .0014 * noise(p * 40, 3) * np.clip(-bite(p) / .02, 0, 1), bite(p))")
rep("p = at(l_, w, q.uniform(.020, .040)); IC","p = at(l_, w * .84, q.uniform(.024, .044)); IC"); rep("if bite(p[None])[0] < -.012 else None","if bite(p[None])[0] < -.030 else None")
rep("np.cos(a) * .078, .060 + np.sin(a) * .063)","np.cos(a) * .084, .060 + np.sin(a) * .074)"); rep("tube(smooth_path(W_[::3], 5), .0042, 7)","tube(smooth_path(W_[::3], 5), .0050, 8)")
# confessor
rep("rbox(.082, .006, .046, .002, (4, 1, 3), .0006, 3).move(-.060, .050, -.227)]), .15,","rbox(.082, .006, .046, .002, (4, 1, 3), .0006, 3).move(-.060, .050, -.227)]), 0,")
rep("up_(-.180, .010), up_(-.130, .050, .008), up_(-.050, .062, .012), up_(.040, .036, .010), up_(.095, -.020, .010), up_(.128, -.090, .006)","up_(-.180, .010, .014), up_(-.130, .050, .020), up_(-.050, .062, .022), up_(.040, .036, .022), up_(.095, -.020, .018), up_(.128, -.090, .010)")
line("    e = [C2(SP + s * A((.60, 0, .80)) * .024","    b.cloth(add([ribbon(P, .0034, .0012, (.60, 0, .80), .0028, 2, 3, s * .0225, .0016) for s in (-1, 1)]), ('#d8bc6a', '#8a6a30'), 900, 0, ink=.25); FR = []")
rp.done()
