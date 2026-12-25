import sys,time,traceback
sys.path.insert(0,'/home/claude/ostium/tools/art/items3d')
import numpy as np, shoot, kit, callings
for i in [k for k in kit.MODELS if kit.MODELS[k]['f'].__module__=='callings' and (len(sys.argv)<2 or k in sys.argv[1:])]:
    t=time.time()
    try:
        b=shoot.parts(i)[1]; V=np.concatenate([p[0].V for p in b.parts]); lo=V[:,1].min()
        print(f'{i:24s}{len(b.parts):3d} {sum(len(p[0].F) for p in b.parts):7d} size {np.ptp(V,axis=0).round(3)} floor {lo:.4f} {time.time()-t:.1f}s', '' if np.isfinite(V).all() else 'NAN')
    except Exception: print('FAIL',i,traceback.format_exc()[-500:])
