import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("def crust(b, P, r, seed=1, flat=.62):","def crust(b, P, r, seed=1, flat=.62, line=False):"); rep("    q = rng(seed); P = A(P); rr = r * q.uniform(.75, 1.30, len(P)); lo, hi","    q = rng(seed); P = smooth_path(A(P), 3) if line else A(P); rr = r * q.uniform(.75, 1.30, len(P)); lo, hi")
rep("for x, z in ((.012, -.010), (.012, .020), (.030, .004), (.052, -.014), (.054, .022), (.078, .004), (.094, .020))], .0150, 4)","for x, z in ((.010, -.022), (.012, -.004), (.012, .014), (.014, .032), (.030, -.014), (.032, .006), (.034, .026), (.052, -.018), (.054, .002), (.056, .022), (.074, -.008), (.078, .012), (.096, .004), (.098, .022))], .0125, 4)")
rep("for x in np.linspace(.135, .300, 9)], .0120, 6)","for x in np.linspace(.135, .300, 11)], .0105, 6, line=True)")
rep("@model('rx_great_refractor', turn=0, size=1.12)","@model('rx_great_refractor', turn=0, size=1.02)")
rep("+ .3 * noise(P * 40, 22) < .62)","+ .3 * noise(P * 40, 22) - np.clip((P @ d - .02) / .03, 0, 1) < .62)"); rep("+ .3 * noise(P2 * 40, 22) > .58)","+ .3 * noise(P2 * 40, 22) - np.clip((P2 @ d - .02) / .03, 0, 1) > .58)")
rep("W * .44, -Dp * .36)","W * .37, -Dp * .50)"); rep("(1, -.074))","(1, -.092))")
rp.done()
