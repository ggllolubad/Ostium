# show.py prefix out [hi lo]: composites base + light the way the shader does (simple), over a dark ground
import sys, cv2, numpy as np
p, o = sys.argv[1:3]
b = cv2.imread(p+'_base.png', -1).astype(np.float32)/255; l = cv2.imread(p+'_light.png').astype(np.float32)/255; g = cv2.imread(p+'_glow.png').astype(np.float32)/255
hi = np.array([0xc8,0xe0,0xa2],np.float32)/255; lo = np.array([0x4c,0x50,0x17],np.float32)/255
c = b[...,:3]*np.array([.98,1.05,.965]); c = 1-(1-np.clip(c,0,1))*(1-np.clip(l*hi*1.45,0,1))
for k in range(3):
    m = g[...,k:k+1]
    ys,xs = np.nonzero(m[...,0]>.35)
    if len(xs)<50: continue
    H,W = m.shape[:2]; Y,X = np.mgrid[0:H,0:W]; q = np.hypot((X-xs.mean())/(np.ptp(xs)/2+1)*.85,(Y-ys.mean())/(np.ptp(ys)/2+1)*.8); e = np.exp(-q*q*1.5)[...,None]; en = lo*.55*(1-e)+hi*e
    c = c*(1-m)+en*np.where(k==0,.1,1.)*m if k==0 else c*(1-m)+en*m
a = b[...,3:]; c = c*a+np.array([.10,.10,.09])*(1-a)
cv2.imwrite(o, (np.clip(c,0,1)*255).astype(np.uint8), [1,92])
