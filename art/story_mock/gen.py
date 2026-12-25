import random
from PIL import Image
c=Image.open('/home/claude/ostium/assets/art/hub/rooms/church/room.webp').convert('RGB')
# nave crop origin (1000,900); door centre x=885 -> 1885 in full
# one wide slab from the church's plain stones, mirrored so it has no seams
q=c.crop((3440,1230,3700,1800)); 
from PIL import ImageOps
q=q.resize((534,1170)); row=Image.new('RGB',(1602,1170)); row.paste(q,(0,0)); row.paste(ImageOps.mirror(q),(534,0)); row.paste(q,(1068,0)); row.crop((0,0,1600,1000)).save('slab.jpg',quality=92)
cl=Image.open('/home/claude/ostium/assets/art/hub/tables/sacristy/table.webp').convert('RGB'); k_=3.2
cl.crop((int(478*k_),int(546*k_),int(1024*k_),int(642*k_))).save('cloth.png')
c.crop((1385,1100,2385,1725)).resize((1600,1000),Image.LANCZOS).save('door.jpg',quality=93)
W={'drowned':('The Drowned Kingdom','void','water','Drown'),'mire':('The Rotmire','toxin','water','Toxic Pool'),'baths':('The Boiling Baths','fire','water','Scald'),'pits':('The Sulphur Pits','fire','toxin','Combust'),'foundry':('The Storm Foundry','fire','lightning','Plasma'),'coast':('The Stormwrack Coast','lightning','water','Electrocute'),'fleet':('The Icebound Fleet','frost','water','Freeze'),'rime':('The Sundered Rime','fire','frost','Thermal Shock'),'barrow':('The Hollow Barrow','frost','toxin','Cryo-rot'),'hive':('The Venom Spires','lightning','toxin','Neurotoxin'),'spire':('The Stilled Spire','frost','lightning','Lockdown'),'silence':('The White Silence','frost','void','Absolute Zero'),'pyre':('The Black Pyre','fire','void','Hollow Flame'),'garden':('The Blighted Garden','toxin','void','Blight'),'sky':('The Torn Sky','lightning','void','Discharge')}
O=list(W); R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV']
ST={'drowned':'s','mire':'s','baths':'s','pits':'l','foundry':'s','coast':'s','fleet':'w'}
COL={'fire':'#ff7a4a','frost':'#8fc4ff','lightning':'#ffd24a','water':'#4aa3e8','toxin':'#8fd05a','void':'#a884e8'}
ELS=['fire','frost','lightning','water','toxin','void']
CSS='''
@font-face{font-family:rm;src:url(IMFeENrm28P.ttf)}@font-face{font-family:it;src:url(IMFeENit28P.ttf)}@font-face{font-family:sc;src:url(IMFeENsc28P.ttf)}@font-face{font-family:bl;src:url(UnifrakturMaguntia-Book.ttf)}
*{box-sizing:border-box;margin:0}body{width:1600px;height:1000px;overflow:hidden;background:#0c0806;color:#f3e6cb;font-family:rm;position:relative}
.a{position:absolute}.bl{font-family:bl}.sc{font-family:sc}.it{font-family:it}
.sh{text-shadow:0 2px 3px #000,0 0 14px #000,0 0 4px #000}
.gold{color:#e9bd62}.dim{color:#c3ad88}
.btn{font-family:sc;font-size:30px;text-align:center;color:#f7eedb;background:linear-gradient(#7d2418,#54150e);border:2px solid #1c0b07;box-shadow:inset 0 0 0 2px #b0683d88,0 5px 14px #000a;padding:11px 0}
.btn.iron{background:linear-gradient(#5b5c61,#37383c);box-shadow:inset 0 0 0 2px #a9adb588,0 5px 14px #000a}
.lab{font-family:sc;font-size:21px;color:#e9bd62}
.tooth{position:absolute;transform-origin:50% 50%}
.tooth img{height:100%;display:block}
'''
def tooth(i,x,y,h,st,rot=0,tag=''):
    im=Image.open(f't{i}.png'); w=im.width*h/im.height; k=O[i]; a,b=W[k][1],W[k][2]
    s=''
    if st=='l': f=f'brightness(1.18) drop-shadow(0 0 {h*.05:.0f}px #fff6d8) drop-shadow(-{h*.05:.0f}px 0 {h*.13:.0f}px {COL[a]}) drop-shadow({h*.05:.0f}px 0 {h*.13:.0f}px {COL[b]})'
    elif st=='s': f='grayscale(.55) brightness(.72) drop-shadow(0 4px 5px #000a)'
    elif st=='o': f='brightness(0) opacity(.55)'
    else: f='drop-shadow(0 6px 8px #000b)'
    if st=='s':
        sw=max(3,h*.085)
        s=f'''<svg class=a style="left:0;top:0;overflow:visible" width={w} height={h} viewBox="0 0 {w} {h}">
        <defs><linearGradient id=g{i} x2=0 y2=1><stop offset=0 stop-color="#8d9099"/><stop offset=1 stop-color="#3c3e44"/></linearGradient></defs>
        <g stroke="#0d0b0a" stroke-width={max(1.2,h*.014)}>
        <path d="M{-w*.1} {h*.2} L{w*1.1} {h*.2} L{w*1.1} {h*.2+sw} L{-w*.1} {h*.2+sw}Z" fill="url(#g{i})"/>
        <path d="M{-w*.04} {h*.6} L{w*1.04} {h*.6} L{w*1.04} {h*.6+sw} L{-w*.04} {h*.6+sw}Z" fill="url(#g{i})"/>
        <path d="M{w*.5-sw/2} {h*.2} v{h*.42} h{sw} v{-h*.42}Z" fill="url(#g{i})"/>
        <rect x={w*.5-sw} y={h*.33} width={sw*2} height={sw*1.9} rx={sw*.3} fill="#4a4c53"/></g>
        <circle cx={w*.5} cy={h*.33+sw*.85} r={sw*.33} fill="#0d0b0a"/>
        <g fill="#c9ccd4"><circle cx={w*.02} cy={h*.2+sw/2} r={sw*.17} /><circle cx={w*.98} cy={h*.2+sw/2} r={sw*.17} /><circle cx={w*.06} cy={h*.6+sw/2} r={sw*.17} /><circle cx={w*.94} cy={h*.6+sw/2} r={sw*.17} /></g></svg>'''
    return f'<div class=tooth style="left:{x-w/2}px;top:{y-h/2}px;height:{h}px;width:{w}px;transform:rotate({rot}deg)"><img src=t{i}.png style="filter:{f}">{s}{tag}</div>'
def mark(e,x,y,s,extra=''): return f'<img class=a src={e}.png style="left:{x-s/2}px;top:{y-s/2}px;width:{s}px;filter:drop-shadow(0 4px 6px #000a);{extra}">'
def page(n,b): open(n+'.html','w').write(f'<!doctype html><meta charset=utf8><style>{CSS}</style><body>{b}')

NOW_S='Every hero starts each fight with <b class=gold>1 Ward against Frost</b> and <b class=gold>1 against Water</b>.'
SUM_S='With your other sealed Teeth: Frost 1, Water 5.'
END_S='The sealed door stays shut for good. The worlds stay broken, but they stop growing.'
NOW_L='Your <b class=gold>Freeze</b> is stronger: the blow that shatters a frozen foe deals <b class=gold>4 more damage</b>.'
SUM_L='Only when your own company sets it off.'
END_L='She who is behind the sealed door wakes whole. The worlds become one again, with everything still in them.'
QA='The ice held a whole fleet still, and never sank it. That is all I ask of iron.'
QP='The leviathan ran from a wound nobody had mended. I would mend it.'

# ---------------- 1: between them
def way(x,w,who,verb,sub,q,now,summ,end,iron,al='left'):
    return f'''<div class="a sh" style="left:{x}px;top:512px;width:{w}px">
    <div class="it" style="font-size:25px;line-height:1.22;color:#fff3da">\u201c{q}\u201d</div><div class="sc dim" style="font-size:19px;margin:3px 0 12px">{who}</div>
    <div class=lab>Now</div><div style="font-size:23px;line-height:1.25">{now}</div><div class="it dim" style="font-size:18px;margin-top:2px">{summ}</div>
    <div class=lab style="margin-top:10px">In the end</div><div style="font-size:23px;line-height:1.25">{end}</div></div>
    <div class="a btn {iron}" style="left:{x}px;top:900px;width:{w}px">{verb}</div>'''
b=f'''<img class=a src=door.jpg style="filter:brightness(.62)">
<div class=a style="inset:0;background:radial-gradient(ellipse 420px 420px at 800px 330px,#0000 0,#0006 60%,#000b 100%)"></div>
<img class=a src=ky_aldric_room.png style="left:40px;top:70px;height:900px;filter:brightness(.86) sepia(.12)">
<img class=a src=ky_abbot_room.png style="left:1000px;top:118px;height:560px;transform:scaleX(-1);filter:brightness(.88) sepia(.12)">
<div class=a style="left:0;top:380px;width:1600px;height:620px;background:linear-gradient(#0000,#0b0705e8 22%,#0b0705f8 60%)"></div>
<div class=a style="left:575px;top:488px;width:450px;height:512px;background:linear-gradient(90deg,#000a,#0000 12%,#0000 88%,#000a),linear-gradient(#0000,#0009),url(stone.jpg) -10px -330px;background-size:auto,auto,620px;border:3px solid #120c09;filter:brightness(1.15)"></div>
<img class=a src=cloth.png style="left:560px;top:470px;width:480px;height:74px;border-radius:8px;box-shadow:0 10px 18px #000c">
<div class=a style="left:600px;top:120px;width:400px;height:420px;background:radial-gradient(closest-side,#ffe2a055,#0000)"></div>
{tooth(6,800,330,330,'w')}
<div class="a bl sh" style="left:0;width:1600px;top:18px;text-align:center;font-size:52px;color:#f7e6bd">The Tooth of the Icebound Fleet</div>
<div class="a it sh dim" style="left:0;width:1600px;top:84px;text-align:center;font-size:24px">It is yours to decide what becomes of it.</div>
{mark('frost',700,632,132)}{mark('water',900,632,132)}
<div class="a sc sh" style="left:620px;width:160px;top:704px;text-align:center;font-size:27px">Frost</div><div class="a sc sh" style="left:820px;width:160px;top:704px;text-align:center;font-size:27px">Water</div>
<div class="a sh it" style="left:600px;width:400px;top:752px;text-align:center;font-size:22px;line-height:1.25">Where they met, the sea froze.<br>Together they are <span class=gold>Freeze</span>.</div>
<div class="a sc sh" style="left:600px;width:400px;top:838px;text-align:center;font-size:24px"><span class=dim style="border-bottom:1px solid #c3ad8877">Not yet: leave it on its cloth</span></div>
<div class="a sc sh" style="left:600px;width:400px;top:914px;text-align:center;font-size:24px"><span class=gold style="border-bottom:1px solid #e9bd6277">See all fifteen</span></div>
{way(60,485,'Prior Aldric','Lay it in the altar','',QP,NOW_L,SUM_L,END_L,'')}
{way(1055,485,'The Abbot','Seal it in iron','',QA,NOW_S,SUM_S,END_S,'iron')}'''
page('m1',b)

# ---------------- 2: on the altar, from above
random.seed(4)
chain=''.join(f'<ellipse cx={0} cy={0} rx={24 if i%2==0 else 9} ry=13 transform="translate({x} {y}) rotate({r})" fill="none" stroke="#0d0b0a" stroke-width=13 /><ellipse rx={24 if i%2==0 else 9} ry=13 transform="translate({x} {y}) rotate({r})" fill="none" stroke="#777a83" stroke-width=7 />' for i,(x,y,r) in enumerate([(20+i*30,150+26*__import__('math').sin(i*.75),22*__import__('math').cos(i*.75)) for i in range(11)]))
clasp=f'''<svg class=a style="left:250px;top:330px;overflow:visible;filter:drop-shadow(0 10px 8px #000a)" width=360 height=230><g transform="translate(0 40)">{chain}</g>
<g stroke="#0d0b0a" stroke-width=5><path d="M70 20 h210 v34 h-210z" fill="#6c6f78"/><path d="M95 96 h160 v32 h-160z" fill="#5b5e66"/><path d="M158 20 h34 v108 h-34z" fill="#7b7e87"/><rect x=140 y=52 width=70 height=58 rx=8 fill="#53565e"/></g><circle cx=175 cy=76 r=9 fill="#0d0b0a"/><path d="M171 78 h8 l4 20 h-16z" fill="#0d0b0a"/><g fill="#c9ccd4"><circle cx=88 cy=37 r=5 /><circle cx=262 cy=37 r=5 /><circle cx=112 cy=112 r=5 /><circle cx=238 cy=112 r=5 /></g></svg>'''
sock='''<svg class=a style="left:985px;top:318px;overflow:visible" width=380 height=250><defs><radialGradient id=so><stop offset=0 stop-color="#ffdf9a"/><stop offset=.35 stop-color="#d98a3a"/><stop offset=.75 stop-color="#3b1710"/><stop offset=1 stop-color="#120705"/></radialGradient><pattern id=st width=400 height=900 patternUnits=userSpaceOnUse><image href=stone.jpg y=-300 /></pattern></defs>
<path d="M20 60 q170 -80 340 0 l14 130 q-180 70 -368 0z" fill="url(#st)" stroke="#120c09" stroke-width=6 style="filter:brightness(1.5) drop-shadow(0 12px 9px #000b)"/>
<ellipse cx=190 cy=130 rx=74 ry=62 fill="url(#so)" stroke="#120c09" stroke-width=6 /><ellipse cx=70 cy=132 rx=30 ry=40 fill="#1a0f0b" stroke="#120c09" stroke-width=5 /><ellipse cx=310 cy=132 rx=30 ry=40 fill="#1a0f0b" stroke="#120c09" stroke-width=5 /></svg>'''
def slip(x,w,verb,now,summ,end,col): return f'''<div class="a sh" style="left:{x}px;top:640px;width:{w}px"><div class="bl" style="font-size:40px;color:{col}">{verb}</div>
<div style="font-size:23px;line-height:1.24;margin-top:4px"><span class=lab>Now&nbsp;</span> {now}</div><div class="it dim" style="font-size:18px">{summ}</div>
<div style="font-size:23px;line-height:1.24;margin-top:8px"><span class=lab>In the end&nbsp;</span> {end}</div></div>'''
b=f'''<img class=a src=chtable.jpg style="left:-160px;top:0;filter:brightness(.92)">
<div class=a style="left:0;top:540px;width:1600px;height:460px;background:linear-gradient(#0000,#0b0705d8 24%,#0b0705ee)"></div>
<img class=a src=cloth.png style="left:640px;top:300px;width:320px;height:300px;border-radius:10px;box-shadow:0 8px 14px #0009">
{clasp}{sock}{tooth(6,800,455,250,'w',14)}
<div class="a bl sh" style="left:0;width:1600px;top:16px;text-align:center;font-size:46px;color:#f7e6bd">The Tooth of the Icebound Fleet</div>
{mark('frost',752,672,92)}{mark('water',848,672,92)}
<div class="a sc sh" style="left:650px;width:300px;top:724px;text-align:center;font-size:25px">Frost and Water</div>
<div class="a it sh" style="left:640px;width:320px;top:762px;text-align:center;font-size:21px;line-height:1.25">Together they are <span class=gold>Freeze</span>.</div>
<div class="a sc sh" style="left:640px;width:320px;top:880px;text-align:center;font-size:23px"><span class=dim style="border-bottom:1px solid #c3ad8877">Not yet: leave it on its cloth</span></div>
{slip(130,470,'Seal it in iron',NOW_S,SUM_S,END_S,'#d5d9e2')}{slip(1000,470,'Lay it in the altar',NOW_L,SUM_L,END_L,'#ffcf7a')}'''
page('m2',b)

# ---------------- tallies
def count(st): return {e:sum(1 for k,v in ST.items() if v==st and e in W[k][1:3]) for e in ELS}
S,L=count('s'),count('l'); print(S,L)
# ---------------- 3: the board as a jaw
import math
b=f'''<img class=a src=door.jpg style="filter:brightness(.3) blur(3px)"><div class=a style="inset:0;background:radial-gradient(ellipse 900px 620px at 800px 380px,#0000,#0009)"></div>
<svg class=a width=1600 height=1000 style="left:0;top:0"><defs><pattern id=st width=1600 height=1000 patternUnits=userSpaceOnUse ><image href=slab.jpg width=1600 height=1000 /></pattern></defs>
<path d="M104 648 A696 520 0 0 1 1496 648 L1318 648 A518 335 0 0 0 282 648Z" fill="url(#st)" stroke="#120c09" stroke-width=6 style="filter:brightness(1.25) drop-shadow(0 18px 20px #000)"/></svg>
<div class="a bl sh" style="left:0;width:1600px;top:14px;text-align:center;font-size:48px;color:#f7e6bd">The altar</div>'''
pts=[(800-600*math.cos(math.radians(a/10)),640-425*math.sin(math.radians(a/10))) for a in range(75,1726)]
cum=[0]
for p,q in zip(pts,pts[1:]): cum.append(cum[-1]+math.dist(p,q))
import bisect
for i,k in enumerate(O):
    j=min(len(pts)-2,bisect.bisect(cum,cum[-1]*i/14)); j=max(1,j); x,y=pts[j]; dx,dy=pts[j+1][0]-pts[j-1][0],pts[j+1][1]-pts[j-1][1]
    rot=math.degrees(math.atan2(dy,dx)); st=ST.get(k,'o')
    b+=f'<div class=a style="left:{x-42}px;top:{y-60}px;width:84px;height:120px;border-radius:42px;background:radial-gradient(#150b08,#0a0504);box-shadow:inset 0 8px 14px #000,0 0 0 4px #120c09;transform:rotate({rot}deg)"></div>'
    b+=tooth(i,x,y-6,118,st,rot)
    if st=='o':
        b+=f'<div class="a sc" style="left:{x-40}px;top:{y-18}px;width:80px;text-align:center;font-size:27px;color:#9c8563">{R[i]}</div>'
    ox,oy=x+math.sin(math.radians(rot))*-88,y+math.cos(math.radians(rot))*88
    b+=mark(W[k][1],ox-15*math.cos(math.radians(rot)),oy-15*math.sin(math.radians(rot)),32,'opacity:.55' if st=='o' else '')+mark(W[k][2],ox+15*math.cos(math.radians(rot)),oy+15*math.sin(math.radians(rot)),32,'opacity:.55' if st=='o' else '')
b+=f'''<div class="a sh" style="left:430px;width:740px;top:425px;text-align:center"><div class=sc style="font-size:30px;color:#f7e6bd">The Icebound Fleet \u00b7 Frost and Water</div>
<div class="it" style="font-size:23px;margin-top:4px">Home, and not yet decided. Click it to choose.</div>
<div style="font-size:21px;margin-top:14px" class=dim>5 sealed \u00b7 1 laid \u00b7 1 waiting \u00b7 8 still in their worlds</div></div>'''
def tally(x,y,e,w=236):
    ps=''.join(f'<span style="display:inline-block;width:26px;height:16px;margin-right:5px;border:2px solid #120c09;background:{ "linear-gradient(#a4a8b2,#4b4d54)" if n<S[e] else ("#ffcf7a;box-shadow:0 0 9px #ffb23e" if n<S[e]+L[e] else "#2a1d16")}"></span>' for n in range(5))
    v='<span style="color:#d5d9e2">chained in the end</span>' if S[e]>=3 else ('<span class=gold>wakes with her</span>' if L[e]>=3 else f'<span class=dim>{3-S[e]} more to chain it</span>')
    return mark(e,x+32,y+36,62)+f'<div class="a sh" style="left:{x+72}px;top:{y}px;width:{w}px"><div class=sc style="font-size:24px">{e.capitalize()}</div><div style="margin:2px 0">{ps}</div><div class=it style="font-size:18px">{v}</div></div>'
for n,e in enumerate(ELS): b+=tally(70+n*247,690,e)
b+=f'''<div class="a sh" style="left:70px;top:805px;width:1460px;height:2px;background:#e9bd6244"></div>
<div class="a sh" style="left:70px;top:822px;width:700px"><div class=lab>What your Teeth give the company now</div><div style="font-size:22px;line-height:1.35">Ward at the start of a fight: Water 4, Fire 2, Lightning 2, Toxin 1, Void 1<br>Stronger Conjunction: Combust, 6 more damage</div></div>
<div class="a sh" style="left:830px;top:822px;width:700px"><div class=lab>If the sealed door opened today</div><div style="font-size:22px;line-height:1.35">Keep it shut: <span style="color:#d5d9e2">1 of her 6 courses</span> would be chained (Water)<br>Wake her: <span class=gold>none of the 6</span> would stand with you</div></div>
<div class="a sc sh" style="left:0;width:1600px;top:940px;text-align:center;font-size:26px"><span style="border-bottom:1px solid #f3e6cb88">Back to the doors</span></div>'''
page('m3',b)

# ---------------- 4: the board by courses
b=f'''<img class=a src=door.jpg style="filter:brightness(.26) blur(3px)">
<div class="a bl sh" style="left:0;width:1600px;top:12px;text-align:center;font-size:46px;color:#f7e6bd">The altar</div>
<div class=a style="left:60px;top:84px;width:1480px;height:790px;background:linear-gradient(#0002,#0007),url(slab.jpg);background-size:auto,1480px;filter:brightness(1.05);border:4px solid #120c09;box-shadow:0 18px 30px #000"></div>'''
for n,e in enumerate(ELS):
    y=92+n*130
    b+=f'<div class=a style="left:80px;top:{y+2}px;width:1440px;height:124px;background:linear-gradient(90deg,{COL[e]}2a,#0004 40%);border-bottom:2px solid #120c09"></div>'
    b+=mark(e,144,y+62,92)+f'<div class="a sc sh" style="left:204px;top:{y+44}px;font-size:29px">{e.capitalize()}</div>'
    m=0
    for i,k in enumerate(O):
        if e in W[k][1:3]:
            x=430+m*142; st=ST.get(k,'o'); other=[q for q in W[k][1:3] if q!=e][0]
            b+=f'<div class=a style="left:{x-52}px;top:{y+8}px;width:104px;height:110px;border-radius:10px;background:#0d0705aa;box-shadow:inset 0 4px 10px #000"></div>'+tooth(i,x-14,y+62,94,st)+mark(other,x+34,y+98,32,'opacity:.55' if st=='o' else '')
            if st=='o': b+=f'<div class="a sc" style="left:{x-54}px;top:{y+46}px;width:80px;text-align:center;font-size:23px;color:#9c8563">{R[i]}</div>'
            m+=1
    s=f'{S[e]} sealed'+(f', {L[e]} laid' if L[e] else '')
    v='<span style="color:#d5d9e2">Chained in the end</span>' if S[e]>=3 else f'<span class=dim>{3-S[e]} more to chain it</span>'
    b+=f'<div class="a sh" style="left:1130px;top:{y+20}px;width:380px"><div class=sc style="font-size:24px">{s if S[e]+L[e] else "1 home, waiting"}</div><div style="font-size:21px">{"%d Ward against it from the start"%S[e] if S[e] else "No Ward yet"}</div><div class=it style="font-size:20px">{v}</div></div>'
b+=f'''<div class="a sh" style="left:80px;top:886px;width:1440px;font-size:23px;line-height:1.35;text-align:center"><span class=lab>If the sealed door opened today&nbsp;</span> Keep it shut: 1 of her 6 courses chained. Wake her: none would stand with you.</div>
<div class="a sc sh" style="left:0;width:1600px;top:946px;text-align:center;font-size:25px"><span style="border-bottom:1px solid #f3e6cb88">Back to the doors</span></div>'''
page('m4',b)
from PIL import Image as I
I.open('f/three_rest.png').convert('RGB').save('fight.jpg',quality=94)
b='<img class=a src=fight.jpg>'
w=[('fire',2),('frost',1),('lightning',2),('water',5),('toxin',1),('void',1)]
for cx,fr in ((192,1),(431,1),(678,0)):
    ww=[(e,n) for e,n in w if not(e=='frost' and fr==0)]
    x0=cx-(len(ww)-1)*17
    for m,(e,n) in enumerate(ww):
        b+=mark(e,x0+m*34,746,30)+f'<div class="a" style="left:{x0+m*34+3}px;top:748px;width:17px;height:17px;border-radius:9px;background:#120c09;border:1px solid #c3ad88;font-family:rm;font-size:14px;line-height:15px;text-align:center">{n}</div>'
b+=f'''<div class="a sh" style="left:560px;top:318px;width:250px;text-align:center"><div class=sc style="font-size:25px;color:#cfe4ff">Frost turned aside: 1</div><div class=it style="font-size:20px">+2 Weaken</div></div>
<div class="a sh" style="left:1150px;top:236px;width:270px;text-align:center"><div class=sc style="font-size:34px;color:#ffb35a">Combust</div><div class=sc style="font-size:23px;color:#ffe2a8">15 + 6 from its Tooth</div></div>'''
b+=f'<div style="position:absolute;left:1118px;top:246px;width:40px;height:56px">{tooth(3,14,26,54,"l")}</div>'
page('m5',b)
