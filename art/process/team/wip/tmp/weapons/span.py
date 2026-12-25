import json,math
P='/home/claude/ostium/data/motions/hero_pursuivant.json';raw=open(P).read();d=json.loads(raw)
for ind in (1,2,None):
    if json.dumps(d,indent=ind).strip()==raw.strip(): break
else: print('format differs')
print('indent',ind)
R=lambda v,a:(v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a));D=math.radians
PE=(190.8,291.6);T=(191.28,279.78);S=(176.28,178.2);E=(159.72,246.48);H=(216.3,280.68)
ua=math.dist(S,E);fa=math.dist(E,H)
def solve(tor,pel,hand,bow):
    a=D(tor);s=R((S[0]-T[0],S[1]-T[1]),a);s=(s[0]+T[0]+pel[0],s[1]+T[1]+pel[1])
    dx,dy=hand[0]-s[0],hand[1]-s[1];L=min(math.hypot(dx,dy),(ua+fa)*.995);base=math.atan2(dy,dx)
    c=math.acos((ua*ua+L*L-fa*fa)/(2*ua*L));up=base+c   # the elbow goes back
    el=(s[0]+ua*math.cos(up),s[1]+ua*math.sin(up));fo=math.atan2(hand[1]-el[1],hand[0]-el[0])
    u0=math.atan2(E[1]-S[1],E[0]-S[0]);f0=math.atan2(H[1]-E[1],H[0]-E[0]);w=lambda x:(x+180)%360-180
    U=w(math.degrees(up-u0)-tor);F=w(math.degrees(fo-f0)-tor-U);N=w(bow-tor-U-F);return [round(v,1) for v in(U,F,N)],round(math.dist(s,hand)/(ua+fa),2)
HP=(224,301);B=114
keys=[]
def k(t,e,tor,py,head,hand=HP,bow=B,**x):
    (U,F,N),r=solve(tor,(0,py),hand,bow);print(t,U,F,N,r);keys.append({"t":t,"e":e,"pel":[0,py],**x,"b":{"torso":tor,"head":head,"upperarm_n":U,"forearm_n":F,"hand_n":N}})
k(.2,'out',26,9,9,(224,296)); k(.26,'lin',27,9,9,(224,296))
for t,tor,py,he in((.34,24,8,8),(.42,19,7,6),(.5,13,5.5,4),(.58,8,4,2)): k(t,'lin',tor,py,he,(224,{.34:296,.42:298}.get(t,300)))
k(.66,'io',6,3,3)
keys.append({"t":.84,"e":"io","pel":[0,1],"b":{"torso":1,"head":1,"hand_n":3}})
d['span_stirrup']={"dur":1.0,"keys":keys,"impact":.58,"plant":True,"still":.95,"fx":"buff"}
o={}
for n,c in d.items():
    if n=='span_stirrup': continue
    o[n]=c
    if n=='span': o['span_stirrup']=d['span_stirrup']
open(P,'w').write(json.dumps(o,indent=ind)+('\n' if raw.endswith('\n') else ''))
