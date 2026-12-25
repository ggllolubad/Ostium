import json
O='/home/claude/ostium/'; p=O+'art/party/scenes/floors/rooms.json'; J=json.load(open(p)); A=J['silence_boss']['add']; n=0
for x in A:
    if x[0]=='(.80f + .3f * fern))':
        x[1]='(.05f + .80f * ss(.17f, .03f, fabsf(ns(V(an * rr * 20.f + 1.6f * ns(p * 5.f), 2, rr * 3.2f)))) * ss(-.05f, .22f, ns(V(an * rr * 7.f, 5, rr * 6.f))) + .55f * ss(.17f, .04f, fabsf(ns(V(an * rr * 46.f + ns(p * 9.f), 7, rr * 9.f)))) * ss(.0f, .25f, ns(p * 4.f))))'; n+=1
assert n==1
t=open(O+'art/party/scenes/room3/silence_boss.cpp').read()
for a,b in A: assert t.count(a)==1,a[:60]; t=t.replace(a,b,1)
open(p,'w').write('{\n'+',\n'.join(' %s: %s'%(json.dumps(k),json.dumps(v)) for k,v in J.items())+'\n}\n')
p=O+'scripts/spoils_view.gd'; s=open(p).read(); i=s.index('const SEEN := ['); j=s.index(']',i)+1
L=[k for k in J if k not in ('hive_road','rime_breach')]; assert len(L)==68
s=s[:i]+'const SEEN := [\n'+',\n'.join('	'+', '.join('"%s"'%k for k in L[a:a+9]) for a in range(0,len(L),9))+']'+s[j:]
open(p,'w').write(s)
q='/home/claude/team/tmp/floors/note.md'; s=open(q).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('STATE_HERE','''- **68 of 70 floors are live, all graded B+ by the reviewer** (09:37 to 12:50 on 2026-12-24, notes in `/home/claude/team/review/floors.md` of that day). The other two, `hive_road` and `rime_breach`, are drawn, but no encounter in data/encounters.json uses those rooms, so nobody has seen them with cards on: look before adding them to `SEEN` if a fight ever goes there.
- All 45 rulers' things lie on their floors, seen in the game, passed.
- The crypt and the Gauntlet use the floor too. Seen in Vulkan (2560 x 1080) and OpenGL (1920 x 1200, 1280 x 960).
- Small things the reviewer would still touch: rims of prints saw-toothed in small steps (snow); tufts of grass all one star; the hive's loam looks like brains from near: smaller crumbs between; field stones of garden_grove lie like torn paper: thickness at the lit side; drops of blood run through joints; rust in the foundry soft at every edge; the Bell Below's shard hangs a little above its shadow (model).''')
r('## 2. The 69 floors','## 2. The 70 floors')
i=s.index('## Open faults and what'); s=s[:i]+'''## Never checked
- Gamepad by hand, a real player's machine, macOS, the two-player floor test after the changes of 2026-12-24 (the view's co-op code itself was not changed).
'''
r('Settings are defined after the room\'s code on purpose.','Settings are defined after the room\'s code on purpose. The pen\'s strokes in the half-dark (look `hatch`) read as printed lines on snow: off wherever `tread` is set. Ground that lies in ground without a line between: `ground` (ids).')
open(q,'w').write(s); open(O+'art/process/handover/end_of_fight_and_camp.md','w').write(s)
