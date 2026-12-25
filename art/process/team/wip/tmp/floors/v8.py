import json
O='/home/claude/ostium/'
F=O+'art/party/scenes/floors/floor.h'; s=open(F).read()
a='s.al = s.al * (1 - .45f * b * deep);'; assert s.count(a)==1
s=s.replace(a,a+' if (id == WATER_ID) s.al = s.al + hex(0x4a0a0a) * (.8f * b);'); open(F,'w').write(s)
p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p)); n=0
for x in J['silence_boss']['add']:
    if 'mixf(.45f' in x[1]: x[1]+=' s.al = s.al * (1 + .16f * ns(p * 26.f) + .12f * ns(p * 90.f)); s.n = nrm(s.n + V(ns(p * 34.f) + .7f * ns(p * 120.f), 0, ns(p * 34.f + V(5, 0, 9)) + .7f * ns(p * 120.f + V(2, 0, 6))) * .30f);'; n+=1
assert n==1
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
