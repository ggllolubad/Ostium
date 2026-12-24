// The pen for solid figures: a small rasteriser and the ink shader's flat part. gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm
#include <math.h>
#include <string.h>
#include <stdlib.h>
#include <stdint.h>
typedef float f; typedef int32_t i32;
static inline f mn(f a,f b){return a<b?a:b;} static inline f mx(f a,f b){return a>b?a:b;}
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;}
static inline f ss(f a,f b,f x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline f lp(f a,f b,f t){return a+(b-a)*t;}
static inline uint32_t hs(i32 x,i32 y,i32 z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline f h1(i32 x,i32 y,i32 z){return (hs(x,y,z)&0xffffff)/16777216.f;}
static f vn(f x,f y,f z){f fx=floorf(x),fy=floorf(y),fz=floorf(z);i32 X=fx,Y=fy,Z=fz;x-=fx;y-=fy;z-=fz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 f a=lp(lp(h1(X,Y,Z),h1(X+1,Y,Z),x),lp(h1(X,Y+1,Z),h1(X+1,Y+1,Z),x),y),b=lp(lp(h1(X,Y,Z+1),h1(X+1,Y,Z+1),x),lp(h1(X,Y+1,Z+1),h1(X+1,Y+1,Z+1),x),y);return lp(a,b,z);}
static f fb(f x,f y,f z){return vn(x,y,z)*.53f+vn(x*2.1f+5,y*2.1f,z*2.1f)*.29f+vn(x*4.3f,y*4.3f+9,z*4.3f)*.18f;}
// z-buffer: sx sy in pixels, iz = 1/depth. out: tri (-1 none), b1 b2 perspective-correct, dep
void raster(int nf,const i32*F,const f*sx,const f*sy,const f*iz,int W,int H,i32*tri,f*b1,f*b2,f*dep,int cull){
 #pragma omp parallel num_threads(2)
 {
 #pragma omp for schedule(dynamic,1)
 for(int band=0;band<32;band++){int y0b=(int)((long)H*band/32),y1b=(int)((long)H*(band+1)/32);
  for(long i=(long)y0b*W;i<(long)y1b*W;i++){tri[i]=-1;dep[i]=0;}
  for(int t=0;t<nf;t++){int a=F[3*t],b=F[3*t+1],c=F[3*t+2];f ya=sy[a],yb=sy[b],yc=sy[c];
   f lo=mn(ya,mn(yb,yc)),hi=mx(ya,mx(yb,yc));if(hi<y0b||lo>y1b)continue;
   f xa=sx[a],xb=sx[b],xc=sx[c];f ar=(xb-xa)*(yc-ya)-(xc-xa)*(yb-ya);if(fabsf(ar)<1e-7f)continue;if(cull&&ar>0)continue;
   int X0=(int)ceilf(mn(xa,mn(xb,xc))-.5f),X1=(int)floorf(mx(xa,mx(xb,xc))-.5f),Y0=(int)ceilf(lo-.5f),Y1=(int)floorf(hi-.5f);
   if(X0<0)X0=0;if(X1>=W)X1=W-1;if(Y0<y0b)Y0=y0b;if(Y1>=y1b)Y1=y1b-1;f ia=1/ar;
   for(int y=Y0;y<=Y1;y++){f py=y+.5f;for(int x=X0;x<=X1;x++){f px=x+.5f;
     f w1=((px-xa)*(yc-ya)-(xc-xa)*(py-ya))*ia,w2=((xb-xa)*(py-ya)-(px-xa)*(yb-ya))*ia,w0=1-w1-w2;
     if(w0<0||w1<0||w2<0)continue;f d=w0*iz[a]+w1*iz[b]+w2*iz[c];long i=(long)y*W+x;
     if(d>dep[i]){dep[i]=d;tri[i]=t;if(b1){b1[i]=w1*iz[b]/d;b2[i]=w2*iz[c]/d;}}}}}}
 }}
// light: cube K[6][3] right left above below front behind; key dir, key strength; shadow map orthographic
typedef struct{f K[18];f key[3];f kcol[3];f kk;f amb;f gain;f sm_o[3],sm_u[3],sm_v[3],sm_w[3];f sm_s;i32 sm_n;f sm_bias;f px;f hatch;f grade;f time;}Lt;
static f ramp_th[4]={.17f,.38f,.62f,.86f};
static inline void ramp(const f*R,f t,f soft,f*o){ // five tones, dark first
 f k0=ss(ramp_th[0]-soft,ramp_th[0]+soft,t),k1=ss(ramp_th[1]-soft,ramp_th[1]+soft,t),k2=ss(ramp_th[2]-soft,ramp_th[2]+soft,t),k3=ss(ramp_th[3]-soft,ramp_th[3]+soft,t);
 for(int c=0;c<3;c++){f v=R[c];v=lp(v,R[3+c],k0);v=lp(v,R[6+c],k1);v=lp(v,R[9+c],k2);v=lp(v,R[12+c],k3);o[c]=v;}}
static inline void mixc(f*o,f r,f g,f b,f k){o[0]=lp(o[0],r,k);o[1]=lp(o[1],g,k);o[2]=lp(o[2],b,k);}
// attributes per vertex A[14]: wx wy wz  nx ny nz  rx ry rz(rest)  u v  ao tb wr ; per face: obj, mat ; per object: OB[4]= rnd, tint, hatch angle, spare
void shade(int W,int H,const i32*tri,const f*b1,const f*b2,const i32*F,const f*A,const i32*obj,const i32*mat,const f*OB,const f*RAMP,const f*smap,const Lt*L,f*rgb,f*nrm,f*pos,f*tone){
 const f IK[3]={.075f,.062f,.06f};
 #pragma omp parallel for schedule(dynamic,16) num_threads(2)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){long i=(long)y*W+x;int t=tri[i];if(t<0){rgb[3*i]=rgb[3*i+1]=rgb[3*i+2]=0;nrm[3*i]=nrm[3*i+1]=nrm[3*i+2]=0;pos[3*i]=pos[3*i+1]=pos[3*i+2]=0;tone[i]=0;continue;}
  f a[14];{const f*p=A+14L*F[3*t],*q=A+14L*F[3*t+1],*r=A+14L*F[3*t+2];f w1=b1[i],w2=b2[i],w0=1-w1-w2;for(int k=0;k<14;k++)a[k]=p[k]*w0+q[k]*w1+r[k]*w2;}
  int o=obj[t],m=mat[t];f rnd=OB[4*o],tint=OB[4*o+1],ha=OB[4*o+2];
  f nl=1/sqrtf(a[3]*a[3]+a[4]*a[4]+a[5]*a[5]+1e-9f);f N[3]={a[3]*nl,a[4]*nl,a[5]*nl};
  f rx=a[6],ry=a[7],rz=a[8],u=a[9],v=a[10],ao=a[11],tb=a[12],wr=a[13];
  // --- surface relief by stuff: pat = tone added, ink = line laid on
  f pat=0,ink=0,bump[2]={0,0};
  if(m==8){ // mail: rows of rings that hang over one another
    f cw=8.f,ch=5.4f;f vv=v/ch;f row=floorf(vv);f fy=vv-row;f uu=u/cw+(((int)row)&1)*.5f;f cx=floorf(uu);f fx=uu-cx-.5f;
    f d=sqrtf(fx*fx*1.0f+(fy-.12f)*(fy-.12f)*.62f);f ed=fabsf(d-.44f);ink=mx(ink,(1-ss(.045f,.12f,ed))*.85f);
    f d2=fy>.12f?d:9;if(d>.44f){ink=mx(ink,.34f*(fy<.25f?1:.6f));}
    pat+=(.13f-fy*.34f+(d<.44f?.08f:-.12f))+(h1(cx,row,7)-.5f)*.16f;}
  f nz=fb(rx*.045f,ry*.045f,rz*.045f)-.5f, nf=vn(rx*.16f,ry*.16f,rz*.16f)-.5f;
  if(m==10){f g=vn(u*.6f,v*.05f,3+rnd*9);pat+=(g-.5f)*.5f;ink=mx(ink,ss(.74f,.8f,vn(u*.9f,v*.035f,20))*.7f);}
  if(m==4){f g=vn(u*.55f,v*.045f,rnd*31);pat+=(g-.5f)*.34f;ink=mx(ink,ss(.80f,.84f,vn(u*.62f,v*.03f+4,rnd*17))*.55f*ss(.1f,.5f,v/40));}
  if(m==5){f g=vn(rx*.12f,ry*.018f,rz*.12f);pat+=(g-.5f)*.22f;}
  if(m==7){f g=fabsf(vn(rx*.13f,ry*.13f,rz*.13f)-.5f);pat+=nf*.2f;ink=mx(ink,(1-ss(.006f,.016f,g))*.4f*ss(.45f,.6f,vn(rx*.05f,ry*.05f,rz*.05f)));}
  if(m==0){f g=fabsf(vn(rx*.2f,ry*.2f,rz*.2f)-.5f);ink=mx(ink,(1-ss(.008f,.02f,g))*.35f*ss(.5f,.62f,vn(rx*.07f+3,ry*.07f,rz*.07f)));}
  // --- light: each side of the place, by where the surface looks; the key with its own shadow
  f w[6]={mx(N[0],0),mx(-N[0],0),mx(N[1],0),mx(-N[1],0),mx(N[2],0),mx(-N[2],0)};f am[3]={0,0,0};for(int k=0;k<6;k++){f q=w[k]*w[k];for(int c=0;c<3;c++)am[c]+=q*L->K[3*k+c];}
  f nd=N[0]*L->key[0]+N[1]*L->key[1]+N[2]*L->key[2],sh=1;
  if(L->sm_n){f q[3]={a[0]+N[0]*2-L->sm_o[0],a[1]+N[1]*2-L->sm_o[1],a[2]+N[2]*2-L->sm_o[2]};f U=(q[0]*L->sm_u[0]+q[1]*L->sm_u[1]+q[2]*L->sm_u[2])*L->sm_s,V=(q[0]*L->sm_v[0]+q[1]*L->sm_v[1]+q[2]*L->sm_v[2])*L->sm_s,D=q[0]*L->sm_w[0]+q[1]*L->sm_w[1]+q[2]*L->sm_w[2];
    int n=L->sm_n;f s=0;int c=0;for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){int X=(int)(U+dx*1.2f),Y=(int)(V+dy*1.2f);c++;if(X<0||Y<0||X>=n||Y>=n){s+=1;continue;}f sd=smap[(long)Y*n+X];s+=(sd>D+L->sm_bias)?0:1;}
    sh=s/c;sh=ss(.3f,.7f,sh);}
  f kl=mx(nd,0)*sh*L->kk;f occ=lp(1,powf(ao,.62f),.88f);
  f lum=(am[0]*.3f+am[1]*.55f+am[2]*.15f)*L->amb*occ+kl*lp(1,ao,.35f);
  f lt=lum*L->gain;
  f tn=lt*(1+pat*.75f)+pat*.16f+tb*.6f+tb*lt*.6f+(rnd-.5f)*tint+nz*.17f+nf*.07f;
  // --- colour
  const f*R=RAMP+15*m;f c[3];f soft=m==9?.035f:m==0?.03f:.022f;ramp(R,tn,soft+.6f/ (L->px*12),c);
  f sp=0;
  if(m==2||m==3||m==1||m==8){ // rust: blooms from edges and low places, two browns, a dark rim; pits
    f n1=fb(rx*.075f+rnd*7,ry*.075f,rz*.075f),n2=fb(rx*.03f+11,ry*.03f,rz*.03f);
    f th=(m==2?.685f:m==3?.70f:m==1?.62f:.68f)-wr*.30f-(n2-.5f)*.25f;f k=ss(th,th+.015f,n1+nf*.12f);f kk=k*(m==1?.35f:m==8?.6f:.78f);
    f z=cl(.34f+tn*.95f,.28f,1.25f);f r1=n1>th+.06f?1:0;mixc(c,lp(.33f,.45f,r1)*z,lp(.19f,.245f,r1)*z,lp(.135f,.15f,r1)*z,kk);
    f g=6.2f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);f px=(X+.2f+.6f*h1(X,Y,Z))*g-rx,py=(Y+.2f+.6f*h1(X,Y,Z+91))*g-ry;f r=h1(X+3,Y,Z);if(r>.72f&&m!=8){f rr=.5f+1.1f*h1(X,Y+7,Z);f q=1-ss(rr*.8f,rr,sqrtf(px*px+py*py));mixc(c,.13f,.085f,.07f,q*.75f);}
  }
  if(m==2){f z=cl(.4f+tn,.3f,1.5f);mixc(c,.415f*z,.29f*z,.227f*z,rnd*.36f);}   // each plate its own brown
  if(m==3){f s=vn(rx*.02f+ry*.10f,ry*.02f-rx*.05f,rz*.05f);f q=ss(.775f,.79f,s)*.55f*ss(.35f,.6f,tn);mixc(c,.86f,.84f,.80f,q);}
  if(m==5){f n1=fb(rx*.02f+3,ry*.02f,rz*.02f);mixc(c,.20f,.235f,.13f,ss(.53f,.56f,n1)*.42f);mixc(c,.13f,.12f,.09f,ss(.60f,.62f,fb(rx*.05f,ry*.035f,rz*.05f+8))*.35f);}
  if(m==7||m==10||m==6){f n1=fb(rx*.05f+3,ry*.05f,rz*.05f+rnd);mixc(c,c[0]*.62f,c[1]*.6f,c[2]*.58f,ss(.56f,.59f,n1)*.6f);}
  if(m==0){f n1=fb(rx*.06f,ry*.06f,rz*.06f+2);mixc(c,.33f,.28f,.27f,ss(.60f,.66f,n1)*.35f);}
  if(m==4){mixc(c,.42f,.38f,.31f,ss(.57f,.63f,fb(rx*.03f,ry*.02f,rz*.03f+4))*.35f);}
  if(m==9){ // ice: clear, the iron in it, white cracks
    f fr=mx(N[2],0);mixc(c,.30f,.22f,.20f,ss(.72f,.9f,fr+(nz)*.35f)*.55f*cl(wr*2,0,1));f g=fabsf(vn(rx*.075f,ry*.075f,rz*.075f+rnd*50)-.5f);mixc(c,.93f,.97f,1.f,(1-ss(.008f,.02f,g))*.75f*cl(wr*2,0,1));}
  if(m!=9&&m!=12&&m!=13){ // grit: the fine dirt of the drawings, dots and short scores
    f g=3.1f;i32 X=(i32)floorf(rx/g),Y=(i32)floorf(ry/g),Z=(i32)floorf(rz/g);f r=h1(X,Y,Z+500);if(r>(m==4||m==0?.965f:.88f)){f px=(X+.5f)*g-rx+.8f*(h1(X,Y,Z+7)-.5f),py=(Y+.5f)*g-ry;f q=1-ss(.3f,.62f,sqrtf(px*px*((m==7||m==10)&&r>.95f?.12f:1.6f)+py*py*((m==7||m==10)?1.f:1.6f)));ink=mx(ink,q*.5f);}
    f d=vn(rx*.028f+7,ry*.028f,rz*.028f);f k=ss(.62f,.72f,d)*.22f*(m==4?.5f:1);for(int q=0;q<3;q++)c[q]*=1-k;}
  // hatching: strokes across the form, in the dark tones only, broken like a pen's
  f hd=ss(.50f,.18f,tn)*L->hatch*(m==8||m==12||m==13||m==9||m==15?0:m==4?.45f:1);
  if(hd>.01f){f ca=cosf(ha),sa=sinf(ha);f s=(u*ca+v*sa),q=(v*ca-u*sa);f sc=3.3f;s+=1.3f*(vn(q*.09f,s*.05f,rnd*40)-.5f)*2;f k=s/sc;f id=floorf(k);f e=fabsf(k-id-.5f)*2;f br=vn(q*.075f+h1(id,3,5)*40,id*1.7f,1);f wd=hd*.62f*ss(.30f,.5f,br);ink=mx(ink,(1-ss(wd-.18f,wd+.12f,e))*ss(0,.12f,wd)*.72f);}
  f ka[3]={am[0]*L->amb*occ+L->kcol[0]*kl,am[1]*L->amb*occ+L->kcol[1]*kl,am[2]*L->amb*occ+L->kcol[2]*kl};f kq=ka[0]*.3f+ka[1]*.55f+ka[2]*.15f+1e-4f;
  for(int k=0;k<3;k++){f q=lp(c[k],IK[k],cl(ink,0,1));q=lp(q,q*ka[k]/kq,L->grade);rgb[3*i+k]=q;nrm[3*i+k]=N[k];pos[3*i+k]=k==0?rx:k==1?ry:rz;}
  tone[i]=tn;}
}
