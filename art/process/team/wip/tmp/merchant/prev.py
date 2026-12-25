import cv2,os
D='/home/claude/ostium/assets/art/merchant/man/';T='/home/claude/team/tmp/merchant/'
for v in ('fig','table'):
    cv2.imwrite(T+v+'_base.png',cv2.imread(D+v+'.webp',-1))
    for s,n in (('l','light'),('g','glow'),('f','front')): cv2.imwrite(T+v+'_'+n+'.png',cv2.imread(D+v+'_'+s+'.webp'))
    os.system(f'cd {T}; python3 show.py {v} {v}.jpg')
cv2.imwrite(T+'fc.jpg',cv2.imread(T+'fig.jpg')[1000:1680,480:1740]); cv2.imwrite(T+'tc.jpg',cv2.imread(T+'table.jpg')[60:1060,560:2440])
