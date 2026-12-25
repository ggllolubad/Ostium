import json,sys,numpy as np
sys.path[:0]=['/home/claude/ostium/art/abbey_mock/ink3']
import table_cam as tc
R='/home/claude/ostium/'; J=json.load(open(R+'data/merchant_table.json')); I=R+'assets/art/merchant/items/'
import table_merchant as tm
C=np.array(tm.C0); 
def edge(y):  # cloth's left and right at stage y
    cam=tc.Cam(**J['camera']); t=np.linspace(0,1,40)[:,None]; P=np.concatenate([C[i]+(C[(i+1)%len(C)]-C[i])*t for i in range(len(C))]); q=cam.stage(np.c_[P[:,0],np.full(len(P),J['top']+.006),P[:,1]]); m=abs(q[:,1]-y)<6; return q[m,0].min(),q[m,0].max()
def box(place,id,at):
    d=json.load(open(I+place+'.json'))[id]; return at[0]+d['o'][0],at[1]+d['o'][1],at[0]+d['o'][0]+d['w'][0],at[1]+d['o'][1]+d['w'][1],at[0]+d['so'][0],at[0]+d['so'][0]+d['sw'][0]
def over(place,id,tag): d=json.load(open(I+place+'.json'))[id]; return tag[0],tag[1]-(25+d['o'][1]+d['w'][1])
def rep(n,b):
    L=min(edge(y)[0] if 1 else 0 for y in (b[1],)); L=max(edge(y)[0] for y in np.linspace(b[1],b[3],7)); Rr=min(edge(y)[1] for y in np.linspace(b[1],b[3],7)); print('%-10s x %5.0f..%5.0f y %4.0f..%4.0f  room left %4.0f right %4.0f'%(n,b[0],b[2],b[1],b[3],b[0]-L,Rr-b[2]), 'shadow %.0f..%.0f'%b[4:] if len(b)>4 else '')
if __name__=='__main__':
    for s in J['supplies']: rep(s['k'],box('supply',s['k'],over('supply',s['k'],s['tag']))); t=s['tag']; rep(' slip',(t[0]-69,t[1]-29,t[0]+69,t[1]+29))
    t=J['strike']['tag']; rep('cull',box('service','cull',over('service','cull',t))); rep(' slip',(t[0]-73,t[1]-27,t[0]+73,t[1]+27))
    U=J['upgrade']; rep('head',(U['head'][0]-76,U['head'][1]-14,U['head'][0]+76,U['head'][1]+14)); [rep('line',(U['x']-75,U['y']+i*U['dy']-16,U['x']+75,U['y']+i*U['dy']+16)) for i in range(4)]
    t=J['purse_tag']; rep('sum',(t[0]-52,t[1]-22,t[0]+52,t[1]+22))
