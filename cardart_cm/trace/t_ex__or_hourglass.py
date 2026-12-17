# or_hourglass (the great hourglass): what Stroke of Twelve needs to hold it by its frame and strike with it.
# - the left post's centre line (the wooden pillar between the caps, x about 40..80): where her fist grips it
# - the top cap's outline (opaque rows 270..385) and the bottom cap's outline (rows 955..1110): the striking face is the
#   bottom cap's outer (lower) edge
# - the frame's top row (below the chain and hook, which the card cuts away)
import json, os, numpy as np, trace as T
id='or_hourglass'; im=T.load(id); a=im[...,3]
# left post: in each row between the caps, the run of opaque pixels nearest the left edge
post=[]
for y in range(400,950,10):
    xs=np.where(a[y,0:140]>200)[0]
    if len(xs)==0: continue
    # the first opaque run from the left
    run=[xs[0]]
    for x in xs[1:]:
        if x==run[-1]+1: run.append(x)
        else: break
    if run[-1]-run[0]+1<60: post.append([round(float(run[0]+run[-1])/2,1),y,int(run[-1]-run[0]+1)])
print('post widths', [p[2] for p in post][:8], 'x', post[0][:2], post[-1][:2])
# caps: the outline of everything opaque in their rows (a band clipped from the full mask)
def capOutline(y0,y1,step=4):
    L,R=[],[]
    for y in range(y0,y1+1,step):
        xs=np.where(a[y,:]>200)[0]
        if len(xs)==0: continue
        L.append([int(xs[0]),y]); R.append([int(xs[-1]),y])
    return L+R[::-1]
topCap=capOutline(282,384); botCap=capOutline(958,1112)
bottom=[[x,int(np.where(a[:,x]>200)[0].max())] for x in range(10,500,12) if np.any(a[950:,x]>200)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'topCap':topCap,'botCap':botCap},'lines':{'post':[p[:2] for p in post],'bottom':bottom},'points':{'grip':post[1][:2],'frameTop':[254,282]}}
json.dump(F,open('ex__'+id+'.json','w')); T.dbg(id,im,F); os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
