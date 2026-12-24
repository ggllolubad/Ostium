"""The Burial Hall's own measured light (data/rooms/barrow_hall_stage.json) laid on the solid figure at the place he stands."""
import json,zlib,base64
from show import *
def hall():
    d=json.load(open('/home/claude/ostium/data/rooms/barrow_hall_stage.json'));t=d['tex'];a=np.frombuffer(zlib.decompress(base64.b64decode(t['z'])),'<f2').reshape(t['h'],t['w'],4).astype(float);x=int(850/1480*48)
    K=[a[i*16+7:i*16+14,x-1:x+2,:3].mean((0,1)) for i in range(6)];return K
def light():
    K=hall();lum=lambda c:float(np.dot(c,[.3,.55,.15]))
    K[4]=K[4]*.86;K[5]=K[5]*.8
    # the shaft from the smoke hole stands behind and to the right of him, over his shoulder
    return dict(K=[list(k) for k in K],key=(.42,.80,-.30),kcol=(.82,1.,1.06),kk=1.0,amb=.92,gain=.84,grade=.55)
def bake(M,out,T=None,yaw=0,px=2.,box=(-360,230,-30,830),ss=2):
    im=render(M,T,yaw,px,box,light=light(),ss=ss);a=np.maximum(im[...,3:],1e-4);c=np.clip(im[...,:3]/a,0,1);cv2.imwrite(out,(np.dstack([c[...,::-1],im[...,3]])*255).astype(np.uint8));return im
if __name__=='__main__':
    M=pickle.load(open(D+'/../out/thane.pkl','rb'));bake(M,D+'/../gd/thane_room.png')
