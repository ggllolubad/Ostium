"""Limb lengths against a real man's, and a figure turned round with his arm bones drawn over him. OUT=<dir of the pkl> python3 limbs.py <figure> ...    writes OUT/turn_<figure>.png
Cole, 2026-12-31, on the Bloodletter: "Why is the surgeon's arm bent at this angle? Is it just weird looking in 2D? Does it make sense in 3D?" The bend was right; the forearm was short, the elbow hidden in the rolled sleeve, and the sleeve hung beside the ball of the shoulder instead of coming out of it.
A real forearm (elbow to wrist) is about three quarters of the upper arm, a shin nearly as long as the thigh. Under .66 or .76 it is named: a place to look at. Then look at the turned pictures: does the arm come out of the shoulder, do the bones run inside the flesh?"""
import sys,os,pickle,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
O=os.environ.get('OUT','/tmp')+'/'
def lengths(J):
    n=lambda a,b:float(np.linalg.norm(np.array(J[a],float)-np.array(J[b],float))/3.25)
    for s in('n','f'):
        for a,b,c,lo,w in(('upperarm_','forearm_','hand_',.66,'forearm / upper arm'),('thigh_','shin_','foot_',.76,'shin / thigh')):
            if not all(q+s in J for q in(a,b,c)): continue
            u,v=n(a+s,b+s),n(b+s,c+s);yield w,'near' if s=='n' else 'far',u,v,v/u,v/u<lo
def turned(M,yaws=(0,-40,-80,40),px=1.3):
    import show;from studio import middle
    bx=M['BOX'];box=(-190,230,250,680);st=np.ascontiguousarray(M['ST'],np.float32);show.lib.stains(len(st),show.P(st));r=[];bg=np.array([128,126,122])/255
    def at(p,y):
        q=show.turn(y,(0,0,0))[:3,:3]@np.array(p,float);k=show.DIST/(show.DIST-q[2]);return int((q[0]*k-box[0])*px),int((box[3]-(show.HCAM+(q[1]-show.HCAM)*k))*px)
    for y in yaws:
        im=middle(show.render(M,None,y,px,box,ss=2,smn=1600,ink=.85));a=(np.clip(im[...,:3]+bg*(1-im[...,3:]),0,1)[...,::-1]*255).astype(np.uint8).copy();b=a.copy()
        for s,c in(('n',(60,220,60)),('f',(60,170,255))):
            p=[at(M['J'][k+s],y) for k in('upperarm_','forearm_','hand_')];cv2.polylines(b,[np.array(p)],False,c,3,cv2.LINE_AA)
            for q in p: cv2.circle(b,q,6,(255,255,255),-1,cv2.LINE_AA);cv2.circle(b,q,6,(20,20,20),2,cv2.LINE_AA)
        r.append(np.vstack([a,b]))
    return np.hstack(r)
if __name__=='__main__':
    for w in sys.argv[1:]:
        M=pickle.load(open(O+w+'.pkl','rb'))
        for what,side,u,v,q,bad in lengths(M['J']): print(f'{w:13s} {side:4s} {what:20s} {v:4.0f} / {u:4.0f} cm = {q:.2f}','  <-- SHORT' if bad else '')
        cv2.imwrite(O+'turn_'+w+'.png',turned(M))
