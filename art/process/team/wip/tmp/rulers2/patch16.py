import sys; sys.path.insert(0,'/home/claude/team/tmp/rulers2'); import rp; from rp import *
rep("k = 330; tuft(q.uniform(.000, .022, k), q.uniform(-25, 205, k)","k = 430; tuft(q.uniform(.000, .0285, k), q.uniform(-40, 220, k)")
rep("k = 34; x_, y_ = q.uniform(-.004, .036, k), q.uniform(-1, 1, k)","k = 60; x_, y_ = q.uniform(-.014, .030, k), q.uniform(-1, 1, k)"); rep("+ .004 + .013 * (1 - np.abs(y_))","+ .004 + .021 * (1 - np.abs(y_)) * np.clip((x_ + .014) / .02, 0, 1)")
rp.done()
