import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("cu_ = lambda v: v[..., 2] + .232 + .55 * v[..., 0] + .016 * np.sign(np.sin(v[..., 0] * 95 + v[..., 1] * 40)) + .012 * noise(v * 40, 5)","cu_ = lambda v: v[..., 2] + .236 + .42 * v[..., 0] + .013 * noise(v * 30, 5) + .008 * noise(v * 85, 6)")
rep("for s_, a in ((-1, a0), (1, a1)): o = A(pt(R - .040, a, H / 2))","for s_, a in ((-1, a0), (1, a1)): o = A(pt(R - .040, a, H / 2))")
rp.done()
