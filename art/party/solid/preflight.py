"""What a maker looks at before handing a figure over; the slips that got past three or more rounds of 2026-12-30 are looked for here by machine.
OUT=<dir of the pkl> python3 preflight.py <figure> <motions sheet from look.sh motions>      writes OUT/pre_<figure>.jpg (every motion large) and prints what it found.
Loose pieces: something not joined to the figure in a frame (a scrap, a cuff, a stub). Under the floor: how far, in screen pixels of the sheet (a fight shows about the same size).
A finding is a place to look at, not a verdict: an arrow's fletching or a thrown thing may rightly be apart."""
import sys,os,cv2,numpy as np
O=os.environ.get('OUT','/tmp')+'/'
def main(fig,sheet):
    I=cv2.imread(sheet);H,W=I.shape[:2];C,R=5,int(round(H/(W/5*.9032)));cw,ch=W//C,H//R;bg=I[4,4].astype(int);tiles=[];n=0;rest=0
    for r in range(R):
        for c in range(C):
            q=I[r*ch:(r+1)*ch,c*cw:(c+1)*cw]
            if q[4,4].sum()<30: continue   # past the last frame
            n+=1;d=np.abs(q.astype(int)-bg).max(2);m=d>14;fl=m.mean(1);y0=int(np.argmax(fl>.97)) if (fl>.97).any() else None
            if y0 is not None:
                k=m[y0-1:y0+2].copy();m[y0-1:y0+2]=0
                below=m[y0+2:].any(1);deep=int(np.nonzero(below)[0].max()+2) if below.any() else 0
                m[y0-1:y0+2]=m[y0-2]|m[min(y0+2,ch-1)]
            else: deep=0
            cn,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);f_=np.zeros(m.shape,np.uint8);cv2.drawContours(f_,cn,-1,1,-1);m=f_>0   # grey steel inside a figure is not a gap
            nl,lab,st,ce=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8);a=st[1:,4];big=a.max();loose=[(int(st[i+1,4]),int(ce[i+1][0]),int(ce[i+1][1])) for i in range(nl-1) if 14<a[i]<big]
            if n==1: rest=deep   # what stands nearer to us is a little under the line at rest already
            if deep>rest+5: print(f'motion {n}: {deep-rest} px further under the floor than at rest')
            for l in loose: print(f'motion {n}: loose piece of {l[0]} px at ({l[1]},{l[2]}) of its frame')
            ys,xs=np.nonzero(lab==1+int(a.argmax()));cx,cy=(xs.min()+xs.max())//2,(ys.min()+ys.max())//2;s=max(xs.max()-xs.min(),ys.max()-ys.min())//2+16
            p=np.full((2*s,2*s,3),bg,np.uint8);x0,yy0=cx-s,cy-s;sx0,sy0=max(x0,0),max(yy0,0);sub=q[sy0:min(cy+s,ch),sx0:min(cx+s,cw)].copy();p[sy0-yy0:sy0-yy0+sub.shape[0],sx0-x0:sx0-x0+sub.shape[1]]=sub
            for l in loose: cv2.circle(p,(l[1]-x0,l[2]-yy0),9,(40,40,230),1)
            p=cv2.resize(p,(560,560),interpolation=cv2.INTER_CUBIC);cv2.putText(p,str(n),(12,34),cv2.FONT_HERSHEY_SIMPLEX,1,(20,20,20),2);tiles.append(p)
    while len(tiles)%4: tiles.append(np.full((560,560,3),bg,np.uint8))
    cv2.imwrite(O+f'pre_{fig}.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]),[cv2.IMWRITE_JPEG_QUALITY,90]);print(n,'motions, large:',O+f'pre_{fig}.jpg')
if __name__=='__main__': main(*sys.argv[1:3])
