import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("Cg = Cling([hm], .002); CR","Tg = Top([hm], .0016); CR")
rep("tube(Cg([(x, .070, z) for x, z in np.asarray(smooth_path([(x, 0, z) for x, z in P], 5))[:, [0, 2]]], .0002),","tube([(x, float(Tg(x, z)) + .0003, z) for x, z in np.asarray(smooth_path([(x, 0, z) for x, z in P], 5))[:, [0, 2]]],")
rep("for a1, a2, a3, a4, r_ in FG_[:4] for (a1, a2), t_, dz in (((a1, a2), .70, .0004), ((a1, a2), .06, .0004), ((a3, a2), .16, .0003), ((a3, a4), .85, .0003))]","for j_, (a1, a2, a3, a4, r_) in enumerate(FG_[:4]) for (a1, a2), t_, dz in (((a1, a2), .70, .0004), ((a1, a2), .06, .0004), ((a3, a2), .16, .0003), ((a3, a4), .85, .0003)) if j_ < 3 or t_ in (.70, .06)]")
rep("bolt(b, Cling([g1], .003), (.010, .06, -.060), (-.014, .06, .090), .0030, 6, (VIO, VIOL), 6, .12)","bolt(b, Cling([g1], .003), (.012, .06, -.058), (.012, .06, .030), .0028, 6, (VIO, VIOL), 4, .10)")
rp.done()
