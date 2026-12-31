"""How many separate blows are heard in a take. A second blow: loudness (12 ms smoothing, ear-weighted) climbs at least
RISE dB out of a dip within 600 ms of the start, to within NEAR dB of the loudest moment."""
import sys,glob,os,numpy as np,soundfile as sf
from scipy.signal import butter,sosfiltfilt
def env(x,sr,ms=12):
    y=sosfiltfilt(butter(2,[120,9000],'bandpass',fs=sr,output='sos'),x.mean(1) if x.ndim>1 else x)
    w=np.hanning(int(ms/1000*sr)*2+1);w/=w.sum();e=np.convolve(y**2,w,'same')[::48];return 10*np.log10(e+1e-10)
def steps(x,sr,rise=4,near=16):
    e=env(x,sr);top=e.max();out=[];hi=-200;lo=None;pt=0
    i=0;peaks=[];mode='up';cur=-200;dip=200
    for t,v in enumerate(e):
        if mode=='up':
            if v>cur:cur,ct=v,t
            elif v<cur-rise:
                if cur>top-near:peaks.append((ct,round(cur-top,1)))
                mode='dn';dip=v
        else:
            if v<dip:dip=v
            elif v>dip+rise:mode='up';cur,ct=v,t;peaks and None
    if mode=='up' and cur>top-near:peaks.append((ct,round(cur-top,1)))
    return peaks
if __name__=='__main__':
    for p in sys.argv[1:]:
        x,sr=sf.read(p);s=steps(x,sr);print(os.path.basename(p)[:-4].ljust(16),len(s),' '.join('%dms%+.0f'%a for a in s))
