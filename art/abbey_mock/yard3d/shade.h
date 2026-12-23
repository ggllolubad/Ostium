// Light, ink and the page.
static vector<vector<int>>LG;static const int LN=64;   // which lamps can reach each two-metre square of the yard
static void prepLamps(){LG.assign(LN*LN,{});for(int j=0;j<LN;j++)for(int i=0;i<LN;i++){F x0=(i-LN/2)*2.f,z0=(j-LN/2)*2.f;for(size_t k=0;k<L.size();k++){F dx=max(max(x0-L[k].p.x,L[k].p.x-x0-2),0.f),dz=max(max(z0-L[k].p.z,L[k].p.z-z0-2),0.f);if(dx*dx+dz*dz<L[k].reach*L[k].reach)LG[j*LN+i].push_back(k);}}}
static bool shadowed(V3 p,V3 d,F tm){Hit h;return trace(p,d,tm,h,1,true);}
struct GB{V3 P,N;F t;int part;int line;int house;};   // what a sample saw, for the pen
static V3 shadeHit(V3 o,V3 d,Hit h,F pxr,F X,F Y,GB*g,F ao,int depth);
static F hatchL(F X,F Y,F ang,F sp,F w,uint32_t s){F c=cosf(ang),n=sinf(ang);F q=(X*c+Y*n)/sp+(n2(X*.021f,Y*.021f,s)-.5f)*.9f;F f=fabsf(q-floorf(q)-.5f);F br=n2((X*-n+Y*c)*.045f+floorf(q)*3.7f,floorf(q)*1.3f,s+1);w*=.45f+.85f*br;return 1-ss(w-.09f,w+.09f,f);}
static V3 radiance(V3 o,V3 d,F pxr,F X,F Y,GB*g,F ao,int depth){
  V3 tint(1,1,1),add(0,0,0);F t0=0;int through=0;
  for(int k=0;k<8;k++){Hit h;V3 oo=o+d*t0;if(!trace(oo,d,400,h,0,false)){if(g&&g->t<0){g->t=1e4;g->part=-1;g->line=0;g->house=0;g->N=V3(0,0,0);g->P=o+d*1e4f;}V3 c=skyC(d,pxr,depth);return add+c*tint;}
    const TA&a=A[T[h.id].id];const Part&p=P[a.part];
    if(p.mat==GLASS||p.mat==ROSE){F U=a.uv[0]*(1-h.u-h.v)+a.uv[2]*h.u+a.uv[4]*h.v,W=a.uv[1]*(1-h.u-h.v)+a.uv[3]*h.u+a.uv[5]*h.v,tn;
      if(!leads(p,U,W,tn)){V3 gc(p.r,p.g,p.b);F gr=fbm(U*9+p.seed,W*9,(int)p.seed,3);F dirt=ss(.5f,.75f,gr);
        if(g&&g->t<0&&through==0){g->house=p.house;}
        if(p.mat==ROSE)dirt*=.35f;tint=tint*mix(V3(1,1,1),gc,.62f)*(tn*(1-.4f*dirt));add=add+gc*V3(1.f,.72f,.40f)*(p.p2*(.55f+.45f*tn)*(1-.35f*dirt));V3 N=norm(cross(T[h.id].e1,T[h.id].e2));if(dot(N,d)>0)N=N*-1;{V3 r=d-N*(2*dot(d,N));F s=powf(cl(dot(r,MOON)),40)*.35f;add=add+V3(.6f,.7f,.95f)*s;}
        t0+=h.t+.0015f;through++;continue;}
      }
    h.t+=t0;V3 c=shadeHit(o,d,h,pxr,X,Y,g,through?1.f:ao,depth);return add+c*tint;}
  return add;}
static void lineOf(GB*g,const Part&p){g->line=p.line;}
static V3 shadeHit(V3 o,V3 d,Hit h,F pxr,F X,F Y,GB*g,F ao,int depth){
  const Tri&t=T[h.id];const TA&a=A[t.id];const Part&p=P[a.part];V3 W=o+d*h.t;V3 Ng=norm(cross(t.e1,t.e2));V3 N=Ng;
  if(a.n>=0){N=norm(SN[a.n]*(1-h.u-h.v)+SN[a.n+1]*h.u+SN[a.n+2]*h.v);}
  if(dot(Ng,d)>0){Ng=Ng*-1;}if(dot(N,Ng)<0)N=N*-1;
  F u=a.uv[0]*(1-h.u-h.v)+a.uv[2]*h.u+a.uv[4]*h.v,v=a.uv[1]*(1-h.u-h.v)+a.uv[3]*h.u+a.uv[5]*h.v;
  // the surface's own axes, so a stone's slope tips the light the right way
  F du1=a.uv[2]-a.uv[0],dv1=a.uv[3]-a.uv[1],du2=a.uv[4]-a.uv[0],dv2=a.uv[5]-a.uv[1],de=du1*dv2-du2*dv1;V3 Tu(1,0,0),Tv(0,1,0);
  if(p.mat==GROUND||p.mat==WATER){Tu=V3(1,0,0);Tv=V3(0,0,1);}else if(fabsf(de)>1e-12f){Tu=(t.e1*dv2-t.e2*dv1)*(1/de);Tv=(t.e2*du1-t.e1*du2)*(1/de);Tu=norm(Tu-N*dot(Tu,N));Tv=norm(Tv-N*dot(Tv,N));}
  F fp=h.t*pxr;Surf s;material(p,u,v,W,N,d,fp,h.t,s);
  V3 Nb=norm(N-Tu*cl(s.gu,-2.2f,2.2f)-Tv*cl(s.gv,-2.2f,2.2f));if(dot(Nb,d)>-.02f)Nb=norm(Nb-d*(dot(Nb,d)+.02f));
  if(p.mat==BLADE)Nb=norm(N*.35f+V3(0,1,0));if(p.mat==LEAF){Nb=norm(N+V3(p.p0,p.p1,p.p2)*2.2f);}
  if(g&&g->t<0){g->t=h.t;g->P=W;g->N=N;g->part=a.part;g->line=p.line;if(!g->house)g->house=p.house%100;}
  if(!s.lit){return s.e;}
  bool in=p.house>=100;V3 q=W+Ng*(.002f+h.t*.0004f);
  if(s.gloss>=1&&depth==0){   // still water
    V3 r=d-Nb*(2*dot(d,Nb));if(r.y<.01f)r.y=.01f;r=norm(r);V3 c=radiance(q,r,pxr*2.5f,X,Y,nullptr,1,1);F fr=.32f+.68f*powf(1-cl(-dot(d,Nb)),4.f);V3 b=s.a*.35f;return mix(b,c*V3(.78f,.86f,1.f),fr);}
  V3 E;if(in)E=mix(V3(.060f,.040f,.028f),V3(.12f,.085f,.055f),cl(.5f+.5f*Nb.y));else{F sk=.5f+.5f*Nb.y;E=mix(V3(.178f,.170f,.176f),V3(.335f,.385f,.505f),sk);F nm=cl(dot(Nb,norm(V3(MOON.x,.2f,MOON.z))));E=E+V3(.035f,.045f,.07f)*nm;}
  if(p.mat==BLADE||p.mat==LEAF){ao=.60f+.40f*ao;E=E*1.22f;}E=E*mixf(.20f,1.f,ao);V3 spec(0,0,0);
  if(!in){F nl=dot(Nb,MOON),ng=dot(N,MOON);if(p.mat==LEAF||p.mat==BLADE)nl=nl*.7f+.3f;if(nl>0&&(ng>-.05f||p.mat==LEAF||p.mat==BLADE)&&!shadowed(q,MOON,120)){F w=ss(0,.75f,nl);E=E+V3(.635f,.72f,.93f)*(.80f*w);if(s.gloss>0){V3 r=d-Nb*(2*dot(d,Nb));spec=spec+V3(.7f,.8f,1.f)*powf(cl(dot(r,MOON)),26)*s.gloss*.8f;}}}
  {int gi=(int)floorf(W.x/2)+LN/2,gj=(int)floorf(W.z/2)+LN/2;if(gi>=0&&gj>=0&&gi<LN&&gj<LN)for(int i:LG[gj*LN+gi]){const Lamp&l=L[i];V3 v2=l.p-W;F dd=dot(v2,v2);if(dd>l.reach*l.reach)continue;F dl=sqrtf(dd);V3 ld=v2*(1/dl);F nl=dot(Nb,ld);if(p.mat==LEAF||p.mat==BLADE)nl=nl*.6f+.4f;if(p.mat==WAX)nl=nl*.5f+.5f;if(nl<=0.f)continue;F q1=1-dd/(l.reach*l.reach);F f=q1*q1*l.k/(1+dd*14/(l.reach*l.reach));F w=f*cl(nl*1.15f+.05f);if(w<.012f)continue;if(shadowed(q,ld,dl-l.pad))continue;E=E+l.c*w;if(s.gloss>0){V3 r=d-Nb*(2*dot(d,Nb));spec=spec+l.c*powf(cl(dot(r,ld)),22)*s.gloss*f*.7f;}}}
  for(size_t i=0;i<ST.size();i++){const Stain&k=ST[i];V3 e=W-k.p;F r=e.x*e.x/(k.r.x*k.r.x)+(e.y*e.y)/(k.r.y*k.r.y)+e.z*e.z/(k.r.z*k.r.z);if(k.mode==0&&r<1){F n=fbm3(W*3.3f,501+i,3);F m=ss(1,.15f,r+(n-.5f)*.9f)*k.k;s.a=mix(s.a,s.a*k.c,m);}}
  // tones laid in flat washes with a hard edge between, wandering a little as a brush does; the hue of the light is kept
  F lE=lum(E);F jit=(n2(X*.09f,Y*.09f,601)-.5f)*.07f+(n2(X*.31f,Y*.31f,602)-.5f)*.03f;F x=lE*(1+jit);static const F ST_[]={.09f,.19f,.33f,.52f,.80f,1.2f,1.8f};F po=.05f,pr=.045f;for(int i=0;i<7;i++){F nx=i<6?(ST_[i]+ST_[i+1])*.5f:2.2f;F m=ss(ST_[i]*.93f,ST_[i]*1.07f,x);po=mixf(po,nx,m);pr=nx;}(void)pr;
  F k=mixf(1,po/max(lE,.001f),.62f);E=E*k;lE*=k;
  V3 c=s.a*E*1.18f+spec*.5f+s.e;
  // the pen in the shade: single strokes in half dark, crossed where it is deep; they turn with the plane they lie on
  if(depth==0){F lm=lE*(in?1.2f:1.f);F dk=ss(.42f,.12f,lm);if(p.mat==BLADE||p.mat==LEAF)dk*=.25f;if(p.mat==WAX)dk*=.15f;if(dk>.03f){V3 rt=norm(V3(d.z,0,-d.x));F side=dot(N,rt);F an=N.y>.75f?1.42f:(side>.25f?-.72f:.78f);F w=.085f+.13f*dk;F hh=hatchL(X,Y,an,4.3f,w,611)*(.20f+.32f*dk);if(lm<.17f){F h2_=hatchL(X,Y,an+1.35f,4.6f,.10f,613)*.30f*ss(.17f,.08f,lm);hh=max(hh,h2_)+.25f*min(hh,h2_);}c=mix(c,c*V3(.36f,.35f,.42f),hh);}}
  c=mix(c,INK*mixf(.55f,1.f,cl(lE*1.6f)),s.ink*.92f);
  if(!in||h.t>6){F f=(in?.0f:1-expf(-max(0.f,h.t-13)/62));V3 fc=mix(hex(0x1f2740),hex(0x36425f),cl(dot(d,norm(V3(MOON.x,0,MOON.z)))*.5f+.4f));c=mix(c,fc,f);
    if(!in){F my=expf(-max(0.f,W.y)/.55f)*ss(5,22,h.t)*ss(.42f,.72f,fbm(W.x*.16f+9,W.z*.16f,621,3));c=mix(c,hex(0x46536f),my*.42f);}}
  return c;}
struct Job{int W,H,x0,x1,y0,y1,S;F fl,hz;};
// CAM="x,y,z,heading" (metres, degrees): a flat picture from anywhere in the yard in place of the round one; hz is then the eye's row
static F CAMA=1e9f;
static V3 pixDir(const Job&j,F x,F y){if(CAMA<1e8f){F u=(x-j.W*.5f)/j.fl,t=(j.hz-y)/j.fl,s=sinf(CAMA),c=cosf(CAMA);return norm(V3(s+u*c,t,c-u*s));}F a=x/j.fl;F t=(j.hz-y)/j.fl;return norm(V3(sinf(a),t,cosf(a)));}
static void tile(const Job&j,int tx,int ty,int tw,int th,vector<float>&out,vector<uint8_t>&hs){
  const int S=j.S,M=10;int w=(tw+2*M)*S,h=(th+2*M)*S;vector<GB>g(w*h);vector<V3>c(w*h);F q=j.fl/760.f;F pxr=1/(j.fl*S);
  // openness of each point to the sky and the room round it, one look per finished pixel, smoothed along its own surface
  int aw=tw+2*M,ah=th+2*M;vector<F>ao(aw*ah,1);{vector<F>a0(aw*ah,1);vector<V3>an(aw*ah);vector<F>at(aw*ah,-1);
    for(int y=0;y<ah;y++)for(int x=0;x<aw;x++){F X=tx-M+x+.5f,Y=ty-M+y+.5f;V3 d=pixDir(j,X,Y);Hit k;F t0=0;bool ok=trace(EYE,d,90,k,0,false);if(!ok)continue;const Part*pp=&P[A[T[k.id].id].part];if(pp->mat==GLASS||pp->mat==ROSE){at[y*aw+x]=-2;continue;}
      V3 N=norm(cross(T[k.id].e1,T[k.id].e2));const TA&ta=A[T[k.id].id];if(ta.n>=0){V3 q=norm(SN[ta.n]*(1-k.u-k.v)+SN[ta.n+1]*k.u+SN[ta.n+2]*k.v);if(dot(q,N)<0)q=q*-1;N=q;}if(dot(N,d)>0)N=N*-1;V3 W=EYE+d*k.t+N*(.004f+k.t*.0004f);V3 a=norm(fabsf(N.y)<.9f?cross(N,V3(0,1,0)):cross(N,V3(1,0,0))),b=cross(N,a);const int R=12;F s=0;uint32_t hh=h2i((int)X,(int)Y,701);
      for(int i=0;i<R;i++){F u1=(i+h01(hu(hh+i*2)))/R,ph=6.2831853f*(i*.618034f+h01(hh)),r=sqrtf(u1),z=sqrtf(max(0.f,1-u1));V3 dd=a*(r*cosf(ph))+b*(r*sinf(ph))+N*z;Hit o2;if(trace(W,dd,1.7f,o2,1,false))s+=ss(0,1.7f,o2.t)*.85f;else s+=1;}
      a0[y*aw+x]=s/R;an[y*aw+x]=N;at[y*aw+x]=k.t;(void)t0;}
    for(int y=0;y<ah;y++)for(int x=0;x<aw;x++){int i=y*aw+x;if(at[i]<0){ao[i]=1;continue;}F s=0,n=0;for(int b=-3;b<=3;b++)for(int a=-3;a<=3;a++){int X=x+a,Y=y+b;if(X<0||Y<0||X>=aw||Y>=ah)continue;int k=Y*aw+X;if(at[k]<0)continue;F ww=cl(dot(an[i],an[k])*4-3)*(fabsf(at[k]-at[i])<.06f*at[i]*.5f+.05f?1.f:0.f);s+=a0[k]*ww;n+=ww;}ao[i]=n>0?s/n:a0[i];}}
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){F X=tx-M+(x+.5f)/S,Y=ty-M+(y+.5f)/S;   // the hand wavers: no line is ruled
      F sx=X/q,sy=Y/q;F wx=(n2(sx*.045f,sy*.045f,711)-.5f)*1.5f+(n2(sx*.2f,sy*.2f,712)-.5f)*.55f,wy=(n2(sx*.045f+50,sy*.045f,713)-.5f)*1.5f+(n2(sx*.2f+50,sy*.2f,714)-.5f)*.55f;
      V3 d=pixDir(j,X+wx*q,Y+wy*q);GB&b=g[y*w+x];b.t=-1;b.house=0;int ax=min(aw-1,x/S),ay=min(ah-1,y/S);c[y*w+x]=radiance(EYE,d,pxr,sx,sy,&b,ao[ay*aw+ax],0);}
  // the outline: where one thing stands before another, heavier the nearer and the bigger the step; thinner where a plane turns
  vector<F>ink(w*h,0);auto put=[&](int x,int y,F r,F k){int R=(int)ceilf(r+1);for(int b=-R;b<=R;b++)for(int a=-R;a<=R;a++){int X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;F dd=sqrtf((F)(a*a+b*b));F v=k*(1-ss(r-.6f,r+.6f,dd));if(v>ink[Y*w+X])ink[Y*w+X]=v;}};
  auto px_=[&](int v){return (F)v/S/q;};static const F LW[5]={0,.42f,.75f,1.05f,1.55f};
  for(int y=1;y<h-1;y++)for(int x=1;x<w-1;x++){const GB&a=g[y*w+x];for(int k=0;k<2;k++){int o=k?w:1;const GB&b=g[y*w+x+o];if(a.part<0&&b.part<0)continue;const GB&n=(b.part<0||(a.part>=0&&a.t<=b.t))?a:b;const GB&f=&n==&a?b:a;if(n.line==0)continue;{int nm=P[n.part].mat;if((nm==BLADE&&(n.t>7.f||(f.part>=0&&P[f.part].mat==BLADE)))||(nm==LEAF&&n.t>9&&f.part>=0&&P[f.part].mat==LEAF))continue;}int px=&n==&a?x:x+(k?0:1),py=&n==&a?y:y+(k?1:0);
      F gap=f.part<0?99:fabsf(dot(f.P-n.P,n.N)),nd=f.part<0?0:dot(n.N,f.N);F lw=0,op=1;F dt=f.t-n.t;
      if(n.part!=f.part){if(gap>.10f&&dt>.15f)lw=LW[n.line]*(dt>1.2f?1.28f:1);else if(gap>.012f||nd<.94f)lw=LW[n.line]*.8f;else if(P[n.part].mat!=P[f.part].mat)lw=LW[min(n.line,2)]*.7f;else lw=0;if(lw==0&&n.line>=2&&gap>.004f)lw=.3f;}
      else if(gap>.05f&&dt>.05f+.01f*n.t)lw=LW[n.line]*.75f;else if(nd<.72f){lw=LW[n.line]*.55f;op=.8f;}
      if(P[n.part].mat==BLADE)lw*=.45f;if(lw<=0)continue;F pm=760/max(2.f,n.t);F sz=.62f+.011f*pm;sz=min(sz,1.9f);F X=(tx-M+(F)px/S)/q,Y=(ty-M+(F)py/S)/q;F pr=.60f+.8f*n2(X*.05f,Y*.05f,721);F r=lw*sz*pr*q*S*.55f;if(n.line==1&&n2(X*.08f,Y*.08f,722)<.22f)continue;if(r<.35f)continue;put(px,py,r,op);}}
  for(int y=0;y<th;y++)for(int x=0;x<tw;x++){V3 s(0,0,0);int hc[32]={0};for(int b=0;b<S;b++)for(int a=0;a<S;a++){int i=((y+M)*S+b)*w+(x+M)*S+a;V3 p=c[i];p=V3(max(0.f,p.x),max(0.f,p.y),max(0.f,p.z));
        // the shoulder: bright lamps roll off instead of burning out
        auto tm=[](F v){return v<.6f?v:.6f+.4f*(1-expf(-(v-.6f)/.4f));};p=V3(tm(p.x),tm(p.y),tm(p.z));F k=ink[i];F L=lum(p);p=mix(p,INK*(.5f+.9f*cl(L*2)),k*.94f);s=s+p;hc[g[i].house&31]++;}
      s=s*(1.f/(S*S));int o=((ty-j.y0+y)*(j.x1-j.x0)+(tx-j.x0+x))*3;out[o]=s.x;out[o+1]=s.y;out[o+2]=s.z;int bh=0;for(int k=1;k<32;k++)if(hc[k]>hc[bh])bh=k;hs[o/3]=bh;}}
static int run(Job j,int th,const char*fn){int w=j.x1-j.x0,h=j.y1-j.y0;vector<float>o((size_t)w*h*3);vector<uint8_t>hs((size_t)w*h);const int TS=192;int nx=(w+TS-1)/TS,ny=(h+TS-1)/TS;atomic<int>nxt(0);vector<thread>v;
  for(int k=0;k<th;k++)v.emplace_back([&]{int i;while((i=nxt++)<nx*ny){int a=i%nx,b=i/nx;tile(j,j.x0+a*TS,j.y0+b*TS,min(TS,w-a*TS),min(TS,h-b*TS),o,hs);if(i%50==0)fprintf(stderr,"%d/%d\n",i,nx*ny);}});for(auto&t:v)t.join();
  // the halo of every flame we can see, laid on the air
  F q=j.fl/760.f;for(auto&l:L){if(!(l.kind&1))continue;V3 d=l.p-EYE;F dl=len(d);d=d*(1/dl);Hit k;trace(EYE,d,dl-.02f,k,1,false);if(k.id>=0&&k.t<dl-.45f)continue;F az=atan2f(d.x,d.z);if(az<0)az+=6.2831853f;F cx=az*j.fl,cy=j.hz-j.fl*d.y/sqrtf(d.x*d.x+d.z*d.z);F R=((l.kind&2)?.30f:.75f)*j.fl/dl;
    for(int s=-1;s<=1;s++){F X0=cx+s*j.W;for(int y=max(j.y0,(int)(cy-R*3));y<min(j.y1,(int)(cy+R*3));y++)for(int x=max(j.x0,(int)(X0-R*3));x<min(j.x1,(int)(X0+R*3));x++){F r=hypotf(x-X0,y-cy)/R;if(r>3)continue;F n=.85f+.3f*n2(x/q*.12f,y/q*.12f,731);F g=(.30f*expf(-r*2.6f)+.10f*expf(-r*1.0f))*ss(3,2,r)*n*min(1.f,l.k*.55f);size_t i=((size_t)(y-j.y0)*w+(x-j.x0))*3;o[i]+=l.c.x*g*.8f;o[i+1]+=l.c.y*g*.8f;o[i+2]+=l.c.z*g*.8f;}}}
  FILE*f=fopen(fn,"wb");vector<uint8_t>b((size_t)w*h*4);for(int y=0;y<h;y++)for(int x=0;x<w;x++){size_t i=(size_t)y*w+x;F X=(x+j.x0)/q,Y=(y+j.y0)/q;F gr=1+(h2(x+j.x0,y+j.y0,741)-.5f)*.085f+(n2(X*.9f,Y*.9f,742)-.5f)*.07f;for(int k=0;k<3;k++)b[i*4+k]=(uint8_t)(cl(o[i*3+k]*gr)*255+.5f);b[i*4+3]=hs[i];}
  fwrite(b.data(),1,b.size(),f);fclose(f);return 0;}
