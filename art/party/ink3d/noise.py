"""Noise for ink3d: numba, parallel, over arrays of 3D points. All repeatable from a seed."""
import numpy as np, numba as nb
F = dict(cache=True, fastmath=True, nogil=True)

@nb.njit(inline='always', **F)
def h3(i, j, k, s):
    n = np.uint32(i * 374761393 + j * 668265263 + k * 1440662683 + s * 974634777)
    n = np.uint32((n ^ (n >> np.uint32(13))) * np.uint32(1274126177))
    n = np.uint32((n ^ (n >> np.uint32(16))) * np.uint32(2246822519))
    return np.float32((n ^ (n >> np.uint32(15))) & np.uint32(0xffffff)) / np.float32(16777215.0)

@nb.njit(**F)
def vn(x, y, z, s):
    """value noise, 0..1, quintic"""
    i = np.int64(np.floor(x)); j = np.int64(np.floor(y)); k = np.int64(np.floor(z))
    u = x - i; v = y - j; w = z - k
    u = u*u*u*(u*(u*6-15)+10); v = v*v*v*(v*(v*6-15)+10); w = w*w*w*(w*(w*6-15)+10)
    a = h3(i,j,k,s); a += (h3(i+1,j,k,s)-a)*u
    b = h3(i,j+1,k,s); b += (h3(i+1,j+1,k,s)-b)*u
    c = h3(i,j,k+1,s); c += (h3(i+1,j,k+1,s)-c)*u
    d = h3(i,j+1,k+1,s); d += (h3(i+1,j+1,k+1,s)-d)*u
    a += (b-a)*v; c += (d-c)*v
    return a + (c-a)*w

@nb.njit(parallel=True, cache=True, fastmath=True)
def fbm(P, fx, fy, fz, octv=4, seed=0, gain=0.5):
    """fractal noise about -1..1 at frequency (fx,fy,fz) per unit"""
    n = P.shape[0]; o = np.empty(n, np.float32)
    for i in nb.prange(n):
        a = 1.0; t = 0.0; m = 0.0; x = P[i,0]*fx+13.7; y = P[i,1]*fy+7.1; z = P[i,2]*fz+3.3
        for q in range(octv):
            t += a*(vn(x,y,z,seed+q*17)*2-1); m += a; a *= gain
            x = x*2.03+5.1; y = y*2.03+1.7; z = z*2.03+9.2
        o[i] = t/m*1.6
    return o

@nb.njit(parallel=True, cache=True, fastmath=True)
def ridge(P, fx, fy, fz, octv=3, seed=0):
    """thin crooked lines: 1 on the line, falling to 0 away from it (cracks, veins, scratches)"""
    n = P.shape[0]; o = np.empty(n, np.float32)
    for i in nb.prange(n):
        a = 1.0; t = 0.0; m = 0.0; x = P[i,0]*fx+3.7; y = P[i,1]*fy+17.1; z = P[i,2]*fz+31.3
        for q in range(octv):
            t += a*(vn(x,y,z,seed+q*31)*2-1); m += a; a *= 0.5; x = x*2.1+5.1; y = y*2.1+1.7; z = z*2.1+9.2
        o[i] = 1.0 - min(1.0, abs(t/m)*4.0)
    return o

@nb.njit(parallel=True, cache=True, fastmath=True)
def worley(P, fx, fy, fz, seed=0, jit=0.9):
    """cells: returns F1, F2 (in cell units) and a random number 0..1 for the cell, and the offset to its centre (3)"""
    n = P.shape[0]; o = np.empty((n,6), np.float32)
    for i in nb.prange(n):
        x = P[i,0]*fx; y = P[i,1]*fy; z = P[i,2]*fz
        a = np.int64(np.floor(x)); b = np.int64(np.floor(y)); c = np.int64(np.floor(z))
        f1 = 1e9; f2 = 1e9; r = 0.0; dx0=0.0; dy0=0.0; dz0=0.0
        for k in range(-1,2):
            for j in range(-1,2):
                for l in range(-1,2):
                    cx = a+l+0.5+(h3(a+l,b+j,c+k,seed)-0.5)*jit; cy = b+j+0.5+(h3(a+l,b+j,c+k,seed+1)-0.5)*jit; cz = c+k+0.5+(h3(a+l,b+j,c+k,seed+2)-0.5)*jit
                    dx = x-cx; dy = y-cy; dz = z-cz; d = np.sqrt(dx*dx+dy*dy+dz*dz)
                    if d < f1: f2 = f1; f1 = d; r = h3(a+l,b+j,c+k,seed+3); dx0=dx; dy0=dy; dz0=dz
                    elif d < f2: f2 = d
        o[i,0]=f1; o[i,1]=f2; o[i,2]=r; o[i,3]=dx0; o[i,4]=dy0; o[i,5]=dz0
    return o

ORG=[0,0]                     # where the piece being drawn starts in the whole picture, in pixels: noise laid over the picture runs on across pieces
def img_noise(h, w, unit, seed=0, octv=3, px=1.0):
    """noise over the picture, one cell every `unit` stage units; px = pixels per unit. Built small and enlarged."""
    import cv2
    k = max(1, int(unit*px/6)); i0, j0 = ORG[0]//k-2, ORG[1]//k-2; ox, oy = ORG[0]-i0*k, ORG[1]-j0*k; hh, ww = (h+oy)//k+3, (w+ox)//k+3
    yy, xx = np.mgrid[j0:j0+hh,i0:i0+ww].astype(np.float32)
    P = np.stack([xx.ravel()*k/px, yy.ravel()*k/px, np.zeros(hh*ww,np.float32)],1).astype(np.float32)
    n = fbm(P, 1/unit, 1/unit, 1.0, octv, seed).reshape(hh,ww)
    return n[oy:oy+h,ox:ox+w] if k==1 else cv2.resize(n,(ww*k,hh*k),interpolation=cv2.INTER_CUBIC)[oy:oy+h,ox:ox+w]

def ss(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
