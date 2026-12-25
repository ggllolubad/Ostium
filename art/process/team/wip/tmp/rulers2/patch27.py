import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("m.rot('y', 22).move(.112, .001, -.062)","m.rot('y', 6).move(.150, .001, -.080)")
rep(".256 - v[:, 0] + .006 * noise(v * 90, 3)",".252 - v[:, 0] + .016 * noise(v * A((24, 120, 120)), 3)")
rep("'#4c3226', '#1c100b', (.2, 1.2), shine=.25","'#24160f', '#0a0604', (.2, 1.2), shine=.05"); rep("u = A((-np.cos(a) * .55, .75, -np.sin(a) * .55))","u = A((np.cos(a) * .50, .75, np.sin(a) * .50))")
rep(".083 - v[..., 2] + .006 * noise(v * 90, 7)",".083 - v[..., 2] + .011 * noise(v * 130, 7)")
rep("[.078, .050, .034, .026]), .0030,","[.046, .032, .026, .022]), .0026,")
rp.done()
p='/home/claude/ostium/art/process/handover/things_3d_notes/lore_check.md'; s=open(p).read()
s=s.split('\n## Grades')[0].rstrip()+'''

## Grades of the second half (independent reviewer, 2026-12-24, mark B+): all 18 pass
A-: lady_of_the_bower, last_hour, green_lion, hearth_grandmother, shattered_god. B+: saint_unending, iron_bull, confessor, cold_star, unspoken_bear, antlered_mother, stilled_college, great_refractor, wheel_of_thrones, fourfold_beast, hive_queen, procession, cicada_under_the_road.
Left, not needed for the pass: the College's cap shows no skull-cap from the front; Hive Queen's puddles are smooth; Fourfold Beast's coverts could be calmer. Small touch-ups of the last remarks (knife, snapped tine, hollow, fingertip, frost on XI) were made after the grading.
'''
open(p,'w').write(s)
