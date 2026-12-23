// What each surface is made of, worked out from metres on it (u along, v up; W the point in the yard).
struct Surf{V3 a;F gu,gv,ink,gloss;V3 e;bool lit;};
static const V3 INK=V3(.075f,.062f,.055f);
static inline F bump1(F d,F w){return cl(d/w);}
// height field helper: a material gives h(u,v); its slope is measured by finite steps so every feature catches the light
template<class H>static inline void slope(H h,F u,F v,F e,F&gu,F&gv){F a=h(u,v);gu=(h(u+e,v)-a)/e;gv=(h(u,v+e)-a)/e;}
// ---- one stone's face: tone, hue, weather; id gives its own character
struct StoneK{V3 c;F h,wl,wh,tv,gap,round,rough;int hues;};
static const StoneK SK[7]={
 {hex(0xb3a88e),.36f,.62f,1.15f,.22f,.010f,.030f,.6f,0},   // ashlar: pale dressed limestone
 {hex(0xae8d5c),.32f,.42f,1.00f,.30f,.012f,.034f,.9f,1},   // honey sandstone
 {hex(0x8a5145),.34f,.45f,.95f,.28f,.012f,.030f,.8f,2},    // dark red sandstone
 {hex(0x9d978a),.0f,.0f,.0f,.4f,.0f,.0f,.7f,0},            // flint
 {hex(0x8d8574),.0f,.0f,.0f,.4f,.0f,.0f,1.f,3},            // rubble
 {hex(0x6f747c),.50f,.70f,1.40f,.34f,.014f,.045f,1.f,4},   // granite
 {hex(0x868680),.42f,.38f,.95f,.40f,.014f,.036f,.9f,3}};   // old grey
static V3 stoneTone(const StoneK&k,uint32_t id){F t=h01(id),q=h01(hu(id+3)),r=h01(hu(id+5));V3 c=k.c*(1+(t-.5f)*2*k.tv);
  if(q>.93f)c=c*1.22f;else if(q<.08f)c=c*.68f;
  if(k.hues==1){if(r<.25f)c=mix(c,hex(0x9a6a40),.35f);else if(r>.8f)c=mix(c,hex(0x8a8474),.4f);}
  else if(k.hues==2){if(r<.07f)c=hex(0xa89c84)*(.8f+.3f*t);else if(r>.75f)c=mix(c,hex(0x6a4a4a),.4f);}
  else if(k.hues==3){if(r<.28f)c=mix(c,hex(0x8a6c48),.42f);else if(r<.46f)c=mix(c,hex(0x5c6a80),.4f);else if(r<.56f)c=mix(c,hex(0x9a8a58),.35f);else if(r<.63f)c=mix(c,hex(0x5c6a50),.35f);}
  else if(k.hues==4){if(r<.25f)c=mix(c,hex(0x7a6c60),.4f);else if(r<.5f)c=mix(c,hex(0x55647c),.4f);else if(r<.6f)c=mix(c,hex(0x8c8878),.4f);}
  else{if(r<.18f)c=mix(c,hex(0x9a8a68),.4f);else if(r>.86f)c=mix(c,hex(0x7c8088),.4f);}
  return c;}
// the face of a dressed or natural stone: grain, pits, bedding, tooling; adds to height, returns shade factor
static F faceH(F u,F v,uint32_t id,int kind,F rough){F s=(id&1023)*.37f;F h=(fbm(u*7+s,v*7,id&255,3)-.5f)*.016f*rough+(n2(u*38+s,v*38,id&127)-.5f)*.0035f*rough;
  F p=n2(u*24+s,v*24,(id>>3)&255);if(p>.8f)h-=(p-.8f)*.05f*rough;
  if(kind==SAND||kind==RED){h+=sinf(v*70+n2(u*2.2f+s,v*3,id&63)*7)*.0014f;F er=fbm(u*3+s,v*5,(id>>5)&255,3);if(er>.62f&&(id&7)<3)h-=(er-.62f)*.16f;}
  if((id>>7)%5<2&&kind!=RUBBLE&&kind!=FLINT){F t=(u*.8f+v*.6f)*32+s;h+=(fabsf(t-floorf(t)-.5f)-.25f)*.0042f*ss(.35f,.6f,n2(u*3+s,v*3,id&63));}
  return h;}
struct Block{F d;uint32_t id;F lu,lv,w,h;};   // d: distance in to the stone's edge (<0 in the joint)
static Block coursed(F u,F v,const StoneK&k,uint32_t seed){   // courses of uneven height, stones of uneven length, edges knocked about
  F wob=(n2(u*1.3f,v*1.7f,seed+9)-.5f)*.03f+(n2(u*9,v*9,seed+4)-.5f)*.012f,wob2=(n2(u*8,v*8,seed+5)-.5f)*.014f;v+=wob;u+=wob2;
  auto rowb=[&](int r){return r*k.h+(h1(r,seed+1)-.5f)*k.h*.42f;};int r=(int)floorf(v/k.h);if(v<rowb(r))r--;else if(v>=rowb(r+1))r++;F v0=rowb(r),v1=rowb(r+1);
  F wa=(k.wl+k.wh)*.5f,off=h1(r,seed+2)*wa*3;auto colb=[&](int q){return q*wa+(h2(q,r,seed+3)-.5f)*(k.wh-k.wl)*.95f;};F uu=u+off;int q=(int)floorf(uu/wa);if(uu<colb(q))q--;else if(uu>=colb(q+1))q++;F u0=colb(q),u1=colb(q+1);
  Block b;b.id=h2i(q,r,seed+7);b.w=u1-u0;b.h=v1-v0;b.lu=uu-(u0+u1)*.5f;b.lv=v-(v0+v1)*.5f;F rd=k.round*(.6f+1.1f*h01(hu(b.id+11)));
  F qx=fabsf(b.lu)-(b.w*.5f-k.gap-rd),qy=fabsf(b.lv)-(b.h*.5f-k.gap-rd);F o=sqrtf(max(qx,0.f)*max(qx,0.f)+max(qy,0.f)*max(qy,0.f))+min(max(qx,qy),0.f)-rd;b.d=-o;
  F ch=n2(u*13,v*13,seed+21);if(ch>.63f)b.d-=(ch-.63f)*.085f;   // chips off the arrises
  if(h01(hu(b.id+17))<.10f){F cx=(h01(hu(b.id+18))<.5f?-1:1)*b.w*.5f,cy=(h01(hu(b.id+19))<.65f?1:-1)*b.h*.5f;F dd=fabsf(b.lu-cx)+fabsf(b.lv-cy)*1.3f-(.07f+.12f*h01(hu(b.id+20)))+(n2(u*20,v*20,seed+22)-.5f)*.03f;b.d=min(b.d,dd);}
  return b;}
static F blockH(const Block&b,F u,F v,int kind,F rough){   // proud, pillowed faces; every stone set at its own slight tilt
  F e=cl(b.d/.030f);F pro=(h01(hu(b.id+31))-.35f)*.020f,tu=(h01(hu(b.id+32))-.5f)*.05f,tv=(h01(hu(b.id+33))-.5f)*.06f;
  return -.034f*(1-e)*(1-e)+(b.d>0?pro+b.lu*tu+b.lv*tv+faceH(u,v,b.id,kind,rough):-.006f+.004f*n2(u*30,v*30,7));}
static void inkEdge(F d,F fp,F w,Surf&s,F k=1){F a=1-ss(w-fp*.7f,w+fp*.7f,d);s.ink=max(s.ink,a*k);}
static F weather(Surf&s,F u,F v,V3 W,V3 N,const Part&p,F inJoint){   // damp and moss from the foot, rain off the top, soot
  F top=p.p0,y=W.y;F m=fbm(W.x*1.1f+W.z*.7f,y*1.4f+W.z*.3f,401,4);
  F streak=n1(u*3.3f+p.seed,77)*n1(u*11+p.seed*3,78);F down=top>0?cl(1-(top-v)/(1.2f+3.8f*n1(u*2.1f+p.seed,79))):0;s.a=s.a*(1-.62f*cl(streak*2.6f-.35f)*down*down);
  if(top>0)s.a=s.a*(1-.22f*ss(.5f,0,top-v));
  F damp=ss(1.5f,.05f,y-(m-.5f)*1.6f);s.a=mix(s.a,s.a*V3(.55f,.58f,.50f),damp*.75f);
  F gr=ss(.34f,.02f,y-(n2(u*5,3.3f,55)-.5f)*.5f-(n2(u*19,1.3f,56)-.5f)*.16f);s.a=mix(s.a,hex(0x3b3022)*(.8f+.5f*n2(u*30,y*30,58)),gr*.85f);   // mud thrown up from the yard
  F mo=p.p1*ss(.50f,.64f,m+.22f*inJoint+.30f*ss(2.2f,0,y)-.10f);if(mo>.02f){F t=n2(u*26,v*26,91);s.a=mix(s.a,mix(hex(0x39452a),hex(0x67723c),t)*(.8f+.4f*m),mo*(inJoint>.3f?.9f:.55f)*ss(.25f,.5f,t+mo*.4f));}
  F so=ss(.55f,.8f,fbm(u*1.3f+p.seed,v*.9f,402,3));s.a=s.a*(1-.16f*so);return damp;}
static void crack(F u,F v,F fp,const Part&p,Surf&s,F dens){F c=1.9f;int i=(int)floorf(u/c+p.seed*.13f),j=(int)floorf(v/2.6f);F q=h2(i,j,(uint32_t)p.seed+61);if(q>dens)return;
  F lu=u/c+p.seed*.13f-i,lv=v/2.6f-j;F x0=.3f+.4f*h2(i,j,62);auto X=[&](F t){return x0+(n1(t*4+i*7,63)-.5f)*.20f+(n1(t*15+i*7,64)-.5f)*.07f;};F x=X(lv),sl=(X(lv+.01f)-x)/.01f*c/2.6f;F d=fabsf(lu-x)*c/sqrtf(1+sl*sl);F w=.0065f*sinf(cl(lv)*3.1416f)*(.5f+n1(lv*9+i,65));if(d<w+fp)s.ink=max(s.ink,(1-ss(w-fp*.6f,w+fp*.6f,d))*.9f);}
static void stoneWall(int kind,F u,F v,V3 W,V3 N,const Part&p,F fp,Surf&s){const StoneK&k=SK[kind];uint32_t sd=(uint32_t)p.seed;F e=max(.004f,fp*.7f);
  if(kind==RUBBLE||kind==FLINT){
    F sx,sy;bool lac=false;Block lb;if(kind==FLINT){sx=.13f;sy=.105f;F m=v-floorf(v/1.04f)*1.04f;if(m>.74f){lac=true;}}else{sx=.40f;sy=.172f;}
    if(lac){StoneK q=SK[0];q.h=.148f;q.wl=.26f;q.wh=.62f;q.gap=.009f;q.round=.018f;q.tv=.18f;F vv=v-.74f-floorf(v/1.04f)*(1.04f-7*.148f)-.0f;auto H=[&](F a,F b){return blockH(coursed(a,b,q,sd+300),a,b,ASHLAR,.7f);};lb=coursed(u,vv,q,sd+300);slope(H,u,vv,e,s.gu,s.gv);s.a=lb.d>0?stoneTone(q,lb.id)*1.05f:hex(0x4a4438);inkEdge(lb.d,fp,.001f,s,.85f);weather(s,u,v,W,N,p,lb.d<.012f);return;}
    F big=n2(u*.45f,v*.5f,sd+40);if(kind==RUBBLE&&big>.57f){sx=.60f;sy=.27f;}
    auto cell=[&](F a,F b){F w1=(fbm(a*3.1f,b*3.1f,sd+41,3)-.5f)*.09f,w2=(fbm(a*3.1f+9,b*3.1f,sd+42,3)-.5f)*.07f;F q=kind==FLINT?.35f:1;Vor r=vor((a+w1*q)/sx,(b+w2*q)/sy,sd+(uint32_t)(sx*1000),kind==FLINT?.8f:.9f);return r;};
    auto dist=[&](const Vor&r){F gap=kind==FLINT?.105f:.075f+.05f*h01(hu(r.id+2));return (r.edge-gap)*min(sx,sy);};
    auto H=[&](F a,F b){Vor r=cell(a,b);F d=dist(r)-(n2(a*17,b*17,sd+43)>.7f?.008f:0);F en=cl(d/(kind==FLINT?.022f:.034f));F pr=(h01(hu(r.id+31))-.3f)*.03f;F ta=(h01(hu(r.id+32))-.5f)*.12f,tb=(h01(hu(r.id+33))-.5f)*.12f;
      return -(kind==FLINT?.030f:.042f)*(1-en)*(1-en)+(d>0?pr+((r.cx*sx-a)*ta+(r.cy*sy-b)*tb)+faceH(a,b,r.id,kind,kind==FLINT?.5f:1.2f):.005f*n2(a*26,b*26,8));};
    Vor r=cell(u,v);F d=dist(r)-(n2(u*17,v*17,sd+43)>.7f?.008f:0);slope(H,u,v,e,s.gu,s.gv);
    if(kind==FLINT){F t=h01(r.id);V3 c=t<.18f?hex(0xb8b2a4):t<.6f?hex(0x3e434c):hex(0x5a5c60);if(t>=.18f){F cr=n2(u*22,v*22,r.id&255);c=mix(c,hex(0xcfc8b8),ss(.012f,.0f,d)*.5f+(cr>.75f?.35f:0));}s.a=d>0?c*(.8f+.4f*h01(hu(r.id+4))):hex(0x938a78)*(.75f+.3f*n2(u*30,v*30,12));if(d>0&&t>=.18f)s.gloss=.5f;}
    else{s.a=d>0?stoneTone(k,r.id):hex(0x6a6152)*(.66f+.4f*fbm(u*6,v*6,sd+44,3));
      if(d<=0){Vor g=vor(u/.085f,v/.07f,sd+77);if(g.edge>.2f&&h01(g.id)<.45f){s.a=hex(0x8a806c)*(.6f+.6f*h01(hu(g.id)));inkEdge((g.edge-.2f)*.07f,fp,.0015f,s,.6f);}}}   // pinnings packed in the mortar
    inkEdge(fabsf(d+.001f),fp,kind==FLINT?.0016f:.0034f*(.5f+n2(u*5,v*5,33)),s,.88f);weather(s,u,v,W,N,p,d<.01f?1:0);
    if(kind==RUBBLE)crack(u,v,fp,p,s,.22f);return;}
  StoneK kk=k;Block b=coursed(u,v,kk,sd);bool rep=false;   // a stretch rebuilt later in another stone
  {F q=fbm(u*.28f+p.seed,v*.3f,sd+90,2);if(q>.66f)rep=true;}
  auto H=[&](F a,F c){return blockH(coursed(a,c,kk,sd),a,c,kind,k.rough);};slope(H,u,v,e,s.gu,s.gv);
  V3 c=stoneTone(k,b.id);if(rep)c=mix(c,(b.id&3)?hex(0x7c7a76):hex(0x9a7c58),.45f);
  if((kind==GRANITE||kind==GREY)&&h01(hu(b.id+40))<.006f&&W.y>1.2f){Vor g=vor(u/.10f,v/.08f,sd+77);s.a=hex(0x4a4234)*(.45f+.6f*h01(g.id));inkEdge(g.edge*.08f,fp,.004f,s,.8f);if(b.lv>b.h*.18f)s.a=s.a*.45f;inkEdge(fabsf(b.d),fp,.006f,s);return;}   // a face fallen away, the packing behind it
  c=c*(.86f+.28f*fbm(b.lu*5+(b.id&63),b.lv*5,b.id&255,3));
  s.a=b.d>0?c:hex(0x5c5546)*(.55f+.3f*n2(u*20,v*20,sd+3));
  F iw=.0026f*(.35f+1.5f*n2(u*3.1f,v*3.1f,sd+31));inkEdge(fabsf(b.d-.001f),fp,iw,s,.9f*(ss(.16f,.4f,n2(u*2.3f+5,v*2.3f,sd+34))));
  if(b.lv<0&&b.d>0&&b.d<.02f)s.ink=max(s.ink,.35f*(1-b.d/.02f));   // the foot of each stone in the shadow of its own overhang
  weather(s,u,v,W,N,p,b.d<.012f?1:0);if(kind==SAND){F ru=n1(u*1.7f+p.seed,95);s.a=mix(s.a,hex(0x7a4420),.35f*ss(.7f,.9f,ru)*n2(u*9,v*.8f,96));}crack(u,v,fp,p,s,kind==ASHLAR?.05f:.11f);}
// ---- oak: grain along u, rings at the ends, shakes, knots, pegs
static F grainH(F u,F v,uint32_t sd,F&dark){F kn=0;int i=(int)floorf(u/.9f);F kx=(i+.2f+.6f*h1(i,sd+5))*.9f,ky=(h1(i,sd+6)-.5f)*.16f;F dx=(u-kx)/.10f,dy=(v-ky)/.05f;F q=expf(-(dx*dx+dy*dy)*.7f);if(h1(i,sd+7)<.6f)kn=q;
  F w=v+kn*.035f*(v>ky?1:-1)+(n2(u*1.6f,v*4,sd)-.5f)*.03f;F g=n2(u*1.3f,w*62,sd+1)*.55f+n2(u*3.1f,w*150,sd+2)*.45f;F sh=n2(u*.9f+3,w*24,sd+3);dark=ss(.74f,.80f,sh)*ss(.3f,.5f,n2(u*1.1f,v*3,sd+4));if(kn>.55f)dark=max(dark,ss(.55f,.8f,kn));return g*.0055f-dark*.012f;}
static void wood(F u,F v,const Part&p,F fp,Surf&s,V3 base,F tv){uint32_t sd=(uint32_t)p.seed;F e=max(.0025f,fp*.7f),dk,d2;auto H=[&](F a,F b){return grainH(a,b,sd,d2);};slope(H,u,v,e,s.gu,s.gv);grainH(u,v,sd,dk);
  F g=n2(u*1.3f,v*62,sd+1);s.a=base*(1-tv*.5f+tv*h1((int)p.seed,81))*(.70f+.55f*g)*(.85f+.3f*fbm(u*1.1f,v*3,sd+11,2));s.a=mix(s.a,s.a*V3(.82f,.88f,.92f)*1.12f,ss(.45f,.7f,fbm(u*.8f,v*1.7f,sd+12,2))*.6f);   // silvered where the rain gets at it
  s.ink=max(s.ink,dk*.85f);}
static void planks(F u,F v,const Part&p,F fp,Surf&s,V3 base){   // boards running up v, each its own; p0 board width, p2 >0: nail rows every p2
  F w=p.p0>0?p.p0:.16f;uint32_t sd=(uint32_t)p.seed;F uu=u+(n1(v*1.1f+p.seed,21)-.5f)*.012f;int k=(int)floorf(uu/w+(0));F lu=uu-(k+.5f)*w,d=w*.5f-fabsf(lu)-.004f*(.4f+h1(k,sd+8));F dk,d2;F e=max(.0025f,fp*.7f);uint32_t s2=sd+k*37;F yo=h1(k,sd+9)*9;
  auto H=[&](F a,F b){return grainH(b+yo,a-(k+.5f)*w,s2,d2)-.012f*(1-cl((w*.5f-fabsf(a-(k+.5f)*w))/.012f));};slope(H,uu,v,e,s.gu,s.gv);grainH(v+yo,lu,s2,dk);F g=n2(v*1.3f+yo,lu*62,s2+1);
  s.a=base*(.72f+.55f*h1(k,sd+10))*(.72f+.5f*g);if(h1(k,sd+12)<.14f)s.a=mix(s.a,hex(0x8a7454),.35f);s.ink=max(s.ink,dk*.8f);inkEdge(d,fp,.0035f,s);
  if(p.p2>0){F r=v/p.p2;F dv=(r-floorf(r)-.5f)*p.p2;F du=fabsf(lu)-w*.28f;F q=sqrtf(du*du+dv*dv);if(q<.012f+fp){s.a=mix(s.a,hex(0x2c2c30),1-ss(.010f,.013f,q));if(q>.006f)s.ink=max(s.ink,.6f*(1-ss(.012f,.014f+fp,q)));}F rs=dv<0?expf(dv*9)*(1-ss(.0f,.018f,fabsf(du))):0;s.a=mix(s.a,hex(0x4a2614),rs*.5f);}}
// ---- plaster on wattle and daub: limewash over old ochre, trowel swells, crazing, places where it has come away
static void plaster(F u,F v,V3 W,V3 N,const Part&p,F fp,Surf&s,bool white){uint32_t sd=(uint32_t)p.seed;F e=max(.005f,fp*.8f);
  auto fall=[&](F a,F b){F q=fbm(a*.62f+p.seed,b*.7f,sd+50,2)+(n2(a*7,b*7,sd+51)-.5f)*.10f+(n2(a*24,b*24,sd+52)-.5f)*.03f;return q-(.735f-p.p2*.06f)+ss(1.f,.1f,b)*.03f;};   // >0: fallen
  F f=fall(u,v);auto wash=[&](F a,F b){return fbm(a*1.3f+4,b*1.7f+p.seed,sd+53,3)+(n2(a*13,b*13,sd+54)-.5f)*.13f-.60f;};F wq=wash(u,v);
  auto H=[&](F a,F b){F q=fall(a,b);F h=(fbm(a*1.7f,b*1.9f,sd+55,2)-.5f)*.036f+(n2(a*28,b*28,sd+56)-.5f)*.0022f+(wash(a,b)>0?-.004f:0);
    if(q>0){F dep=ss(0,.02f,q);h-=.022f*dep;F in=ss(.018f,.03f,q);if(in>0){F x=a/.13f;int m=(int)floorf(x);F y=b/.045f+((m&1)?.5f:0)*0;int r=(int)floorf(y);F over=((r+m)&1)?1:-1;F fx=x-m,fy=y-r-.5f;h+=in*(.012f*sqrtf(max(0.f,1-4*fy*fy))+over*.010f*sinf(fx*3.1416f)-.02f);}}return h;};
  slope(H,u,v,e,s.gu,s.gv);V3 c=white?hex(0xb8b09c):hex(0xa49a82);c=c*(.80f+.36f*fbm(u*.7f+p.seed,v*.9f,sd+57,4));if(wq>0)c=mix(c,hex(0x957b50),.55f);inkEdge(fabsf(wq)*.35f,fp,.0018f,s,.35f*(n2(u*4,v*4,sd+58)>.5f));
  F ru=n1(u*2.7f+p.seed,97)*n1(u*9+p.seed,98);if(p.p0>0)c=c*(1-.45f*cl(ru*2.4f-.5f)*cl(1.1f-(p.p0-v)/2.6f));
  F dmp=ss(1.3f,0,W.y-(fbm(u*1.2f,2.2f,sd+59,3)-.5f)*1.5f);c=mix(c,c*V3(.52f,.50f,.42f),dmp*.8f);F gm=ss(.3f,0,W.y-(n2(u*6,1,sd+60)-.5f)*.4f);c=mix(c,hex(0x3b3022),gm*.8f);
  if(f>0){F in=ss(.018f,.03f,f);V3 daub=hex(0x6a5236)*(.7f+.5f*n2(u*20,v*20,sd+61));F y=v/.045f;F fy=y-floorf(y)-.5f;V3 rod=mix(hex(0x5a4024),hex(0x9a7a4c),n2(u*3,floorf(y)*7.7f,sd+62))*(.75f+.4f*n2(u*60,v*14,sd+63));c=mix(daub,rod,in);s.ink=max(s.ink,in*ss(.34f,.48f,fabsf(fy))*.8f);if(v>0&&fall(u,v+.03f)<0)c=c*.55f;}
  inkEdge(fabsf(f)*.42f,fp,.0045f,s,f>-.02f?1.f:0.f);s.a=c;
  // crazing and long cracks
  Vor cr=vor(u*1.1f+(n2(u*4,v*4,sd+64)-.5f)*.5f,v*1.0f+(n2(u*4+7,v*4,sd+65)-.5f)*.5f,sd+66);F on=ss(.55f,.7f,fbm(u*.8f+9,v*.8f,sd+67,2));if(on>0&&f<0)inkEdge(cr.edge*.9f,fp,.0022f*on,s,.8f*on);}
// ---- roof slates and tiles, one at a time (each is its own solid; this is only its face)
static void slate(F u,F v,V3 W,const Part&p,F fp,Surf&s,bool tile){uint32_t sd=(uint32_t)p.seed;F e=max(.004f,fp*.7f);auto H=[&](F a,F b){return (fbm(a*5,b*9,sd,3)-.5f)*(tile?.018f:.012f)+(n2(a*21,b*5,sd+1)-.5f)*.003f+(fbm(a*3,b*3,sd+2,2)>.62f?.004f:0);};slope(H,u,v,e,s.gu,s.gv);
  F t=h1((int)p.seed,3),q=h1((int)p.seed,4);V3 c=tile?hex(0x7a4633):hex(0x555b66);c=c*(.66f+.62f*t);if(tile){if(q<.18f)c=mix(c,hex(0x8e6a44),.6f);else if(q>.84f)c=mix(c,hex(0x4a3430),.65f);}else{if(q<.16f)c=mix(c,hex(0x66605e),.6f);else if(q>.8f)c=mix(c,hex(0x4a5a5e),.6f);else if(q>.76f)c=c*1.35f;}
  c=c*(.85f+.3f*fbm(u*8,v*8,sd+5,3));F li=vor(W.x*7+W.y*2,W.z*7+W.y*3,55).f1;if(li<.22f&&h1((int)p.seed,6)<.45f)c=mix(c,tile?hex(0x9a9a72):hex(0x8f9a88),.55f);   // lichen
  F m=fbm3(W*V3(.55f,.55f,.55f),71,3)+p.p1-.5f+(n2(u*16,v*16,sd+7)-.5f)*.16f;if(m>.42f){F k=ss(.42f,.52f,m);c=mix(c,mix(hex(0x3a4628),hex(0x6d7a3c),n2(u*30,v*30,sd+8)),k*.85f);}
  s.a=c;s.gloss=tile?0:.25f;}
static void iron(F u,F v,V3 W,const Part&p,Surf&s){uint32_t sd=(uint32_t)p.seed;F r=fbm(u*9+p.seed,v*9,sd,3);s.a=mix(hex(0x3c3f48),hex(0x5a3420),ss(.52f,.7f,r)*.75f)*(.8f+.4f*n2(u*40,v*40,sd+1));s.gu=(n2(u*18,v*18,sd+2)-.5f)*.35f;s.gv=(n2(u*18+4,v*18,sd+3)-.5f)*.35f;s.gloss=.6f;}
// ---- the ground: turf, trodden mud, cobbles, ruts and puddles, laid out by the yard's own ways
static const int GN=1200;static const F GS=.06f;static vector<F>gWay,gGreen,gPond;static vector<uint8_t>gKind;   // distance to the ways' edge, into the green, into the pond
static F segd(F x,F z,F ax,F az,F bx,F bz){F dx=bx-ax,dz=bz-az,t=cl(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz+1e-9f));return hypotf(x-ax-dx*t,z-az-dz*t);}
static F polyD(const vector<F>&q,F x,F z){bool in=false;F d=1e9;int n=q.size()/2;for(int i=0,j=n-1;i<n;j=i++){F ax=q[2*i],az=q[2*i+1],bx=q[2*j],bz=q[2*j+1];if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)in=!in;d=min(d,segd(x,z,ax,az,bx,bz));}return in?d:-d;}
static void prepGround(){gWay.assign(GN*GN,9);gGreen.assign(GN*GN,-9);gPond.assign(GN*GN,-9);gKind.assign(GN*GN,0);
  for(int j=0;j<GN;j++)for(int i=0;i<GN;i++){F x=(i-GN/2)*GS,z=(j-GN/2)*GS;F b=9;int k=0;for(auto&w:WAYS){int n=w.p.size()/2;F m=1e9;for(int q=0;q+1<n;q++){m=min(m,segd(x,z,w.p[2*q],w.p[2*q+1],w.p[2*q+2],w.p[2*q+3]));}m-=w.w;if(m<b){b=m;k=w.kind;}}
    gWay[j*GN+i]=b;gKind[j*GN+i]=k;if(POLY.size()>0)gGreen[j*GN+i]=polyD(POLY[0],x,z);if(POLY.size()>1)gPond[j*GN+i]=polyD(POLY[1],x,z);}}
static F gsamp(const vector<F>&g,F x,F z){F i=x/GS+GN/2,j=z/GS+GN/2;i=cl(i,0,GN-1.01f);j=cl(j,0,GN-1.01f);int a=(int)i,b=(int)j;F f=i-a,h=j-b;return mixf(mixf(g[b*GN+a],g[b*GN+a+1],f),mixf(g[(b+1)*GN+a],g[(b+1)*GN+a+1],f),h);}
static F puddle(F x,F z){F q=fbm(x*.42f+31,z*.42f+7,141,3);return q;}
struct Gnd{F turf,mud,cob,pud;};
static Gnd ground(F x,F z){Gnd g;F w=gsamp(gWay,x,z)+(fbm(x*1.4f,z*1.4f,131,3)-.5f)*1.1f,gr=gsamp(gGreen,x,z)+(fbm(x*1.1f,z*1.1f,132,3)-.5f)*1.5f;F r=hypotf(x,z);
  g.mud=ss(.35f,-.25f,w);F corner=ss(.58f,.68f,fbm(x*.35f,z*.35f,133,3)+ss(17,26,r)*.16f);g.turf=max(ss(-.15f,.35f,gr),corner)*(1-g.mud);F bare=ss(.60f,.70f,fbm(x*.7f+5,z*.7f,134,3));{F br=sinf(x*1.9f+1)*sinf(z*1.6f+x*.7f)+.5f*sinf(x*4.3f+z*3.7f);bare=max(bare,ss(-.45f,-.80f,br+(n2(x*6,z*6,136)-.5f)*.3f));}g.turf*=1-bare*.85f;g.mud=max(g.mud,bare*.6f*(gr>0?1.f:0.f));
  g.cob=(1-g.turf)*(1-g.mud*.75f)*ss(.40f,.50f,fbm(x*.5f+17,z*.5f,135,3)+.10f)*ss(26,20,r)*ss(.6f,-.1f,gr);g.pud=0;F p=puddle(x,z);if(g.turf<.5f)g.pud=ss(.655f,.665f,p+g.mud*.035f);return g;}
static V3 groundC(V3 W,V3 V,F fp,Surf&s,F dist){F x=W.x,z=W.z;Gnd g=ground(x,z);F e=max(.006f,fp*.6f);
  auto H=[&](F a,F b){F h=(fbm(a*2.3f,b*2.3f,151,4)-.5f)*.10f*(1-g.pud)+(n2(a*17,b*17,152)-.5f)*.012f*(1-g.pud);if(g.cob>.25f){Vor c=vor(a/.21f,b/.19f,153,.8f);F d=(c.edge-.07f)*.2f;h=h*.4f+(d>0?.03f*sqrtf(cl(d/.06f))+(h01(c.id)-.5f)*.02f:0)*cl((g.cob-.25f)*4);}return h;};
  slope(H,x,z,e,s.gu,s.gv);V3 mud=mix(hex(0x4b3c2a),hex(0x32281d),fbm(x*1.7f,z*1.7f,154,3))*(.85f+.35f*fbm(x*9,z*9,155,2));V3 c=mud;
  {Vor k=vor(x/.16f,z/.15f,156);F rr=.12f+.24f*h01(hu(k.id));if(h01(k.id)<.20f+.2f*g.mud&&k.f1<rr){c=mix(hex(0x6a6254),hex(0x504e4e),h01(hu(k.id+3)))*(.65f+.45f*h01(hu(k.id+4)));s.gu+=(x/.16f-k.cx)*-1.7f;s.gv+=(z/.15f-k.cy)*-1.7f;inkEdge((rr-k.f1)*.15f,fp,.004f,s,.75f);}}   // stones worked up through it
  if(g.cob>.25f){Vor k=vor(x/.21f,z/.19f,153,.8f);F d=(k.edge-.07f)*.2f;if(d>0){V3 q=stoneTone(SK[6],k.id)*.86f;c=mix(c,mix(q,mud,ss(.03f,0,d)*.5f+.15f),cl((g.cob-.25f)*4));}inkEdge(fabsf(d),fp,.004f,s,.8f*cl((g.cob-.25f)*4));}
  if(g.turf>.02f){F t=fbm(x*2.7f,z*2.7f,157,3);V3 q=mix(hex(0x263019),hex(0x47552c),t)*(.8f+.4f*n2(x*19,z*19,158));q=mix(q,hex(0x5c5632),ss(.6f,.75f,fbm(x*.9f+8,z*.9f,159,2))*.45f);F k=ss(.3f,.62f,g.turf+(n2(x*7,z*7,160)-.5f)*.5f);c=mix(c,q,k);F st=n2(x*46+z*6,z*13,161);s.ink=max(s.ink,k*ss(.7f,.8f,st)*.38f);}
  F r=hypotf(x,z);if(r>36){F t=ss(36,60,r);c=mix(c,mix(hex(0x262d26),hex(0x343c30),fbm(x*.05f,z*.05f,162,3)),t);}
  s.a=c;if(g.pud>.01f&&g.pud<.99f)s.ink=max(s.ink,.4f);s.gloss=g.pud>.5f?1.f:.12f*g.mud;if(g.pud>.5f){s.gu=(n2(x*5,z*5,163)-.5f)*.02f;s.gv=(n2(x*5+3,z*5,164)-.5f)*.02f;s.a=hex(0x16191f);}return c;}
static F flagH(F a,F b,uint32_t sd){   // worn by feet: long soft hollows, a fine drag, a few sharp little pits, the old tooling left near the edges only
  F x=a*.83f+b*.56f,y=b*.83f-a*.56f;F h=(fbm(x*1.6f,y*1.6f,sd+1,2)-.5f)*.030f+(fbm(x*9,y*13,sd+2,3)-.5f)*.0055f+(n2(x*61,y*88,sd+3)-.5f)*.0011f;
  Vor k=vor(x/.062f,y/.062f,sd+4);F r=.05f+.17f*h01(hu(k.id+1));if(h01(k.id)<.20f&&k.f1<r)h-=.0035f*(1-k.f1/r)*(.5f+h01(hu(k.id+2)));return h;}
static void flag(F u,F v,V3 W,const Part&p,F fp,Surf&s){uint32_t sd=(uint32_t)p.seed;F e=max(.0035f,fp*.8f);auto H=[&](F a,F b){return flagH(a,b,sd);};slope(H,u,v,e,s.gu,s.gv);
  F q=h1((int)p.seed,5),t=h1((int)p.seed,6);V3 c=q<.3f?hex(0x857458):q<.52f?hex(0x6e7174):q<.66f?hex(0x8f8462):hex(0x7e7a70);c=c*(.62f+.5f*t)*(.8f+.4f*fbm(u*3,v*3,sd+2,3));
  F m=fbm(W.x*1.5f,W.z*1.5f,171,3);c=mix(c,hex(0x40341f)*(.8f+.4f*n2(u*20,v*20,sd+3)),ss(.5f,.68f,m)*.7f);{F x=u*.83f+v*.56f,y=v*.83f-u*.56f;F g=n2(x*48,y*48,sd+6);g=.5f*g+.5f*n2(y*71+x*20,x*71-y*20,sd+8);c=c*(.84f+.32f*g);F sc=n2(x*7,y*160,sd+7);c=c*(1+.14f*ss(.74f,.86f,sc));}F mo=ss(.6f,.72f,fbm(W.x*2.2f+4,W.z*2.2f,172,3));c=mix(c,hex(0x4a5630),mo*.55f);s.a=c;
  if(h1((int)p.seed,8)<.24f){F x=(n1(v*4+p.seed,174)-.5f)*.35f+(n1(v*14+p.seed,175)-.5f)*.07f+(h1((int)p.seed,9)-.5f)*.3f;inkEdge(fabsf(u-x),fp,.005f,s,.9f);}s.gloss=.07f;}
static void cloth(F u,F v,const Part&p,F fp,Surf&s){uint32_t sd=(uint32_t)p.seed;V3 c(p.r,p.g,p.b);F w=n2(u*160,v*26,sd)*.5f+n2(u*26,v*160,sd+1)*.5f;F sg=ss(.58f,.75f,fbm(u*1.7f,v*1.7f,sd+2,3));s.a=c*(.78f+.36f*w)*(1-.35f*sg);s.gu=(n2(u*60,v*60,sd+3)-.5f)*.12f;s.gv=(n2(u*60+3,v*60,sd+4)-.5f)*.12f;(void)fp;}
static void sample(const Tex&t,F u,F v,V3&c,F&al){F x=cl(u)*(t.w-1),y=(1-cl(v))*(t.h-1);int i=(int)x,j=(int)y;F f=x-i,g=y-j;int i1=min(i+1,t.w-1),j1=min(j+1,t.h-1);auto q=[&](int a,int b,int k){return t.d[((size_t)b*t.w+a)*4+k]/255.f;};F o[4];for(int k=0;k<4;k++)o[k]=mixf(mixf(q(i,j,k),q(i1,j,k),f),mixf(q(i,j1,k),q(i1,j1,k),f),g);c=V3(o[0],o[1],o[2]);al=o[3];}
static void material(const Part&p,F u,F v,V3 W,V3 N,V3 V,F fp,F dist,Surf&s){s.gu=s.gv=s.ink=s.gloss=0;s.e=V3(0,0,0);s.lit=true;V3 tc(p.r,p.g,p.b);uint32_t sd=(uint32_t)p.seed;
  switch(p.mat){
   case ASHLAR:case SAND:case RED:case FLINT:case RUBBLE:case GRANITE:case GREY:stoneWall(p.mat,u,v,W,N,p,fp,s);s.a=s.a*tc;break;
   case DRESSED:{F e=max(.004f,fp*.7f);auto H=[&](F a,F b){return faceH(a,b,sd*7+3,ASHLAR,1.1f);};slope(H,u,v,e,s.gu,s.gv);s.a=tc*(.76f+.42f*h1((int)p.seed,1))*(.8f+.4f*fbm(u*4+p.seed,v*4,sd,3));F a=fbm3(W*2.1f,181,3);s.a=mix(s.a,hex(0x3c3a30),ss(.55f,.75f,a)*.5f);if(W.y<1.4f){Part q=p;q.p0=0;q.p1=.8f;weather(s,u,W.y,W,N,q,0);}else if(p.p1>0){F m=ss(.55f,.68f,fbm3(W*1.3f,182,3)+max(0.f,N.y)*.12f);s.a=mix(s.a,hex(0x56612f),m*.7f*p.p1);}break;}
   case STATUE:{s.a=tc*(.72f+.5f*fbm3(W*3.1f,sd+190,3));F r=fbm3(W*V3(5,1.1f,5),sd+191,3);s.a=mix(s.a,hex(0x2e2c28),ss(.5f,.72f,r)*.62f);F m=fbm3(W*4.3f,sd+192,3);s.a=mix(s.a,hex(0x6d7650),ss(.62f,.74f,m)*.6f);F e=fbm3(W*26,sd+193,2);s.gu=(e-.5f)*.5f;s.gv=(fbm3(W*26+V3(5,5,5),sd+194,2)-.5f)*.5f;break;}
   case PLASTER:plaster(u,v,W,N,p,fp,s,false);break;case WHITE:plaster(u,v,W,N,p,fp,s,true);break;
   case TIMBER:wood(u,v,p,fp,s,tc,.35f);break;case PLANK:planks(u,v,p,fp,s,tc);break;
   case SLATE:slate(u,v,W,p,fp,s,false);s.a=s.a*tc;break;case TILE:slate(u,v,W,p,fp,s,true);s.a=s.a*tc;break;
   case IRON:iron(u,v,W,p,s);break;
   case LEAD:{s.a=hex(0x707a88)*(.7f+.4f*fbm(u*3+p.seed,v*6,sd,3));s.gu=(fbm(u*7,v*7,sd+1,2)-.5f)*.5f;s.gloss=.5f;break;}
   case GOLD:{F r=fbm3(W*7,201,3);s.a=mix(hex(0xc49a48),hex(0x6a5030),ss(.45f,.7f,r)*.8f);s.e=s.a*.16f;s.gloss=.9f;break;}
   case CLOTH:cloth(u,v,p,fp,s);break;
   case EMIT:s.lit=false;s.e=tc*(p.p0>0?p.p0:1);s.a=tc;break;
   case FLAME:{s.lit=false;F t=cl(v);F rim=1-fabsf(dot(N,V));V3 c=p.p0>0?mix(mix(V3(1.f,.90f,.58f),V3(1.f,.66f,.22f),ss(.05f,.45f,t)),V3(.88f,.32f,.08f),ss(.40f,.95f,t)):mix(mix(V3(.98f,.70f,.34f),V3(1.f,.95f,.74f),ss(.0f,.35f,t)),V3(1.f,.66f,.26f),ss(.55f,1.f,t));if(p.p0>0)c=mix(c,V3(.92f,.36f,.08f),ss(.35f,.75f,rim+t*.3f)*.9f);s.e=c;s.a=c;break;}
   case EMBER:{Vor c=vor(W.x*17,W.z*17+W.y*9,211);F h=h01(c.id);F glow=ss(.35f,.0f,c.edge)*(.4f+.6f*fbm3(W*3,212,2));s.a=hex(0x231a16);s.e=V3(1,.45f,.12f)*(glow*1.1f+(h<.3f?.55f:0));s.gu=(c.cx-W.x*17)*-1.f;s.gv=(c.cy-W.z*17-W.y*9)*-1.f;break;}
   case GROUND:groundC(W,V,fp,s,dist);break;case FLAG:flag(u,v,W,p,fp,s);break;
   case BLADE:{s.a=mix(tc*.62f,tc*1.35f,cl(v))*(.8f+.4f*h1((int)p.seed,1));break;}
   case LEAF:{F mr=ss(.10f,.0f,fabsf(u*2-1));s.a=tc*(.72f+.55f*h1((int)p.seed,1));s.a=mix(s.a,s.a*1.3f,mr*.5f);s.gu=(u-.5f)*.8f;break;}
   case BARK:{F tw=u+(n2(u*4,v*1.2f,sd)-.5f)*.10f;F e=max(.004f,fp*.7f);auto H=[&](F a,F b){F t=a+(n2(a*4,b*1.2f,sd)-.5f)*.10f;Vor c=vor(t*13,b*2.6f,sd+1);return .030f*sqrtf(cl(c.edge*2.6f))+(n2(a*40,b*12,sd+2)-.5f)*.006f;};slope(H,u,v,e,s.gu,s.gv);Vor c=vor(tw*13,v*2.6f,sd+1);s.a=mix(hex(0x5a4c3e),hex(0x74685a),h01(c.id))*(.8f+.4f*n2(u*30,v*8,sd+3));inkEdge(c.edge/13,fp,.0045f,s,.9f);F m=ss(.5f,.66f,fbm3(W*1.7f,221,3)+(N.z*.12f));s.a=mix(s.a,hex(0x55602f),m*.7f);break;}
   case WATER:{s.gu=(fbm(W.x*3,W.z*3,231,3)-.5f)*.05f;s.gv=(fbm(W.x*3+7,W.z*3,232,3)-.5f)*.05f;s.a=hex(0x10151d);s.gloss=1;break;}
   case WICKER:{F a=u/.045f,b=v/.024f;int i=(int)floorf(a),j=(int)floorf(b);F fa=a-i-.5f,fb=b-j-.5f;bool ov=(i+j)&1;F h=sqrtf(max(0.f,1-4*fb*fb));s.gv=-fb*1.8f;s.gu=(ov?-1:1)*fa*1.1f;s.a=tc*(.62f+.5f*h*(ov?1:.72f))*(.8f+.4f*h2(j,(int)p.seed,3));s.ink=max(s.ink,ss(.40f,.5f,fabsf(fb))*.85f);if(!ov)s.ink=max(s.ink,ss(.38f,.5f,fabsf(fa))*.5f);break;}
   case SACK:{F w=n2(u*170,v*34,sd)*.5f+n2(u*34,v*170,sd+1)*.5f;s.a=tc*(.74f+.42f*w)*(.82f+.36f*fbm3(W*4,sd+2,3));F d=ss(.6f,.72f,fbm(u*2.1f+p.seed,v*2.1f,sd+3,2));s.a=s.a*(1-.4f*d);s.gu=(w-.5f)*.4f+(fbm(u*5,v*9,sd+4,3)-.5f)*1.0f;s.gv=(fbm(u*9+3,v*5,sd+5,3)-.5f)*.8f;break;}
   case TEX:{F al;V3 c;sample(TX[(int)p.p0],u,v,c,al);s.a=c;if(p.p1>0){s.e=c*p.p1;}s.gloss=0;break;}
   case CLOCK:{F al;V3 c;sample(TX[(int)p.p0],u,v,c,al);s.a=c;s.gloss=.3f;break;}
   case WAX:{s.a=hex(0xd8ccab)*(.8f+.3f*n3(W*22,241));s.e=V3(.62f,.40f,.17f)*ss(.0f,.16f,v)*1.05f;break;}
   case MOSS:{F t=fbm3(W*17,251,3);s.a=mix(hex(0x323d22),hex(0x6d7a3a),t);s.gu=(n3(W*60,252)-.5f)*1.6f;s.gv=(n3(W*60+V3(9,0,0),253)-.5f)*1.6f;break;}
   case FUR:{F t=n2(u*90,v*11,sd)*.6f+n2(u*200,v*20,sd+1)*.4f;s.a=tc*(.66f+.6f*t)*(.8f+.4f*fbm3(W*5,sd+2,3));s.ink=max(s.ink,ss(.74f,.84f,t)*.4f);break;}
   case FEATHER:{Vor c=vor(u*30,v*19,sd,.5f);s.a=tc*(.95f+.75f*h01(c.id))*(1-.30f*ss(.14f,.0f,c.edge));s.ink=max(s.ink,ss(.06f,.02f,c.edge)*.35f);break;}
   case FOOD:{s.a=tc*(.75f+.5f*fbm3(W*21,sd,3));s.gu=(n3(W*40,sd+1)-.5f)*.6f;break;}
   case PAINT:{if(p.p0>0){F q=fbm(u*1.1f+p.seed,v*1.3f,sd,3);s.a=tc*(.80f+.36f*q);F sp=n1(u*3.1f+p.seed,97);s.a=s.a*(1-.18f*ss(.6f,.9f,sp));s.gu=(fbm(u*3,v*3,sd+2,2)-.5f)*.16f;s.gv=(fbm(u*3+4,v*3,sd+3,2)-.5f)*.16f;break;}s.a=tc*(.78f+.42f*fbm3(W*6,sd,4));F w=fbm3(W*13,sd+1,3);s.a=mix(s.a,s.a*.55f,ss(.6f,.72f,w)*.6f);s.gu=(n3(W*30,sd+2)-.5f)*.3f;break;}
   case FAR:{s.a=tc*(.8f+.4f*fbm3(W*.8f,sd,3));s.gu=(fbm3(W*2,sd+1,2)-.5f)*2.6f;s.gv=(fbm3(W*2+V3(4,4,4),sd+2,2)-.5f)*2.6f;break;}
   case YEW:{F t=fbm3(W*V3(9,4,9),261,3);s.a=mix(hex(0x18231b),hex(0x33442e),t)*(.8f+.5f*n3(W*31,262));s.gu=(n3(W*24,263)-.5f)*2.4f;s.gv=(n3(W*24+V3(7,1,2),264)-.5f)*2.4f;s.ink=max(s.ink,ss(.60f,.72f,n3(W*V3(34,20,34),265))*.6f);break;}
   case STRAW:{F t=n2(u*110,v*4,sd);s.a=mix(hex(0x6a5328),hex(0xb09450),t)*(.8f+.4f*fbm(u*3,v*3,sd+1,2));s.ink=max(s.ink,ss(.72f,.82f,n2(u*70,v*3,sd+2))*.6f);s.gu=(t-.5f)*1.2f;break;}
   case PARCH:{s.a=hex(0xcdbf98)*(.8f+.34f*fbm(u*4+p.seed,v*4,sd,3));if(p.p0>0){F r=v/p.p0;F l=r-floorf(r);F en=.8f-.25f*h1((int)floorf(r),sd);if(l>.35f&&l<.6f&&u>.12f&&u<en&&n2(u*90*p.p1,floorf(r)*5,sd+1)>.3f)s.ink=max(s.ink,.7f);}break;}
   case DARK:s.a=tc;break;
   default:s.a=tc;}
}
