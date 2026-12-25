import json
O='/home/claude/ostium/'; p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p)); A=J['silence_boss']['add']
for x in A: 
    x[1]=x[1].replace('.045f * ns(p * 150.f)','.040f * ns(p * 70.f)').replace('.17f * ns(p * 110.f)','.15f * ns(p * 60.f)')
A.append(['(.80f + .3f * fern))','(.62f + .14f * fern + .42f * ns(V(an * rr * 36.f, 2, rr * 8.f)) + .26f * ns(p * 48.f)))'])
t=open(O+'art/party/scenes/room3/silence_boss.cpp').read()
for a,b in A: assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b,1)
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
