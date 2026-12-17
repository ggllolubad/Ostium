import json, numpy as np, cv2, trace as T
id='el_hold_the_breath'; im=T.load(id)
# the gourd's body with its cord opened away; then the neck's two edges row by row (the stopper above y=118 left out)
body,thin=T.body(im,k=41)
m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[np.array(body,np.int32)],1)
L=[];R=[]
for y in range(124,470,10):
    xs=np.where(m[y]>0)[0]
    if len(xs): L.append([int(xs.min()),y]); R.append([int(xs.max()),y])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{'neckL':L,'neckR':R}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg(id,im,F); print(L[:4],R[:4],L[-1],R[-1])
