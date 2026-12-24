"""The company's satchel (art/party/ink3d/panels/satchel.py), open, as plain meshes for the abbey's renderer: python3 satchel_mesh.py -> satchel.npz (metres, y up, its mouth away from us)"""
import os, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../../party/ink3d'); sys.path[:0] = [D, os.path.join(D, 'panels')]
import satchel
s, fs = satchel.build(1, 1.0, 0, 0); K = .00165; o = {}; n = []
for i, m in enumerate(s):
    V = np.asarray(m.V, float) * (K, -K, -K); F = np.asarray(m.F)[:, ::-1] if 0 else np.asarray(m.F)
    o['V%d' % i], o['F%d' % i] = V.astype(np.float32), F.astype(np.int32); n.append('%s|%s' % (m.mat, m.args.get('tone', '#5a3820')))
np.savez_compressed(os.path.join(H, 'satchel.npz'), names=np.array(n), **o); print(len(n), n)
