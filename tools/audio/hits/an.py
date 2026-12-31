import glob,numpy as np,soundfile as sf,os,json
from scipy.signal import find_peaks
O={}
for p in sorted(glob.glob('src/*.flac')):
    x,sr=sf.read(p);y=x.mean(1) if len(x)>4800 else np.zeros(48000)+1e-9*np.random.rand(48000);k=os.path.basename(p)[:-5];w=240;e=np.sqrt(np.convolve(y**2,np.ones(w)/w,'same'))
    pk,_=find_peaks(e,height=e.max()*.30,distance=int(.28*sr));out=[]
    for q in sorted(sorted(pk,key=lambda q:-e[q])[:6]):
        a=q
        while a>0 and e[a]>e[q]*.12 and q-a<.12*sr:a-=24
        a=max(0,a);s=y[a:a+int(.35*sr)];S=np.abs(np.fft.rfft(s))**2;f=np.fft.rfftfreq(len(s),1/sr);c=(S*f).sum()/S.sum();lo=S[f<200].sum()/S.sum()*100
        t=q
        while t<len(y)-1 and e[t]>e[q]*.1:t+=48
        out.append((round(a/sr,3),round((q-a)/sr*1000),int(c),int(lo),round((t-q)/sr,2),int(20*np.log10(e[q]+1e-9))))
    O[k]=out;print(k,f'{len(y)/sr:.1f}s',' '.join(f'{a}:{r}ms c{c} lo{l} t{t} {d}dB' for a,r,c,l,t,d in out))
json.dump(O,open('an.json','w'))
