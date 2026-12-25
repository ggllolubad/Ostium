import json,os,glob,cv2,numpy as np,shutil
C=json.load(open('/home/claude/team/tmp/floors/cases.json')); D='/home/claude/team/tmp/floors/rev2/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
def tag(c):
    f=c.split(':'); return f[0]+'_'+f[1]+('_'+f[3] if len(f)>3 else '')
def sheet(n,L,w,h,c):
    T=[]
    for k,f in L:
        im=cv2.resize(cv2.imread(f),(w,h),interpolation=3); cv2.putText(im,k,(int(w*.45),16),0,.5,(0,0,0),3); cv2.putText(im,k,(int(w*.45),16),0,.5,(255,255,255),1); T.append(im)
    while len(T)%c: T.append(T[0]*0)
    cv2.imwrite(D+n,np.vstack([np.hstack(T[j:j+c]) for j in range(0,len(T),c)]),[1,90])
R=[];P=[]
for c in C:
    t=tag(c); k=c.split(':')[3] if ':ruler' in c else c.split(':')[0]
    for x in 'ac':
        if os.path.exists(f'{t}_{x}.jpg'): shutil.copy(f'{t}_{x}.jpg',D+k+('' if x=='a' else '_end')+'.jpg')
        else: print('missing',t,x)
    (R if ':ruler' in c else P).append((k,f'{t}_{"c" if ":ruler" in c else "a"}.jpg'))
for i in range(0,len(R),15): sheet(f'rulers_{i//15+1}.jpg',R[i:i+15],720,450,3)
sheet('rooms.jpg',P,720,450,3); print(len(R),len(P))
