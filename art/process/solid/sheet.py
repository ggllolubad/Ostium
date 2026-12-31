"""The sheets a calling is judged on. OUT=<dir> python3 sheet.py calling|fights <figure> ...
calling: OUT/calling.png, all side by side at full size on grey, standing on one line; OUT/black.png, the same as black shapes, for telling them apart by outline
fights : OUT/fights.jpg, a row a room, a column a figure, at the size players see (from OUT/fights, made by make.sh fights)"""
import sys,os,glob,cv2,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
O=os.environ.get('OUT','/tmp')+'/';k,W=sys.argv[1],sys.argv[2:];BG=(122,126,128)
if k=='calling':
    I=[]
    for w in W:
        i=cv2.imread(O+w+'.png',-1);ys,xs=np.nonzero(i[...,3]>8);I.append(i[ys.min():ys.max()+1,xs.min():xs.max()+1].astype(np.float32))
    h=max(i.shape[0] for i in I)+120;s=np.full((h,sum(i.shape[1]+60 for i in I)+60,3),BG,np.float32);b=s.copy();x=60
    for i in I:
        a=i[...,3:]/255;y=h-50-i.shape[0];q=(slice(y,y+i.shape[0]),slice(x,x+i.shape[1]));s[q]=s[q]*(1-a)+i[...,:3]*a;b[q]=b[q]*(1-a);x+=i.shape[1]+60
    cv2.imwrite(O+'calling.png',s.astype(np.uint8));cv2.imwrite(O+'black.png',cv2.resize(b.astype(np.uint8),None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA));print(O+'calling.png',s.shape)
else:
    import subprocess
    R=[]
    for n in (53,162,76,3):
        r=[]
        for w in W:
            p=subprocess.check_output([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'figs.py'),w],text=True).split()[2];o='duelist' if p.split(':')[0]=='bulwark' else 'bulwark'
            f=O+f'fights/{p.replace(":","-")}_{o}_hexweaver_{n}.png';i=cv2.imread(f)
            r.append(np.zeros((460,460,3),np.uint8) if i is None else i[395:855,590:1050])   # the front man
        R.append(np.hstack(r))
    cv2.imwrite(O+'fights.jpg',np.vstack(R),[cv2.IMWRITE_JPEG_QUALITY,92]);print(O+'fights.jpg')
