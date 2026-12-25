import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
i=rp.s.index("(P @ d > .085)"); print(rp.s[i-60:i+120])
rep("* (P @ d > .085) + .5 * noise","* (P @ d > .085) + .5 * noise")
rep("(P @ d > .085)","(P @ d > .085)")
a=rp.s.index("ok = (P[:, 1] > .005) & (N[:, 1] > -.75)"); rp.s=rp.s[:a]+"ok = ~((np.min([np.abs(P @ s - w_) for w_ in (-.080, 0, .080)], 0) < .0085) & (P @ d > .100)) & (P[:, 1] > .005) & (N[:, 1] > -.75)"+rp.s[a+len("ok = (P[:, 1] > .005) & (N[:, 1] > -.75)"):]
rp.done()
