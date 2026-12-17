import json, numpy as np, cv2, trace as T
from PIL import Image
# Death's Ledger: the outline; the two page faces (the pale paper: light, low saturation, split at the gutter) as
# regions, their centres; the gutter (the darkest column between them); the book's lower edge (outline's lower chain)
id='deaths_ledger'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
r,g,b=im[...,0],im[...,1],im[...,2]; lum=(r+g+b)/3
paper=((lum>150)&(np.abs(r-b)<60)&(a>0)).astype(np.uint8); paper=cv2.morphologyEx(paper,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
ys,xs=np.where(paper>0); x0,x1=xs.min(),xs.max()
# gutter: the column in the middle third with the least paper
mid=range(x0+(x1-x0)//3, x0+2*(x1-x0)//3); gut=min(mid,key=lambda x:paper[:,x].sum())
regs={}; cen={}
for k,(lo,hi) in {'pageL':(x0,gut-6),'pageR':(gut+6,x1)}.items():
    m=paper.copy(); m[:, :lo]=0; m[:, hi:]=0
    n,lab,st,cc=cv2.connectedComponentsWithStats(m,8); i=1+int(np.argmax(st[1:,4]))
    c2,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); regs[k]=cv2.approxPolyDP(max(c2,key=cv2.contourArea),3.0,True).reshape(-1,2).tolist(); cen[k]=[int(cc[i][0]),int(cc[i][1])]
low=[]
for x in range(10,W-10,40):
    yy=np.where(a[:,x])[0]
    if len(yy): low.append([x,int(yy[-1])])
F={'w':W,'h':H,'bands':[],'regions':dict(out=out,**regs),'lines':{'low':low},'points':{'gutter':[int(gut),int(np.median(np.where(a[:,gut])[0]))],'pageLC':cen['pageL'],'pageRC':cen['pageR']}}
print(F['points'],x0,x1)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
