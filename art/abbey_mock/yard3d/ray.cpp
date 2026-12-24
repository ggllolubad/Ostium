// The abbey yard drawn from real solids (2026-12-22, the redraw): every house, slate, beam, saint and tuft of grass is
// built in metres by the python scripts beside this file, then each point of the panorama is looked up along its own line
// of sight, lit by ONE moon and by the lamps that really burn there (each throwing its own shadow), and set down as
// ink: cel tones, hatching in the shade, a pen outline that swells and thins. The materials (masonry by kind, slate, oak,
// plaster, mud, turf ...) are worked out here from metres on the surface, so nothing repeats and nothing is a texture tile.
//   g++ -O3 -march=native -ffast-math -pthread ray.cpp -o ray
//   ray <scene.bin> <out.raw> <W> <H> <fl> <hz> <x0> <x1> <y0> <y1> <ss> <threads>     (W x H: the whole panorama's size; the last eleven may be given again for more pictures of the same scene)
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cmath>
#include <cstring>
#include <vector>
#include <string>
#include <algorithm>
#include <thread>
#include <atomic>
#include <numeric>
using namespace std;
typedef float F;
struct V3{F x,y,z;V3(){}V3(F a,F b,F c):x(a),y(b),z(c){}F operator[](int i)const{return (&x)[i];}};
static inline V3 operator+(V3 a,V3 b){return V3(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V3 operator-(V3 a,V3 b){return V3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V3 operator*(V3 a,F s){return V3(a.x*s,a.y*s,a.z*s);}
static inline V3 operator*(V3 a,V3 b){return V3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V3 cross(V3 a,V3 b){return V3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline F len(V3 a){return sqrtf(dot(a,a));}
static inline V3 norm(V3 a){F l=len(a);return l>1e-12f?a*(1/l):V3(0,1,0);}
static inline F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}
static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static inline F mixf(F a,F b,F t){return a+(b-a)*t;}
static inline V3 mix(V3 a,V3 b,F t){return a+(b-a)*t;}
static inline V3 hex(uint32_t c){return V3(((c>>16)&255)/255.f,((c>>8)&255)/255.f,(c&255)/255.f);}
static inline F lum(V3 c){return .3f*c.x+.5f*c.y+.2f*c.z;}
// ---- noise
static inline uint32_t hu(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static inline uint32_t h2i(int x,int y,uint32_t s){return hu((uint32_t)x*73856093u^hu((uint32_t)y*19349663u+s*83492791u));}
static inline F h01(uint32_t h){return (h>>8)*(1.f/16777216.f);}
static inline F h2(int x,int y,uint32_t s){return h01(h2i(x,y,s));}
static inline F h1(int x,uint32_t s){return h01(hu((uint32_t)x*2654435761u+hu(s*7919u+13)));}
static F n2(F x,F y,uint32_t s){int i=(int)floorf(x),j=(int)floorf(y);F f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  return mixf(mixf(h2(i,j,s),h2(i+1,j,s),f),mixf(h2(i,j+1,s),h2(i+1,j+1,s),f),g);}
static F n1(F x,uint32_t s){int i=(int)floorf(x);F f=x-i;f=f*f*(3-2*f);return mixf(h1(i,s),h1(i+1,s),f);}
static F fbm(F x,F y,uint32_t s,int o=4){F a=0,w=.5f,t=0;for(int i=0;i<o;i++){a+=w*n2(x,y,s+i*17);t+=w;x=x*2.03f+11.7f;y=y*2.03f+5.3f;w*=.5f;}return a/t;}
static F n3(V3 p,uint32_t s){int i=(int)floorf(p.x),j=(int)floorf(p.y),k=(int)floorf(p.z);F f=p.x-i,g=p.y-j,h=p.z-k;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);
  auto H=[&](int a,int b,int c){return h01(h2i(i+a,(j+b)*7919+(k+c)*104729,s));};
  return mixf(mixf(mixf(H(0,0,0),H(1,0,0),f),mixf(H(0,1,0),H(1,1,0),f),g),mixf(mixf(H(0,0,1),H(1,0,1),f),mixf(H(0,1,1),H(1,1,1),f),g),h);}
static F fbm3(V3 p,uint32_t s,int o=3){F a=0,w=.5f,t=0;for(int i=0;i<o;i++){a+=w*n3(p,s+i*31);t+=w;p=p*2.03f+V3(3.1f,7.7f,1.3f);w*=.5f;}return a/t;}
struct Vor{F f1,f2;uint32_t id;F cx,cy;F edge;};   // edge: distance to the cell's border
static Vor vor(F x,F y,uint32_t s,F jit=.86f){int i=(int)floorf(x),j=(int)floorf(y);Vor r;r.f1=9;r.f2=9;r.id=0;r.cx=r.cy=0;F px[9],py[9];int n=0;
  for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){uint32_t h=h2i(i+a,j+b,s);F cx=i+a+.5f+(h01(h)-.5f)*jit,cy=j+b+.5f+(h01(hu(h+1))-.5f)*jit;px[n]=cx;py[n]=cy;n++;
    F d=(cx-x)*(cx-x)+(cy-y)*(cy-y);if(d<r.f1){r.f2=r.f1;r.f1=d;r.id=h;r.cx=cx;r.cy=cy;}else if(d<r.f2)r.f2=d;}
  r.edge=9;for(int k=0;k<9;k++){F dx=px[k]-r.cx,dy=py[k]-r.cy,l=dx*dx+dy*dy;if(l<1e-6f)continue;l=sqrtf(l);F e=((r.cx+px[k])*.5f-x)*dx/l+((r.cy+py[k])*.5f-y)*dy/l;if(e<r.edge)r.edge=e;}
  r.f1=sqrtf(r.f1);r.f2=sqrtf(r.f2);return r;}
// ---- the scene
enum{ASHLAR,SAND,RED,FLINT,RUBBLE,GRANITE,GREY,DRESSED,PLASTER,WHITE,TIMBER,PLANK,SLATE,TILE,IRON,GOLD,CLOTH,GLASS,EMIT,GROUND,FLAG,BLADE,LEAF,BARK,WATER,WICKER,SACK,TEX,WAX,MOSS,FUR,FEATHER,LEAD,PAINT,ROSE,FAR,DARK,STRAW,PARCH,STATUE,EMBER,FLAME,YEW,FOOD,CLOCK};
struct Tri{V3 a,e1,e2;uint32_t id;};
struct TA{int part;F uv[6];int n;};   // n: index of its smooth normals, or -1
struct Part{int mat,house,line;F seed,p0,p1,p2,r,g,b;};
struct Lamp{V3 p,c;F reach,k;int kind;F pad;};
struct Stain{V3 p,r,c;F k;int mode;};
struct Tex{int w,h;vector<uint8_t>d;};
static vector<Tri>T;static vector<TA>A;static vector<V3>SN;static vector<Part>P;static vector<Lamp>L;static vector<Stain>ST;static vector<Tex>TX;
struct Way{F w;int kind;vector<F>p;};static vector<Way>WAYS;static vector<vector<F>>POLY;   // green, pond
static V3 MOON=norm(V3(-.43f,.41f,.8f));static V3 EYE(0,2.4f,0);
struct Node{F lo[3];int l;F hi[3];int n;};static vector<Node>B;
static int build(vector<int>&ix,vector<V3>&lo,vector<V3>&hi,vector<V3>&c,int a,int b,int dep){
  int me=B.size();B.push_back(Node());V3 L0(1e9,1e9,1e9),H0(-1e9,-1e9,-1e9),cl0=L0,ch0=H0;
  for(int i=a;i<b;i++){int k=ix[i];L0=V3(min(L0.x,lo[k].x),min(L0.y,lo[k].y),min(L0.z,lo[k].z));H0=V3(max(H0.x,hi[k].x),max(H0.y,hi[k].y),max(H0.z,hi[k].z));cl0=V3(min(cl0.x,c[k].x),min(cl0.y,c[k].y),min(cl0.z,c[k].z));ch0=V3(max(ch0.x,c[k].x),max(ch0.y,c[k].y),max(ch0.z,c[k].z));}
  auto fin=[&](Node&n){n.lo[0]=L0.x;n.lo[1]=L0.y;n.lo[2]=L0.z;n.hi[0]=H0.x;n.hi[1]=H0.y;n.hi[2]=H0.z;};
  int n=b-a;if(n<=3||dep>58){fin(B[me]);B[me].l=a;B[me].n=n;return me;}
  auto area=[](V3 d){return d.x*d.y+d.y*d.z+d.z*d.x;};F best=1e30;int bax=-1,bs=0;const int NB=16;
  for(int ax=0;ax<3;ax++){F w=ch0[ax]-cl0[ax];if(w<1e-6f)continue;int cn[NB]={0};V3 bl[NB],bh[NB];for(int k=0;k<NB;k++){bl[k]=V3(1e9,1e9,1e9);bh[k]=V3(-1e9,-1e9,-1e9);}
    for(int i=a;i<b;i++){int k=ix[i];int q=min(NB-1,(int)((c[k][ax]-cl0[ax])/w*NB));cn[q]++;bl[q]=V3(min(bl[q].x,lo[k].x),min(bl[q].y,lo[k].y),min(bl[q].z,lo[k].z));bh[q]=V3(max(bh[q].x,hi[k].x),max(bh[q].y,hi[k].y),max(bh[q].z,hi[k].z));}
    F ra[NB];int rc[NB];V3 l(1e9,1e9,1e9),h(-1e9,-1e9,-1e9);int m=0;for(int k=NB-1;k>0;k--){l=V3(min(l.x,bl[k].x),min(l.y,bl[k].y),min(l.z,bl[k].z));h=V3(max(h.x,bh[k].x),max(h.y,bh[k].y),max(h.z,bh[k].z));m+=cn[k];rc[k]=m;ra[k]=m?area(h-l):0;}
    l=V3(1e9,1e9,1e9);h=V3(-1e9,-1e9,-1e9);m=0;for(int k=0;k<NB-1;k++){l=V3(min(l.x,bl[k].x),min(l.y,bl[k].y),min(l.z,bl[k].z));h=V3(max(h.x,bh[k].x),max(h.y,bh[k].y),max(h.z,bh[k].z));m+=cn[k];if(!m||!rc[k+1])continue;F cs=m*area(h-l)+rc[k+1]*ra[k+1];if(cs<best){best=cs;bax=ax;bs=k;}}}
  int mid;if(bax<0){mid=(a+b)/2;}else{F w=ch0[bax]-cl0[bax];mid=partition(ix.begin()+a,ix.begin()+b,[&](int k){return min(NB-1,(int)((c[k][bax]-cl0[bax])/w*NB))<=bs;})-ix.begin();if(mid==a||mid==b)mid=(a+b)/2;}
  build(ix,lo,hi,c,a,mid,dep+1);int r=build(ix,lo,hi,c,mid,b,dep+1);fin(B[me]);B[me].l=r;B[me].n=-1;return me;}
static bool leafmask(F u,F v,F sd){   // a leaf: pointed oval with a wavy edge
  F x=u*2-1,y=v;F w=sinf(y*3.1416f)*(.72f-.25f*y);w*=1+.18f*sinf(y*22+sd*7);return fabsf(x)<w;}
// the leads of a window: p0 kind (0 diamonds, 1 squares with a mullion, 2 lancet: ferramenta and quarries), p1 half width m
static bool leads(const Part&p,F u,F v,F&tone){int k=(int)p.p0;F s=.012f;tone=1;
  if(k==0){F a=(u+v*.62f)/.17f,b=(u-v*.62f)/.17f;F da=fabsf(a-floorf(a)-.5f),db=fabsf(b-floorf(b)-.5f);tone=.8f+.35f*h2((int)floorf(a),(int)floorf(b),(int)p.seed);return da>.5f-.045f||db>.5f-.045f;}
  if(k==1){F a=u/.17f,b=v/.2f;F da=fabsf(a-floorf(a)-.5f),db=fabsf(b-floorf(b)-.5f);tone=.8f+.35f*h2((int)floorf(a),(int)floorf(b),(int)p.seed);return da>.5f-.05f||db>.5f-.045f;}
  if(k==3){return false;}
  F a=(u+v*.7f)/.2f,b=(u-v*.7f)/.2f;F da=fabsf(a-floorf(a)-.5f),db=fabsf(b-floorf(b)-.5f);tone=.78f+.4f*h2((int)floorf(a),(int)floorf(b),(int)p.seed);F vb=v/.62f;F dv=fabsf(vb-floorf(vb)-.5f)*.62f;return da>.5f-.04f||db>.5f-.04f||dv>.31f-.016f||(s<0);}
struct Hit{F t,u,v;int id;};
static inline bool boxhit(const Node&n,V3 o,V3 iv,F tm,F&t0){F a=(n.lo[0]-o.x)*iv.x,b=(n.hi[0]-o.x)*iv.x,lo=min(a,b),hi=max(a,b);a=(n.lo[1]-o.y)*iv.y;b=(n.hi[1]-o.y)*iv.y;lo=max(lo,min(a,b));hi=min(hi,max(a,b));a=(n.lo[2]-o.z)*iv.z;b=(n.hi[2]-o.z)*iv.z;lo=max(lo,min(a,b));hi=min(hi,max(a,b));t0=lo;return hi>=max(lo,0.f)&&lo<tm;}
static inline bool solidAt(const Tri&t,F u,F v,int mode){   // mode 0: see everything but leaf gaps; 1: shadow (glass lets light by, flames too)
  const TA&a=A[t.id];const Part&p=P[a.part];if(p.mat==LEAF){F U=a.uv[0]*(1-u-v)+a.uv[2]*u+a.uv[4]*v,W=a.uv[1]*(1-u-v)+a.uv[3]*u+a.uv[5]*v;return leafmask(U,W,p.seed);}
  if(mode==1){if(p.mat==FLAME||p.mat==EMIT)return false;if(p.mat==GLASS||p.mat==ROSE){F U=a.uv[0]*(1-u-v)+a.uv[2]*u+a.uv[4]*v,W=a.uv[1]*(1-u-v)+a.uv[3]*u+a.uv[5]*v,tn;return leads(p,U,W,tn);}}
  return true;}
static bool trace(V3 o,V3 d,F tmax,Hit&h,int mode,bool any){V3 iv(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));h.t=tmax;h.id=-1;int st[96],sp=0;F t0;if(!boxhit(B[0],o,iv,h.t,t0))return false;st[sp++]=0;
  while(sp){int ni=st[--sp];const Node&n=B[ni];if(n.n>=0){for(int i=n.l;i<n.l+n.n;i++){const Tri&t=T[i];V3 pv=cross(d,t.e2);F det=dot(t.e1,pv);if(fabsf(det)<1e-12f)continue;F inv=1/det;V3 tv=o-t.a;F u=dot(tv,pv)*inv;if(u<0||u>1)continue;V3 qv=cross(tv,t.e1);F v=dot(d,qv)*inv;if(v<0||u+v>1)continue;F tt=dot(t.e2,qv)*inv;if(tt>1e-4f&&tt<h.t&&solidAt(t,u,v,mode)){h.t=tt;h.u=u;h.v=v;h.id=i;if(any)return true;}}continue;}
    int a=ni+1,b=n.l;F ta,tb;bool ha=boxhit(B[a],o,iv,h.t,ta),hb=boxhit(B[b],o,iv,h.t,tb);if(ha&&hb){if(ta<tb){st[sp++]=b;st[sp++]=a;}else{st[sp++]=a;st[sp++]=b;}}else if(ha)st[sp++]=a;else if(hb)st[sp++]=b;}
  return h.id>=0;}
#include "materials.h"
#include "sky.h"
#include "shade.h"
#if __has_include("probe.h")
#include "probe.h"
#endif
int main(int c,char**v){if(const char*q=getenv("CAM")){F h=0;sscanf(q,"%f,%f,%f,%f",&EYE.x,&EYE.y,&EYE.z,&h);CAMA=h*3.14159265f/180;}if(c<2){fprintf(stderr,"args\n");return 1;}
  FILE*f=fopen(v[1],"rb");if(!f)return 1;int hd[10];size_t rr=fread(hd,4,10,f);int nt=hd[0],np=hd[1],nn=hd[2],nl=hd[3],ns=hd[4],nx=hd[5],nw=hd[6],ng=hd[7];
  vector<F>ps(nt*9),uv(nt*6);vector<int>tp(nt),tn(nt);rr+=fread(ps.data(),36,nt,f);rr+=fread(uv.data(),24,nt,f);rr+=fread(tp.data(),4,nt,f);rr+=fread(tn.data(),4,nt,f);
  P.resize(np);rr+=fread(P.data(),sizeof(Part),np,f);SN.resize(nn);rr+=fread(SN.data(),12,nn,f);L.resize(nl);rr+=fread(L.data(),sizeof(Lamp),nl,f);ST.resize(ns);rr+=fread(ST.data(),sizeof(Stain),ns,f);
  for(int i=0;i<nx;i++){Tex t;rr+=fread(&t.w,4,1,f);rr+=fread(&t.h,4,1,f);t.d.resize((size_t)t.w*t.h*4);rr+=fread(t.d.data(),1,t.d.size(),f);TX.push_back(t);}
  for(int i=0;i<nw;i++){Way w;int n;rr+=fread(&w.w,4,1,f);rr+=fread(&w.kind,4,1,f);rr+=fread(&n,4,1,f);w.p.resize(n*2);rr+=fread(w.p.data(),8,n,f);WAYS.push_back(w);}
  for(int i=0;i<ng;i++){int n;rr+=fread(&n,4,1,f);vector<F>q(n*2);rr+=fread(q.data(),8,n,f);POLY.push_back(q);}fclose(f);
  {string bn=string(v[1])+".tree";vector<int>ix(nt);FILE*g=fopen(bn.c_str(),"rb");int cn[2]={0,0};   // the search tree is kept beside the scene, so a second look starts at once
    if(g&&fread(cn,4,2,g)==2&&cn[0]==nt){B.resize(cn[1]);rr+=fread(ix.data(),4,nt,g);rr+=fread(B.data(),sizeof(Node),cn[1],g);fclose(g);}
    else{if(g)fclose(g);vector<V3>lo(nt),hi(nt),ce(nt);iota(ix.begin(),ix.end(),0);for(int i=0;i<nt;i++){F*q=&ps[i*9];lo[i]=V3(min(q[0],min(q[3],q[6])),min(q[1],min(q[4],q[7])),min(q[2],min(q[5],q[8])));hi[i]=V3(max(q[0],max(q[3],q[6])),max(q[1],max(q[4],q[7])),max(q[2],max(q[5],q[8])));ce[i]=(lo[i]+hi[i])*.5f;}
      B.reserve(nt);build(ix,lo,hi,ce,0,nt,0);g=fopen(bn.c_str(),"wb");cn[0]=nt;cn[1]=B.size();fwrite(cn,4,2,g);fwrite(ix.data(),4,nt,g);fwrite(B.data(),sizeof(Node),B.size(),g);fclose(g);}
    T.resize(nt);for(int i=0;i<nt;i++){F*q=&ps[ix[i]*9];Tri&t=T[i];t.a=V3(q[0],q[1],q[2]);t.e1=V3(q[3],q[4],q[5])-t.a;t.e2=V3(q[6],q[7],q[8])-t.a;t.id=ix[i];}}
  A.resize(nt);for(int i=0;i<nt;i++){A[i].part=tp[i];A[i].n=tn[i];memcpy(A[i].uv,&uv[i*6],24);}ps.clear();ps.shrink_to_fit();uv.clear();uv.shrink_to_fit();
  if(c>4&&!strcmp(v[2],"pick")){for(int i=3;i+1<c;i+=2){F a=atof(v[i])*3.14159265f/180,e=atof(v[i+1])*3.14159265f/180;V3 d(sinf(a)*cosf(e),sinf(e),cosf(a)*cosf(e)),o=EYE;F t0=0;for(int k=0;k<6;k++){Hit h;if(!trace(o+d*t0,d,400,h,0,false))break;t0+=h.t+.002f;const Part&p=P[A[T[h.id].id].part];V3 w=o+d*t0;printf("%s,%s t %.2f mat %d part %d house %d at %.2f %.2f %.2f line %d col %.2f %.2f %.2f\n",v[i],v[i+1],t0,p.mat,A[T[h.id].id].part,p.house,w.x,w.y,w.z,p.line,p.r,p.g,p.b);}}return 0;}
  if(c>8&&!strcmp(v[2],"light")){prepLamps();prepGround();return probe(c,v);}
  if(c<13)return 0;prepLamps();prepGround();
  fprintf(stderr,"%d tris %d parts %d nodes %d lamps\n",nt,np,(int)B.size(),nl);
  for(int o=2;o+10<c;o+=11){Job j;char**w=v+o-2;j.W=atoi(w[3]);j.H=atoi(w[4]);j.fl=atof(w[5]);j.hz=atof(w[6]);j.x0=atoi(w[7]);j.x1=atoi(w[8]);j.y0=atoi(w[9]);j.y1=atoi(w[10]);j.S=atoi(w[11]);run(j,atoi(w[12]),w[2]);}return 0;}
