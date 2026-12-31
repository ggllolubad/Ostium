import sys,json,numpy as np;sys.path.insert(0,'/home/claude/ostium/tools/audio');import dsp
from scipy.signal import stft
def mel(n=26,N=1025,sr=48000):
    m=lambda f:2595*np.log10(1+f/700);im=lambda q:700*(10**(q/2595)-1);p=im(np.linspace(m(60),m(12000),n+2));f=np.linspace(0,sr/2,N);return np.array([np.clip(np.minimum((f-p[i])/(p[i+1]-p[i]),(p[i+2]-f)/(p[i+2]-p[i+1])),0,None) for i in range(n)])
F=mel()
def feat(p):
    y=dsp.load(p).mean(0);y=np.concatenate([y,np.zeros(48000)])[:48000];y=y/np.sqrt((y**2).sum()+1e-9)
    _,t,Z=stft(y,48000,nperseg=2048,noverlap=2048-480);P=F@np.abs(Z)**2;L=10*np.log10(P+P.max()*1e-5)/10   # 26 bands x 100 steps, 50 dB range
    spec=10*np.log10(P.sum(1)/P.sum()+1e-4)/10
    w=[(0,3),(3,7),(7,13),(13,22),(22,40),(40,70)];T=np.stack([L[:,a:b].mean(1) for a,b in w])
    env=T.max(1);return np.concatenate([spec*1.2,(T-T.mean()).ravel()*.35,(env-env.max())*.9])
def run(M,base):
    X=np.array([feat(base+m['path']) for m in M]);k=[m['event'] for m in M];D=np.sqrt(((X[:,None]-X[None])**2).sum(-1));np.fill_diagonal(D,9e9);K=list(dict.fromkeys(k));k=np.array(k)
    nn=[k[np.argmin(d)] for d in D];ok=np.mean(np.array(nn)==k)
    C=np.array([[np.mean(np.where(D[np.ix_(k==a,k==b)]>1e9,np.nan,D[np.ix_(k==a,k==b)])[~np.isnan(np.where(D[np.ix_(k==a,k==b)]>1e9,np.nan,D[np.ix_(k==a,k==b)]))]) for b in K] for a in K])
    print(f"{len(M)} takes: nearest neighbour is the same kind {ok*100:.0f}%, mean distance within a kind {np.mean(np.diag(C)):.2f}, between kinds {C[~np.eye(len(K),dtype=bool)].mean():.2f}, closest two kinds:")
    pr=sorted((C[i,j],K[i],K[j]) for i in range(len(K)) for j in range(i));print('  ',[(round(a,2),b,c) for a,b,c in pr[:7]])
    for i,m in enumerate(M):
        if nn[i]!=k[i]: print('   mix-up',m['event'],m['take'],'->',nn[i],M[int(np.argmin(D[i]))]['take'],round(D[i].min(),2))
old=[m for m in json.load(open('../c53/out/meta.json')) if m['event'].startswith('hit')]
print('FIRST');run(old,'../c53/out/')
print('NOW');run(json.load(open('out/meta.json'))['takes'],'out/')
