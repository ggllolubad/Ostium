import sys;from show import *;from anim import *
def frames(M,t0,t1,fps=30,warm=1.2):
    """poses for every frame; the chains are let settle first"""
    m=Man(M);out=[]
    for i in range(int(warm*fps)): k,y,b=script(max(0,t0-(warm-i/fps)) if t0>warm else 0);m.step(m.body(k,y,b),1/fps)
    for i in range(int(round((t1-t0)*fps))): t=t0+i/fps;k,y,b=script(t);m.damp=1.0 if 2.1<t<3.25 else 3.6;out.append((t,m.step(m.body(k,y,b),1/fps)))
    return out
if __name__=='__main__':
    M=pickle.load(open(D+'/../out/thane.pkl','rb'));P_=frames(M,0,7.2);b=(-420,330,-22,900);im=[]
    for t in [float(x) for x in sys.argv[1].split(',')]: im.append(over(render(M,P_[int(t*30)][1],px=.5,box=b),(120,112,104)))
    n=5;im+= [im[0]*0+120]*(-len(im)%n);save(D+'/../out/film.png',np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
