import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("'#24160f', '#0a0604', (.2, 1.2), shine=.05","'#4c3226', '#1c100b', (.2, 1.2), shine=.10"); rep("u = A((np.cos(a) * .50, .75, np.sin(a) * .50))","u = A((-np.cos(a) * .55, .75, -np.sin(a) * .55))")
rp.done()
p='/home/claude/ostium/art/process/handover/things_3d_notes/lore_check.md'; s=open(p).read(); s=s.replace("(knife, snapped tine, hollow, fingertip, frost on XI) were made after the grading.","(knife, snapped tine, fingertip, frost on XI) were made after the grading. The hollow in the antler stays full of roots: tried dark and open, it was an eye.")
open(p,'w').write(s)
