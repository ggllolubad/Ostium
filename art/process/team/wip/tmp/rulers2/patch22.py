import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("d_ = smin(d_, f_, .0065)\n        return d_","d_ = smin(d_, f_, .0065)\n        for c_, r_ in (((-.024, .031, -.010), (.0165, .0125, .030)), ((.029, .029, -.014), (.0125, .0115, .031)), ((-.028, .033, .034), (.011, .0085, .010)), ((-.009, .034, .037), (.010, .0085, .010)), ((.011, .034, .036), (.010, .0085, .010)), ((.029, .031, .029), (.010, .0080, .010))): d_ = smin(d_, s_ell(p, c_, r_), .0045)      # the pads of the palm, for it lies with the palm up\n        return d_")
rep("(C + A((.000, .020, .026)))","(C + A((.000, .037, .010)))",0)
rep("C + A((np.cos(a) * .022, .020 + .012 * np.sin(k * 2.1), .026 + np.sin(a) * .031))","C + A((np.cos(a) * .022, .020 + .012 * np.sin(k * 2.1), .010 + np.sin(a) * .031))")
rep("gro = lambda v: -hgt(v) - .0004 - .0009 * np.clip(-v[:, 2] / .15, -.6, 1)","gro = lambda v: -hgt(v) - .0012 - .0009 * np.clip(-v[:, 2] / .15, -.4, 1) + .0009 * noise(v * 22, 12)")
rep("tip(v) - .058 + .014 * noise(v * 30, 8)","tip(v) - .054 + .026 * noise(v * A((60, 60, 26)), 8) - 9. * np.clip(-hgt(v) - .0004, 0, .003)")
rp.done()
