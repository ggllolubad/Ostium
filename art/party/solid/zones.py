"""Every joint of a figure, LARGE, in every motion at once, straight from the pkl (no export): the look that would have shown in the first round what took six (2026-12-31).
OUT=<dir of the pkl> python3 zones.py <figure> [zone ...]      writes OUT/zones_<figure>/<zone>.jpg: one joint, every motion, a cell each (1 is the pose at rest)
Needs OUT/ang_<rig key>.json, once a figure (tests/pose_dump.gd, run in the test copy ~/play):  look.sh poses <OUT> <rig key>
S= pixels a unit (2.4: each cell shows a joint about three times as large as a fight does). Colours are the pen's in even light; the game's tones differ a little, the shapes do not."""
import sys,os,json,pickle,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from studio import shoot
import rig_out
# zone: the bones whose pivots it is centred between, and how many model units a cell is wide
ZONES=dict(neck=(('head',),230),shoulder_n=(('upperarm_n',),230),elbow_n=(('forearm_n',),210),hand_n=(('hand_n',),190),shoulder_f=(('upperarm_f',),230),elbow_f=(('forearm_f',),210),hand_f=(('hand_f',),190),
           belt=(('pelvis',),300),knee_n=(('shin_n',),230),knee_f=(('shin_f',),230),foot_n=(('foot_n',),220),foot_f=(('foot_f',),220))
def main(fig,want):
    D=os.environ.get('OUT','/tmp')+'/';R=rig_out.RIGS[fig];key=R['key'];A=json.load(open(D+f'ang_{key}.json'));J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../../data/rigs_li/{key}.json')))
    M=pickle.load(open(D+fig+'.pkl','rb'));fb=rig_out.bone_of(M)[M['obj']];px=float(os.environ.get('S','2.4'));sc=float(J['scale']);OX,GY=R.get('canvas',(270.,790.));box=(-420.,560.,-90.,900.);rb=R.get('rigbone',{});z=R.get('z',{});L={}
    od=[q[1] for q in sorted(enumerate(R['order']),key=lambda q:z.get(q[1][0],q[0]))]
    sm=rig_out.seams(M,fb,px,box,1) if R.get('seams') else {}   # a cut inside one sleeve or limb gets no outline there, as in the game's files
    if sm: import show;show.SEAM=R.get('hair',.38)
    for n,bo in od:
        if bo in L or not (fb==bo).any(): continue
        m=dict(M)
        for q in('F','obj','mat'): m[q]=np.ascontiguousarray(M[q][fb==bo])
        im=(np.clip(shoot(m,px,1,box,smn=1200,**({'seam':sm[bo]} if bo in sm else {})),0,1)*255+.5).astype(np.uint8);ys,xs=np.nonzero(im[...,3]);
        if len(ys): x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;L[bo]=(im[y0:y1,x0:x1],x0,y0)
    K=np.array([[sc/px,0,(OX+box[0])*sc],[0,sc/px,(GY-box[3])*sc],[0,0,1]]);Ki=np.linalg.inv(K);o=D+f'zones_{fig}/';os.makedirs(o,exist_ok=True);done=[]
    for name,(bones,wide) in ZONES.items():
        if want and name not in want: continue
        bones=[b for b in bones if b in J['bones']]
        if not bones: continue
        w=int(wide*px);cell=360;tiles=[]
        for i,a in enumerate(A):
            T={b:np.array([[t[0],t[2],t[4]],[t[1],t[3],t[5]],[0,0,1]]) for b,t in a['x'].items()}
            c=np.mean([(Ki@T[b]@np.array([*J['bones'][b]['pivot'],1.]))[:2] for b in bones],0);S=np.array([[1,0,w/2-c[0]],[0,1,w/2-c[1]],[0,0,1]]);p=np.full((w,w,3),(.478,.494,.50),np.float32);seen=set()
            for n,bo in od:
                if bo not in L or bo in seen and bo in R.get('once',()): continue
                seen.add(bo);im,x0,y0=L[bo];W=S@Ki@T[rb.get(bo,bo)]@K@np.array([[1,0,x0],[0,1,y0],[0,0,1.]]);q=cv2.warpAffine(im.astype(np.float32)/255,W[:2].astype(np.float32),(w,w),flags=cv2.INTER_LINEAR);p=q[...,:3][...,::-1]+p*(1-q[...,3:])
            p=(np.clip(cv2.resize(p,(cell,cell),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8);cv2.putText(p,f'{i+1} {a["name"]}',(8,22),0,.55,(255,255,255),3);cv2.putText(p,f'{i+1} {a["name"]}',(8,22),0,.55,(30,30,160),1);p[:,-2:]=40;p[-2:]=40;tiles.append(p)
        while len(tiles)%4: tiles.append(tiles[0]*0+60)
        cv2.imwrite(o+name+'.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]),[cv2.IMWRITE_JPEG_QUALITY,88]);done.append(name)
    print(fig,len(A),'motions,',len(done),'zones in',o)
if __name__=='__main__': main(sys.argv[1],set(sys.argv[2:]))
