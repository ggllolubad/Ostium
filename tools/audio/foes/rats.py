# "sound like many at once": forty rat squeaks, each at its own speed, crowding over one another inside one swell. Four swells, silence between.
import numpy as np, soundfile as sf, librosa
rng=np.random.default_rng(7);SR=48000
def bits(k):
    x,sr=sf.read('src/%s.flac'%k,always_2d=True);m=librosa.resample(x.mean(1),orig_sr=sr,target_sr=SR);e=np.sqrt(np.convolve(m**2,np.ones(960)/960,'same'));o=e>e.max()*.12;i=0;B=[]
    d=np.flatnonzero(np.diff(np.r_[0,o.astype(int),0]))
    for a,b in zip(d[::2],d[1::2]):
        if b-a>SR*.04:
            s=m[max(0,a-300):b+300][:int(SR*.35)];s=s/np.abs(s).max();f=min(400,len(s)//3);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);B.append(s)
    return B
def horde(B,D,n,lo,hi,peak):
    y=np.zeros(int((D+.5)*SR))
    for _ in range(n):
        s=B[rng.integers(len(B))];r=rng.uniform(lo,hi);s=np.interp(np.arange(0,len(s)-1,r),np.arange(len(s)),s)
        p=int(np.clip(rng.normal(peak,D*.26),0,D)*SR);y[p:p+len(s)][:]+=s[:len(y)-p]*rng.uniform(.35,1)
    t=np.arange(len(y))/SR;e=np.where(t<peak,.15+.85*np.sin(np.clip(t/peak,0,1)*np.pi/2),np.cos(np.clip((t-peak)/(D+.45-peak),0,1)*np.pi/2)**1.3);return y*e
for name,src,lo,hi in (('rats_a',('agap','corm2'),.75,1.25),('rats_b',('polysq','chick','lori'),.6,.95)):
    B=[b for k in src for b in bits(k)];z=np.zeros(int(.4*SR));o=[z]
    for D,n,p in ((.75,46,.22),(.7,40,.16),(.4,22,.1),(1.2,60,.25)):
        s=horde(B,D,n,lo,hi,p);o+=[s/np.abs(s).max()*(.9 if D!=.4 else .7),z]
    sf.write('src/%s.flac'%name,np.concatenate(o),SR);print(name,len(B),len(np.concatenate(o))/SR)
